from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Table,
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from .database import Base


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True)
    parent_id = Column(Integer, ForeignKey("categories.id"))
    name = Column(String, nullable=False)


class Unit(Base):
    __tablename__ = "units"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False, unique=True)


class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True)
    sku = Column(String, unique=True)
    name = Column(String, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"))
    unit_id = Column(Integer, ForeignKey("units.id"))
    min_stock = Column(Numeric, nullable=False, default=0)
    specs = Column(JSON)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    category = relationship("Category")
    unit = relationship("Unit")


class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)


class Stock(Base):
    __tablename__ = "stock"

    item_id = Column(Integer, ForeignKey("items.id"), primary_key=True)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), primary_key=True)
    quantity = Column(Numeric, nullable=False, default=0)

    item = relationship("Item")
    warehouse = relationship("Warehouse")


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    contact = Column(String)


class StockMovement(Base):
    __tablename__ = "stock_movements"
    __table_args__ = (
        CheckConstraint(
            "movement_type in ('income','expense','transfer','adjustment')",
            name="valid_movement_type",
        ),
    )

    id = Column(Integer, primary_key=True)
    item_id = Column(Integer, ForeignKey("items.id"), nullable=False)
    warehouse_id = Column(Integer, ForeignKey("warehouses.id"), nullable=False)
    movement_type = Column(String, nullable=False)
    quantity = Column(Numeric, nullable=False)
    reference = Column(String)
    supplier_id = Column(Integer, ForeignKey("suppliers.id"))
    created_by = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    item = relationship("Item")
    warehouse = relationship("Warehouse")
    supplier = relationship("Supplier")


class Equipment(Base):
    __tablename__ = "equipment"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    location = Column(String)


equipment_items = Table(
    "equipment_items",
    Base.metadata,
    Column("equipment_id", Integer, ForeignKey("equipment.id"), primary_key=True),
    Column("item_id", Integer, ForeignKey("items.id"), primary_key=True),
)
