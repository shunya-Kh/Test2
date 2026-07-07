from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/units", tags=["units"])


@router.get("", response_model=list[schemas.UnitOut])
def list_units(db: Session = Depends(get_db)):
    return db.query(models.Unit).order_by(models.Unit.name).all()


@router.post("", response_model=schemas.UnitOut)
def create_unit(payload: schemas.UnitCreate, db: Session = Depends(get_db)):
    obj = models.Unit(**payload.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj
