from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401  (ensures models are registered before create_all)
from .database import Base, SessionLocal, engine
from .routers import (
    categories,
    dashboard,
    equipment,
    import_csv,
    items,
    movements,
    stock,
    suppliers,
    units,
    warehouses,
)
from .seed import seed_demo_data

app = FastAPI(title="Inventory API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categories.router)
app.include_router(units.router)
app.include_router(items.router)
app.include_router(warehouses.router)
app.include_router(stock.router)
app.include_router(suppliers.router)
app.include_router(movements.router)
app.include_router(equipment.router)
app.include_router(dashboard.router)
app.include_router(import_csv.router)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok"}
