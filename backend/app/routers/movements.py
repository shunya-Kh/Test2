from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/movements", tags=["movements"])


def _to_out(movement: models.StockMovement) -> schemas.MovementOut:
    return schemas.MovementOut(
        id=movement.id,
        item_id=movement.item_id,
        warehouse_id=movement.warehouse_id,
        movement_type=movement.movement_type,
        quantity=movement.quantity,
        reference=movement.reference,
        supplier_id=movement.supplier_id,
        created_by=movement.created_by,
        created_at=movement.created_at,
        item_name=movement.item.name if movement.item else None,
        warehouse_name=movement.warehouse.name if movement.warehouse else None,
    )


@router.get("", response_model=list[schemas.MovementOut])
def list_movements(
    item_id: Optional[int] = None,
    warehouse_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.StockMovement)
    if item_id:
        query = query.filter(models.StockMovement.item_id == item_id)
    if warehouse_id:
        query = query.filter(models.StockMovement.warehouse_id == warehouse_id)
    rows = query.order_by(models.StockMovement.created_at.desc()).limit(500).all()
    return [_to_out(row) for row in rows]


@router.post("", response_model=schemas.MovementOut)
def create_movement(payload: schemas.MovementCreate, db: Session = Depends(get_db)):
    if payload.movement_type not in ("income", "expense", "adjustment"):
        raise HTTPException(
            400, "Недопустимый movement_type (для перемещений используйте /api/movements/transfer)"
        )

    item = db.get(models.Item, payload.item_id)
    warehouse = db.get(models.Warehouse, payload.warehouse_id)
    if not item or not warehouse:
        raise HTTPException(404, "Item or warehouse not found")

    stock = db.get(models.Stock, {"item_id": payload.item_id, "warehouse_id": payload.warehouse_id})
    if not stock:
        stock = models.Stock(item_id=payload.item_id, warehouse_id=payload.warehouse_id, quantity=0)
        db.add(stock)

    delta = payload.quantity if payload.movement_type != "expense" else -payload.quantity
    new_qty = stock.quantity + delta
    if new_qty < 0:
        raise HTTPException(400, "Недостаточно остатка на складе")
    stock.quantity = new_qty

    movement = models.StockMovement(**payload.model_dump())
    db.add(movement)
    db.commit()
    db.refresh(movement)
    return _to_out(movement)


@router.post("/transfer")
def create_transfer(payload: schemas.TransferCreate, db: Session = Depends(get_db)):
    if payload.from_warehouse_id == payload.to_warehouse_id:
        raise HTTPException(400, "Склады отправления и назначения должны отличаться")

    item = db.get(models.Item, payload.item_id)
    if not item:
        raise HTTPException(404, "Item not found")

    from_stock = db.get(
        models.Stock, {"item_id": payload.item_id, "warehouse_id": payload.from_warehouse_id}
    )
    if not from_stock or from_stock.quantity < payload.quantity:
        raise HTTPException(400, "Недостаточно остатка на складе отправления")
    from_stock.quantity -= payload.quantity

    to_stock = db.get(
        models.Stock, {"item_id": payload.item_id, "warehouse_id": payload.to_warehouse_id}
    )
    if not to_stock:
        to_stock = models.Stock(item_id=payload.item_id, warehouse_id=payload.to_warehouse_id, quantity=0)
        db.add(to_stock)
    to_stock.quantity += payload.quantity

    db.add(
        models.StockMovement(
            item_id=payload.item_id,
            warehouse_id=payload.from_warehouse_id,
            movement_type="transfer",
            quantity=-payload.quantity,
            reference=payload.reference,
            created_by=payload.created_by,
        )
    )
    db.add(
        models.StockMovement(
            item_id=payload.item_id,
            warehouse_id=payload.to_warehouse_id,
            movement_type="transfer",
            quantity=payload.quantity,
            reference=payload.reference,
            created_by=payload.created_by,
        )
    )

    db.commit()
    return {"ok": True}
