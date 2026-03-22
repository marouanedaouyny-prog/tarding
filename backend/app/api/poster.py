from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from typing import Optional, List
from app.tasks.poster_tasks import start_poster_generation, get_poster_status
from app.services.poster_service import poster_service

router = APIRouter()


class PosterRequest(BaseModel):
    city: str
    country: Optional[str] = None
    theme: str = "sunset"
    size: str = "portrait"
    radius: str = "city_center"
    display_city: Optional[str] = None
    font_family: Optional[str] = None
    custom_coordinates: Optional[dict] = None
    width: Optional[float] = None
    height: Optional[float] = None


class PosterResponse(BaseModel):
    job_id: str
    status: str
    message: str


class PosterStatusResponse(BaseModel):
    job_id: str
    status: str
    progress: Optional[str] = None
    result_url: Optional[str] = None
    error: Optional[str] = None


class GeocodeResult(BaseModel):
    city: str
    country: str
    display: str


@router.post("/generate", response_model=PosterResponse)
async def generate_poster(request: PosterRequest):
    """Start an async poster generation job."""
    if not request.city.strip():
        raise HTTPException(status_code=422, detail="City name is required")

    job_id = start_poster_generation(
        city=request.city,
        country=request.country,
        theme=request.theme,
        size=request.size,
        radius=request.radius,
        display_city=request.display_city,
        font_family=request.font_family,
        custom_coordinates=request.custom_coordinates,
        width=request.width,
        height=request.height,
    )
    return PosterResponse(job_id=job_id, status="processing", message="Poster generation started")


@router.get("/status/{job_id}", response_model=PosterStatusResponse)
async def get_poster_status_endpoint(job_id: str):
    """Poll the status of a poster generation job."""
    info = get_poster_status(job_id)
    status_map = {
        "PENDING":    "processing",
        "PROCESSING": "processing",
        "COMPLETED":  "completed",
        "FAILED":     "failed",
        "NOT_FOUND":  "not_found",
    }
    return PosterStatusResponse(
        job_id=job_id,
        status=status_map.get(info["status"], "unknown"),
        progress=info.get("progress"),
        result_url=info.get("result_url"),
        error=info.get("error"),
    )


@router.get("/geocode", response_model=List[GeocodeResult])
async def geocode_city(q: str = Query(..., min_length=2, description="City search query")):
    """Return city suggestions for autocomplete."""
    suggestions = poster_service.search_cities(q)
    return [GeocodeResult(**s) for s in suggestions]