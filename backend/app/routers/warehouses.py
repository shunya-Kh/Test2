from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/warehouses", tags=["warehouses"])


@router.get("", response_model=list[schemas.WarehouseOut])
def list_warehouses(db: Session = Depends(get_db)):
    return db.query(models.Warehouse).order_by(models.Warehouse.name).all()


@router.post("", response_model=schemas.WarehouseOut)
def create_warehouse(payload: schemas.WarehouseCreate, db: Session = Depends(get_db)):
    obj = models.Warehouse(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj
