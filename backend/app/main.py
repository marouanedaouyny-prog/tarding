import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api import poster, payments
from app.core.config import settings

app = FastAPI(
    title="CityPoster API",
    description="API for generating map posters",
    version="0.1.0",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure storage directory exists
storage_path = Path(settings.LOCAL_STORAGE_PATH)
storage_path.mkdir(parents=True, exist_ok=True)

# Mount static files for generated posters
app.mount("/posters", StaticFiles(directory=settings.LOCAL_STORAGE_PATH), name="posters")

# Include routers
app.include_router(poster.router, prefix="/api/v1/poster", tags=["poster"])
app.include_router(payments.router, prefix="/api/v1/payments", tags=["payments"])


@app.get("/")
async def root():
    return {"message": "Welcome to CityPoster API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}