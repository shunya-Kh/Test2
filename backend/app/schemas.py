from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict


class CategoryBase(BaseModel):
    name: str
    parent_id: Optional[int] = None


class CategoryCreate(CategoryBase):
    pass


class CategoryOut(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class UnitBase(BaseModel):
    name: str


class UnitCreate(UnitBase):
    pass


class UnitOut(UnitBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class ItemBase(BaseModel):
    sku: Optional[str] = None
    name: str
    category_id: Optional[int] = None
    unit_id: Optional[int] = None
    min_stock: Decimal = Decimal(0)
    specs: Optional[dict] = None


class ItemCreate(ItemBase):
    pass


class ItemUpdate(BaseModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    category_id: Optional[int] = None
    unit_id: Optional[int] = None
    min_stock: Optional[Decimal] = None
    specs: Optional[dict] = None


class ItemOut(ItemBase):
    id: int
    created_at: datetime
    category_name: Optional[str] = None
    unit_name: Optional[str] = None
    total_quantity: Decimal = Decimal(0)
    model_config = ConfigDict(from_attributes=True)


class WarehouseBase(BaseModel):
    name: str


class WarehouseCreate(WarehouseBase):
    pass


class WarehouseOut(WarehouseBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class SupplierBase(BaseModel):
    name: str
    contact: Optional[str] = None


class SupplierCreate(SupplierBase):
    pass


class SupplierOut(SupplierBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class StockOut(BaseModel):
    item_id: int
    item_name: str
    sku: Optional[str] = None
    warehouse_id: int
    warehouse_name: str
    quantity: Decimal
    unit_name: Optional[str] = None
    min_stock: Decimal
    low_stock: bool


class MovementBase(BaseModel):
    item_id: int
    warehouse_id: int
    movement_type: str
    quantity: Decimal
    reference: Optional[str] = None
    supplier_id: Optional[int] = None
    created_by: Optional[str] = None


class MovementCreate(MovementBase):
    pass


class MovementOut(MovementBase):
    id: int
    created_at: datetime
    item_name: Optional[str] = None
    warehouse_name: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


class TransferCreate(BaseModel):
    item_id: int
    from_warehouse_id: int
    to_warehouse_id: int
    quantity: Decimal
    reference: Optional[str] = None
    created_by: Optional[str] = None


class EquipmentBase(BaseModel):
    name: str
    location: Optional[str] = None


class EquipmentCreate(EquipmentBase):
    pass


class EquipmentOut(EquipmentBase):
    id: int
    model_config = ConfigDict(from_attributes=True)


class DashboardSummary(BaseModel):
    total_items: int
    total_categories: int
    total_warehouses: int
    low_stock_count: int
    movements_today: int
