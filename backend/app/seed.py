from sqlalchemy.orm import Session

from . import models


def seed_demo_data(db: Session) -> None:
    if db.query(models.Category).count() > 0:
        return

    fasteners = models.Category(name="Крепёж")
    electro = models.Category(name="Электрооборудование")
    db.add_all([fasteners, electro])
    db.flush()

    nuts = models.Category(name="Гайки", parent_id=fasteners.id)
    bolts = models.Category(name="Болты", parent_id=fasteners.id)
    motors = models.Category(name="Двигатели", parent_id=electro.id)
    bearings = models.Category(name="Подшипники", parent_id=electro.id)
    db.add_all([nuts, bolts, motors, bearings])
    db.flush()

    pcs = models.Unit(name="шт")
    kg = models.Unit(name="кг")
    db.add_all([pcs, kg])
    db.flush()

    main_wh = models.Warehouse(name="Основной склад")
    workshop_wh = models.Warehouse(name="Цех 005")
    db.add_all([main_wh, workshop_wh])
    db.flush()

    demo_items = [
        models.Item(sku="NUT-M8", name="Гайка М8", category_id=nuts.id, unit_id=pcs.id, min_stock=50),
        models.Item(sku="BOLT-M8X40", name="Болт М8х40", category_id=bolts.id, unit_id=pcs.id, min_stock=50),
        models.Item(sku="MOTOR-3KW", name="Двигатель асинхронный 3 кВт", category_id=motors.id, unit_id=pcs.id, min_stock=1),
        models.Item(sku="BRG-6204", name="Подшипник 6204", category_id=bearings.id, unit_id=pcs.id, min_stock=5),
    ]
    db.add_all(demo_items)
    db.flush()

    for item in demo_items:
        db.add(models.Stock(item_id=item.id, warehouse_id=main_wh.id, quantity=0))
        db.add(models.Stock(item_id=item.id, warehouse_id=workshop_wh.id, quantity=0))

    db.commit()
