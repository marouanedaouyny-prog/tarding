"""
Background tasks for poster generation.
Uses OSM tile-based rendering with correct coordinate math.
"""

import logging
import math
import os
import time
import threading
import uuid
from pathlib import Path
from typing import Optional, Dict, Any

import numpy as np
from PIL import Image, ImageDraw, ImageFont
import requests
from io import BytesIO

from app.core.config import settings

logger = logging.getLogger(__name__)

# In-memory job store (sufficient for single-server SaaS)
JOBS: Dict[str, Dict[str, Any]] = {}

# ---------------------------------------------------------------------------
# Theme definitions
# ---------------------------------------------------------------------------
THEME_CONFIGS = {
    "sunset": {
        "bg": "#1a0a1a", "water": "#c94b4b", "land": "#2d1b2d",
        "roads_main": "#ffb347", "roads_other": "#cc8f39",
        "parks": "#2d5a27", "text": "#ffffff", "accent": "#ff6b9d",
        "road_bright_thresh": 210, "road_mid_thresh": 160,
    },
    "ocean": {
        "bg": "#0a1929", "water": "#0077B6", "land": "#1a3a5c",
        "roads_main": "#90E0EF", "roads_other": "#48CAE4",
        "parks": "#52B788", "text": "#CAF0F8", "accent": "#00F5FF",
        "road_bright_thresh": 210, "road_mid_thresh": 160,
    },
    "forest": {
        "bg": "#0d1f0d", "water": "#2d6a4f", "land": "#1a2e1a",
        "roads_main": "#98D8AA", "roads_other": "#7bc496",
        "parks": "#3d8b37", "text": "#E8F5E9", "accent": "#7CB342",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
    "noir": {
        "bg": "#0a0a0a", "water": "#1e1e1e", "land": "#141414",
        "roads_main": "#777777", "roads_other": "#444444",
        "parks": "#1a1a1a", "text": "#ffffff", "accent": "#aaaaaa",
        "road_bright_thresh": 180, "road_mid_thresh": 120,
    },
    "neon_cyberpunk": {
        "bg": "#0d0221", "water": "#0d0221", "land": "#1a0533",
        "roads_main": "#00ffff", "roads_other": "#ff00ff",
        "parks": "#1a0533", "text": "#00ffff", "accent": "#ff00ff",
        "road_bright_thresh": 200, "road_mid_thresh": 140,
    },
    "midnight_blue": {
        "bg": "#0d1b2a", "water": "#1B3A5F", "land": "#152b44",
        "roads_main": "#778DA9", "roads_other": "#5C7291",
        "parks": "#2E4057", "text": "#E0E1DD", "accent": "#00B4D8",
        "road_bright_thresh": 200, "road_mid_thresh": 150,
    },
    "terracotta": {
        "bg": "#1a0f0a", "water": "#8B4513", "land": "#2d1f14",
        "roads_main": "#DEB887", "roads_other": "#C49667",
        "parks": "#556B2F", "text": "#FAEBD7", "accent": "#FF8C42",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
    "warm_beige": {
        "bg": "#2d2416", "water": "#8B7355", "land": "#3d3220",
        "roads_main": "#C4A77D", "roads_other": "#9A8661",
        "parks": "#5d6b3d", "text": "#FFF8DC", "accent": "#DAA520",
        "road_bright_thresh": 205, "road_mid_thresh": 150,
    },
    # Extended themes (mapped from PRD)
    "blueprint": {
        "bg": "#0a1628", "water": "#1e3a5f", "land": "#0d2040",
        "roads_main": "#4fc3f7", "roads_other": "#29b6f6",
        "parks": "#1b4332", "text": "#e3f2fd", "accent": "#81d4fa",
        "road_bright_thresh": 200, "road_mid_thresh": 140,
    },
    "japanese_ink": {
        "bg": "#f5f0e8", "water": "#c8b89a", "land": "#e8e0d0",
        "roads_main": "#2c2c2c", "roads_other": "#555555",
        "parks": "#6b8f5e", "text": "#1a1a1a", "accent": "#8b0000",
        "road_bright_thresh": 220, "road_mid_thresh": 170,
    },
    "emerald": {
        "bg": "#022c22", "water": "#014421", "land": "#033a2a",
        "roads_main": "#6fcf97", "roads_other": "#27ae60",
        "parks": "#1a5c35", "text": "#d4edda", "accent": "#00e676",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
    "pastel_dream": {
        "bg": "#fce4ec", "water": "#b3e5fc", "land": "#f8bbd0",
        "roads_main": "#ce93d8", "roads_other": "#ef9a9a",
        "parks": "#c8e6c9", "text": "#4a148c", "accent": "#ff80ab",
        "road_bright_thresh": 220, "road_mid_thresh": 175,
    },
    "autumn": {
        "bg": "#1a0800", "water": "#7b3f00", "land": "#2d1500",
        "roads_main": "#ff8c00", "roads_other": "#cc5500",
        "parks": "#556b2f", "text": "#fff3e0", "accent": "#ff6d00",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
    "copper_patina": {
        "bg": "#0d1f1a", "water": "#2d6a5f", "land": "#1a3028",
        "roads_main": "#b5651d", "roads_other": "#8b4513",
        "parks": "#3d6b5c", "text": "#e8f5e9", "accent": "#cd7f32",
        "road_bright_thresh": 205, "road_mid_thresh": 150,
    },
    "monochrome_blue": {
        "bg": "#030d1a", "water": "#0d47a1", "land": "#0a2744",
        "roads_main": "#90caf9", "roads_other": "#64b5f6",
        "parks": "#1565c0", "text": "#e3f2fd", "accent": "#42a5f5",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
    "gradient_roads": {
        "bg": "#11001c", "water": "#200040", "land": "#180030",
        "roads_main": "#ff6ec7", "roads_other": "#b967ff",
        "parks": "#1a472a", "text": "#ffffff", "accent": "#01cdfe",
        "road_bright_thresh": 210, "road_mid_thresh": 155,
    },
}


# ---------------------------------------------------------------------------
# Tile math helpers
# ---------------------------------------------------------------------------
def _lat_lon_to_tile(lat: float, lon: float, zoom: int):
    """Convert lat/lon to OSM tile x/y at given zoom."""
    n = 2 ** zoom
    x = int((lon + 180.0) / 360.0 * n)
    lat_r = math.radians(lat)
    y = int((1.0 - math.log(math.tan(lat_r) + 1.0 / math.cos(lat_r)) / math.pi) / 2.0 * n)
    return x, y


def _choose_zoom(distance_km: float) -> int:
    """Pick an appropriate zoom level for a given coverage radius."""
    if distance_km <= 3:
        return 15
    elif distance_km <= 6:
        return 14
    elif distance_km <= 12:
        return 13
    elif distance_km <= 20:
        return 12
    else:
        return 11


def _hex_to_rgb(hex_color: str):
    h = hex_color.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))


def _recolor_tile_numpy(img: Image.Image, theme: dict) -> Image.Image:
    """Fast vectorised tile recolour using numpy."""
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:,:,0], arr[:,:,1], arr[:,:,2]
    avg = (r + g + b) / 3.0

    bright_t = theme.get("road_bright_thresh", 210)
    mid_t    = theme.get("road_mid_thresh",    160)

    # Classify pixels
    is_road_main  = (avg >= bright_t)
    is_road_other = (~is_road_main) & (avg >= mid_t)
    is_water      = (~is_road_main) & (~is_road_other) & (b > r + 10) & (b > g * 0.85)
    is_park       = (~is_road_main) & (~is_road_other) & (~is_water) & (g > r + 8) & (g > b)
    is_land       = ~(is_road_main | is_road_other | is_water | is_park)

    out = np.zeros_like(arr, dtype=np.uint8)
    for mask, key in [
        (is_road_main,  "roads_main"),
        (is_road_other, "roads_other"),
        (is_water,      "water"),
        (is_park,       "parks"),
        (is_land,       "land"),
    ]:
        if mask.any():
            color = np.array(_hex_to_rgb(theme[key]), dtype=np.uint8)
            out[mask] = color

    return Image.fromarray(out, "RGB")


def _fetch_tile(zoom: int, tx: int, ty: int, session: requests.Session) -> Optional[Image.Image]:
    """Fetch a single OSM tile with caching and error handling."""
    n = 2 ** zoom
    if not (0 <= tx < n and 0 <= ty < n):
        return None
    url = f"https://tile.openstreetmap.org/{zoom}/{tx}/{ty}.png"
    try:
        resp = session.get(url, timeout=12)
        if resp.status_code == 200:
            return Image.open(BytesIO(resp.content)).convert("RGB")
    except Exception as e:
        logger.debug(f"Tile fetch failed {url}: {e}")
    return None


# ---------------------------------------------------------------------------
# Main poster generation
# ---------------------------------------------------------------------------
def generate_map_poster(
    city: str,
    lat: float,
    lon: float,
    distance_km: float,
    theme: str,
    width_in: float,
    height_in: float,
    dpi: int,
    output_path: Path,
    text: str,
    font_family: str,
) -> str:
    """
    Generate a beautiful, themed map poster centred on (lat, lon).
    Returns the path to the saved PNG.
    """
    tc = THEME_CONFIGS.get(theme, THEME_CONFIGS["sunset"])
    zoom = _choose_zoom(distance_km)
    TILE_SIZE = 256

    # Canvas size in pixels
    W = int(width_in * dpi)
    H = int(height_in * dpi)

    # Centre tile
    cx, cy = _lat_lon_to_tile(lat, lon, zoom)

    # How many tiles we need in each direction
    tiles_x = math.ceil(W / TILE_SIZE) + 2
    tiles_y = math.ceil(H / TILE_SIZE) + 2

    # Pixel offset of the centre tile's top-left corner so that our canvas is
    # centred on the target coordinates.
    # Within the centre tile, the exact pixel for (lat, lon):
    n = 2 ** zoom
    # fractional tile position
    frac_x = (lon + 180.0) / 360.0 * n
    frac_y = (1.0 - math.log(math.tan(math.radians(lat)) + 1.0 / math.cos(math.radians(lat))) / math.pi) / 2.0 * n
    # pixel within the tile (0-255)
    px_in_tile_x = (frac_x - cx) * TILE_SIZE
    px_in_tile_y = (frac_y - cy) * TILE_SIZE

    # Where on canvas should (lat, lon) sit? — the centre
    # So the top-left of the centre tile on the canvas:
    tile_origin_x = W // 2 - int(px_in_tile_x)
    tile_origin_y = H // 2 - int(px_in_tile_y)

    # Starting tile offset so we cover the full canvas
    start_tx_offset = -math.ceil(tile_origin_x / TILE_SIZE) - 1
    start_ty_offset = -math.ceil(tile_origin_y / TILE_SIZE) - 1

    canvas = Image.new("RGB", (W, H), _hex_to_rgb(tc["bg"]))

    session = requests.Session()
    session.headers.update({"User-Agent": "CityPoster/1.0 (contact@cityposter.app)"})

    tiles_needed_x = math.ceil(W / TILE_SIZE) + 3
    tiles_needed_y = math.ceil(H / TILE_SIZE) + 3

    for dy in range(start_ty_offset, start_ty_offset + tiles_needed_y):
        for dx in range(start_tx_offset, start_tx_offset + tiles_needed_x):
            tx = cx + dx
            ty = cy + dy
            tile_img = _fetch_tile(zoom, tx, ty, session)
            if tile_img is None:
                continue
            tile_img = _recolor_tile_numpy(tile_img, tc)
            x_pos = tile_origin_x + dx * TILE_SIZE
            y_pos = tile_origin_y + dy * TILE_SIZE
            canvas.paste(tile_img, (x_pos, y_pos))

    # ---- Overlay: gradient vignette at top and bottom ----
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_ov = ImageDraw.Draw(overlay)
    bg_rgb = _hex_to_rgb(tc["bg"])

    grad_h = int(H * 0.22)  # top gradient
    for y in range(grad_h):
        alpha = int(220 * (1 - y / grad_h))
        draw_ov.line([(0, y), (W, y)], fill=(*bg_rgb, alpha))
    # bottom gradient
    grad_b = int(H * 0.18)
    for y in range(grad_b):
        alpha = int(180 * y / grad_b)
        draw_ov.line([(0, H - grad_b + y), (W, H - grad_b + y)], fill=(*bg_rgb, alpha))

    canvas = canvas.convert("RGBA")
    canvas = Image.alpha_composite(canvas, overlay).convert("RGB")

    # ---- Text overlay ----
    draw = ImageDraw.Draw(canvas)
    text_rgb = _hex_to_rgb(tc["text"])
    accent_rgb = _hex_to_rgb(tc["accent"])

    def _load_font(size: int):
        candidates = [
            "arial.ttf", "Arial.ttf",
            "DejaVuSans.ttf", "DejaVuSans-Bold.ttf",
            "LiberationSans-Regular.ttf",
            "NotoSans-Regular.ttf",
        ]
        if font_family == "mono":
            candidates = ["cour.ttf", "CourierNew.ttf", "DejaVuSansMono.ttf"] + candidates
        elif font_family in ("serif", "times"):
            candidates = ["times.ttf", "Times New Roman.ttf", "DejaVuSerif.ttf"] + candidates
        for name in candidates:
            try:
                return ImageFont.truetype(name, size)
            except (IOError, OSError):
                continue
        return ImageFont.load_default()

    title_size = max(int(H * 0.045), 24)
    sub_size = max(int(H * 0.022), 14)
    tiny_size = max(int(H * 0.014), 10)

    title_font = _load_font(title_size)
    sub_font = _load_font(sub_size)
    tiny_font = _load_font(tiny_size)

    title_text = text.upper()
    bbox = draw.textbbox((0, 0), title_text, font=title_font)
    tw = bbox[2] - bbox[0]
    tx_pos = W // 2 - tw // 2
    ty_pos = int(H * 0.035)
    # Shadow
    draw.text((tx_pos + 2, ty_pos + 2), title_text, fill=(0, 0, 0, 120), font=title_font)
    draw.text((tx_pos, ty_pos), title_text, fill=text_rgb, font=title_font)

    # Coordinates subtitle
    coords_text = f"{abs(lat):.4f}° {'N' if lat >= 0 else 'S'},  {abs(lon):.4f}° {'E' if lon >= 0 else 'W'}"
    bbox2 = draw.textbbox((0, 0), coords_text, font=sub_font)
    cw = bbox2[2] - bbox2[0]
    draw.text((W // 2 - cw // 2, ty_pos + title_size + int(H * 0.01)), coords_text, fill=accent_rgb, font=sub_font)

    # Decorative line under title
    line_y = ty_pos + title_size + sub_size + int(H * 0.025)
    line_w = int(W * 0.3)
    draw.line([(W // 2 - line_w // 2, line_y), (W // 2 + line_w // 2, line_y)], fill=(*accent_rgb,), width=2)

    # Attribution (bottom)
    attr_text = "© @m-one"
    draw.text((int(W * 0.02), H - tiny_size - int(H * 0.02)), attr_text, fill=(*text_rgb, 120), font=tiny_font)

    # Border frame
    border = int(W * 0.025)
    draw.rectangle([border, border, W - border, H - border], outline=(*text_rgb, 60), width=2)

    # Save
    output_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(str(output_path), "PNG", dpi=(dpi, dpi))
    logger.info(f"Poster saved: {output_path}")
    return str(output_path)


# ---------------------------------------------------------------------------
# Threading-based job runner
# ---------------------------------------------------------------------------
def generate_poster_background(
    job_id: str,
    city: str,
    country: Optional[str] = None,
    theme: str = "sunset",
    size: str = "portrait",
    radius: str = "city_center",
    display_city: Optional[str] = None,
    font_family: Optional[str] = None,
    custom_coordinates: Optional[Dict[str, Any]] = None,
    width: Optional[float] = None,
    height: Optional[float] = None,
):
    try:
        logger.info(f"[{job_id}] Starting poster generation for '{city}'")
        JOBS[job_id] = {"status": "PROCESSING", "progress": "Geocoding location…", "result_url": None, "error": None}

        from app.services.poster_service import poster_service
        params = poster_service.generate_poster_parameters(
            city=city, country=country, theme=theme, size=size, radius=radius,
            display_city=display_city, font_family=font_family,
            custom_coordinates=custom_coordinates, width=width, height=height,
        )
        logger.info(f"[{job_id}] Params: {params}")

        JOBS[job_id]["progress"] = "Fetching map tiles…"
        result_filename = f"{job_id}.png"
        storage_path = Path(settings.LOCAL_STORAGE_PATH) / result_filename

        JOBS[job_id]["progress"] = "Rendering poster…"
        generate_map_poster(
            city=params["city"],
            lat=params["lat"],
            lon=params["lon"],
            distance_km=params["distance"],
            theme=params["theme"],
            width_in=params["width_in"],
            height_in=params["height_in"],
            dpi=params["dpi"],
            output_path=storage_path,
            text=params["text"],
            font_family=params["font"],
        )

        result_url = f"/posters/{result_filename}"
        JOBS[job_id] = {"status": "COMPLETED", "progress": "Done!", "result_url": result_url, "error": None}
        logger.info(f"[{job_id}] Generation complete → {result_url}")

    except Exception as e:
        logger.exception(f"[{job_id}] Poster generation failed")
        JOBS[job_id] = {"status": "FAILED", "progress": "Generation failed", "result_url": None, "error": str(e)}


def start_poster_generation(
    city: str,
    country: Optional[str] = None,
    theme: str = "sunset",
    size: str = "portrait",
    radius: str = "city_center",
    display_city: Optional[str] = None,
    font_family: Optional[str] = None,
    custom_coordinates: Optional[Dict[str, Any]] = None,
    width: Optional[float] = None,
    height: Optional[float] = None,
) -> str:
    job_id = str(uuid.uuid4())
    JOBS[job_id] = {"status": "PENDING", "progress": "Job queued", "result_url": None, "error": None}
    t = threading.Thread(
        target=generate_poster_background,
        args=(job_id, city, country, theme, size, radius, display_city, font_family, custom_coordinates, width, height),
        daemon=True,
    )
    t.start()
    return job_id


def get_poster_status(job_id: str) -> Dict[str, Any]:
    return JOBS.get(job_id, {
        "status": "NOT_FOUND", "progress": "Job not found", "result_url": None, "error": "Job ID not found",
    })
