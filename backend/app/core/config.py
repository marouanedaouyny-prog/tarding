from pydantic_settings import BaseSettings
from typing import List, Optional
import os

class Settings(BaseSettings):
    # API Settings
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "CityPoster"
    
    # CORS Settings
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    
    # Database Settings (for future implementation)
    DATABASE_URL: str = "sqlite:///./cityposter.db"
    
    # Redis Settings (for Celery)
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_DB: int = 0
    
    # Celery Settings
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/0"
    
    # File Storage Settings
    STORAGE_TYPE: str = "local"  # Could be "s3", "r2", "local"
    LOCAL_STORAGE_PATH: str = "./generated_posters"
    
    # Geocoding Settings
    GEOCODING_PROVIDER: str = "nominatim"  # Options: nominatim, mapbox, positionstack
    GEOCODING_API_KEY: Optional[str] = None  # For paid services
    
    # Payment Settings (Stripe)
    STRIPE_PUBLISHABLE_KEY: Optional[str] = None
    STRIPE_SECRET_KEY: Optional[str] = None
    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    
    # Security
    SECRET_KEY: str = "your-secret-key-here"  # Should be overridden in production
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    model_config = {
        "case_sensitive": True,
        "env_file": ".env"
    }

settings = Settings()