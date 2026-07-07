from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/items", tags=["items"])


def _to_out(db: Session, item: models.Item) -> schemas.ItemOut:
    total_qty = (
        db.query(func.coalesce(func.sum(models.Stock.quantity), 0))
        .filter(models.Stock.item_id == item.id)
        .scalar()
    )
    return schemas.ItemOut(
        id=item.id,
        sku=item.sku,
        name=item.name,
        category_id=item.category_id,
        unit_id=item.unit_id,
        min_stock=item.min_stock,
        specs=item.specs,
        created_at=item.created_at,
        category_name=item.category.name if item.category else None,
        unit_name=item.unit.name if item.unit else None,
        total_quantity=total_qty,
    )


@router.get("", response_model=list[schemas.ItemOut])
def list_items(
    search: Optional[str] = None,
    category_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(models.Item)
    if search:
        like = f"%{search}%"
        query = query.filter(models.Item.name.ilike(like) | models.Item.sku.ilike(like))
    if category_id:
        query = query.filter(models.Item.category_id == category_id)
    items = query.order_by(models.Item.name).all()
    return [_to_out(db, item) for item in items]


@router.post("", response_model=schemas.ItemOut)
def create_item(payload: schemas.ItemCreate, db: Session = Depends(get_db)):
    obj = models.Item(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return _to_out(db, obj)


@router.put("/{item_id}", response_model=schemas.ItemOut)
def update_item(item_id: int, payload: schemas.ItemUpdate, db: Session = Depends(get_db)):
    obj = db.get(models.Item, item_id)
    if not obj:
        raise HTTPException(404, "Item not found")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(obj, key, value)
    db.commit()
    db.refresh(obj)
    return _to_out(db, obj)


@router.delete("/{item_id}")
def delete_item(item_id: int, db: Session = Depends(get_db)):
    obj = db.get(models.Item, item_id)
    if not obj:
        raise HTTPException(404, "Item not found")
    db.delete(obj)
    db.commit()
    return {"ok": True}
