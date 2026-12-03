from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.db import get_db, init_db
from app.scoring.store import ModelUnavailableError, load_published
from app.routers import listing_import, property_photo, photo_evidence, home_walk, eco_tips, admin, admin_costs, articles, costs, help, integrations, leads, products, properties, scoring, tracking

settings = get_settings()
default_cors_origins = [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5174",
    "http://localhost:5174",
    "https://vpsf-calculator.onrender.com",
    "https://vpsf-frontend.onrender.com",
    "https://app.valuepersquarefoot.com",
]


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(dict.fromkeys([*settings.cors_origins, *default_cors_origins])),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(listing_import.router)
app.include_router(property_photo.router)
app.include_router(photo_evidence.router)
app.include_router(home_walk.router)
app.include_router(properties.router)
app.include_router(scoring.router)
app.include_router(products.router)
app.include_router(leads.router)
app.include_router(admin.router)
app.include_router(integrations.router)
app.include_router(tracking.router)
app.include_router(articles.router)
app.include_router(help.router)
app.include_router(eco_tips.router)
app.include_router(costs.router)
app.include_router(admin_costs.router)
from app.routers.certifications import router as certifications_router
app.include_router(certifications_router)


@app.get("/api/health")
async def health(db: Session = Depends(get_db)) -> dict[str, str]:
    try:
        version = load_published(db).version
    except ModelUnavailableError as error:
        raise HTTPException(status_code=503, detail="Scoring model unavailable") from error
    return {"status": "ok", "modelVersion": version}

from app.routers.demos import router as demos_router
app.include_router(demos_router)
from app.routers.reports import router as reports_router
app.include_router(reports_router)

from app.routers.analysis_drafts import router as analysis_drafts_router
app.include_router(analysis_drafts_router)
