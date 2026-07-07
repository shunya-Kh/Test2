from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/summary", response_model=schemas.DashboardSummary)
def summary(db: Session = Depends(get_db)):
    total_items = db.query(models.Item).count()
    total_categories = db.query(models.Category).count()
    total_warehouses = db.query(models.Warehouse).count()

    low_stock_count = 0
    for item in db.query(models.Item).all():
        qty = (
            db.query(func.coalesce(func.sum(models.Stock.quantity), 0))
            .filter(models.Stock.item_id == item.id)
            .scalar()
        )
        if qty <= item.min_stock:
            low_stock_count += 1

    since = datetime.now(timezone.utc) - timedelta(days=1)
    movements_today = (
        db.query(models.StockMovement).filter(models.StockMovement.created_at >= since).count()
    )

    return schemas.DashboardSummary(
        total_items=total_items,
        total_categories=total_categories,
        total_warehouses=total_warehouses,
        low_stock_count=low_stock_count,
        movements_today=movements_today,
    )
