from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/stock", tags=["stock"])


@router.get("", response_model=list[schemas.StockOut])
def list_stock(
    warehouse_id: Optional[int] = None,
    low_stock_only: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(models.Stock)
    if warehouse_id:
        query = query.filter(models.Stock.warehouse_id == warehouse_id)

    result = []
    for row in query.all():
        low = row.quantity <= row.item.min_stock
        if low_stock_only and not low:
            continue
        result.append(
            schemas.StockOut(
                item_id=row.item_id,
                item_name=row.item.name,
                sku=row.item.sku,
                warehouse_id=row.warehouse_id,
                warehouse_name=row.warehouse.name,
                quantity=row.quantity,
                unit_name=row.item.unit.name if row.item.unit else None,
                min_stock=row.item.min_stock,
                low_stock=low,
            )
        )
    return result
