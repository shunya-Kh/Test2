import csv
import io

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/import", tags=["import"])


@router.post("/items")
async def import_items(file: UploadFile = File(...), db: Session = Depends(get_db)):
    raw = await file.read()
    content = raw.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(content))

    if not reader.fieldnames or "name" not in reader.fieldnames:
        raise HTTPException(
            400,
            "CSV должен содержать колонку 'name' "
            "(также поддерживаются: sku, category, unit, min_stock)",
        )

    created, updated = 0, 0
    category_cache: dict[str, models.Category] = {}
    unit_cache: dict[str, models.Unit] = {}

    for row in reader:
        name = (row.get("name") or "").strip()
        if not name:
            continue

        sku = (row.get("sku") or "").strip() or None
        category_name = (row.get("category") or "").strip()
        unit_name = (row.get("unit") or "").strip()
        min_stock = row.get("min_stock") or 0

        category = None
        if category_name:
            category = category_cache.get(category_name)
            if not category:
                category = db.query(models.Category).filter(models.Category.name == category_name).first()
                if not category:
                    category = models.Category(name=category_name)
                    db.add(category)
                    db.flush()
                category_cache[category_name] = category

        unit = None
        if unit_name:
            unit = unit_cache.get(unit_name)
            if not unit:
                unit = db.query(models.Unit).filter(models.Unit.name == unit_name).first()
                if not unit:
                    unit = models.Unit(name=unit_name)
                    db.add(unit)
                    db.flush()
                unit_cache[unit_name] = unit

        existing = None
        if sku:
            existing = db.query(models.Item).filter(models.Item.sku == sku).first()
        if not existing:
            existing = db.query(models.Item).filter(models.Item.name == name).first()

        if existing:
            existing.name = name
            if category:
                existing.category_id = category.id
            if unit:
                existing.unit_id = unit.id
            existing.min_stock = min_stock
            updated += 1
        else:
            db.add(
                models.Item(
                    sku=sku,
                    name=name,
                    category_id=category.id if category else None,
                    unit_id=unit.id if unit else None,
                    min_stock=min_stock,
                )
            )
            created += 1

    db.commit()
    return {"created": created, "updated": updated}
