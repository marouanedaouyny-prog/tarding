"""
Service for handling poster generation business logic.
Uses geopy Nominatim for real geocoding of any city in the world.
"""

import logging
import time
from typing import Optional, Dict, Any
from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError

logger = logging.getLogger(__name__)

# In-memory geocoding cache to avoid Nominatim rate limits
_geocode_cache: Dict[str, Dict[str, float]] = {}

_geolocator = Nominatim(user_agent="CityPoster/1.0 (contact@cityposter.app)")


class PosterService:
    def geocode_location(self, city: str, country: Optional[str] = None) -> Dict[str, float]:
        """Geocode a city name to lat/lon using Nominatim (OpenStreetMap)."""
        query = city.strip()
        if country and country.strip():
            query = f"{city.strip()}, {country.strip()}"
        
        cache_key = query.lower()
        if cache_key in _geocode_cache:
            return _geocode_cache[cache_key]
        
        for attempt in range(3):
            try:
                location = _geolocator.geocode(query, timeout=10)
                if location:
                    result = {"lat": location.latitude, "lon": location.longitude}
                    _geocode_cache[cache_key] = result
                    logger.info(f"Geocoded '{query}' → {result}")
                    return result
                # If query with country fails, try city only
                if country:
                    location = _geolocator.geocode(city.strip(), timeout=10)
                    if location:
                        result = {"lat": location.latitude, "lon": location.longitude}
                        _geocode_cache[cache_key] = result
                        logger.info(f"Geocoded '{city}' (no country) → {result}")
                        return result
                break
            except GeocoderTimedOut:
                logger.warning(f"Geocoding timed out for '{query}', attempt {attempt + 1}/3")
                if attempt < 2:
                    time.sleep(1)
            except GeocoderServiceError as e:
                logger.error(f"Geocoding service error for '{query}': {e}")
                break
        
        logger.warning(f"Could not geocode '{query}'. Defaulting to Paris.")
        return {"lat": 48.8566, "lon": 2.3522}

    def search_cities(self, query: str) -> list:
        """Search for city suggestions using Nominatim."""
        if len(query) < 2:
            return []
        try:
            results = _geolocator.geocode(
                query,
                exactly_one=False,
                limit=5,
                timeout=8,
                addressdetails=True,
                language="en",
                featuretype="settlement"
            )
            if not results:
                return []
            suggestions = []
            for r in results:
                addr = r.raw.get("address", {})
                city_name = (addr.get("city") or addr.get("town") or addr.get("village") 
                             or addr.get("municipality") or r.address.split(",")[0])
                country = addr.get("country", "")
                suggestions.append({"city": city_name, "country": country, "display": r.address})
            return suggestions
        except Exception as e:
            logger.error(f"City search error: {e}")
            return []

    def generate_poster_parameters(
        self,
        city: str,
        country: Optional[str] = None,
        theme: str = "sunset",
        size: str = "portrait",
        radius: str = "city_center",
        display_city: Optional[str] = None,
        font_family: Optional[str] = None,
        custom_coordinates: Optional[Dict[str, float]] = None,
        width: Optional[float] = None,
        height: Optional[float] = None
    ) -> Dict[str, Any]:
        if custom_coordinates and "lat" in custom_coordinates and "lon" in custom_coordinates:
            coordinates = custom_coordinates
        else:
            coordinates = self.geocode_location(city, country)

        size_mapping = {
            "square":    {"width": 12,   "height": 12},
            "portrait":  {"width": 12,   "height": 16},
            "landscape": {"width": 16,   "height": 12},
            "a4":        {"width": 8.27, "height": 11.69},
        }
        dimensions = size_mapping.get(size, size_mapping["portrait"])

        radius_mapping = {
            "neighborhood":   2,
            "city_center":    5,
            "full_metro":    10,
            "greater_region": 20,
        }
        distance_km = radius_mapping.get(radius, radius_mapping["city_center"])

        params = {
            "city": city,
            "country": country,
            "lat": coordinates["lat"],
            "lon": coordinates["lon"],
            "distance": distance_km,
            "width_in": width or dimensions["width"],
            "height_in": height or dimensions["height"],
            "theme": theme,
            "text": display_city or city,
            "font": font_family or "serif",
            "dpi": 150,
        }
        return params


poster_service = PosterService()
