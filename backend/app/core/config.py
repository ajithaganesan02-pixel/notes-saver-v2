import os
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Notes Saver Enterprise API"
    VERSION: str = "2.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "production"

    # Server Binding
    HOST: str = "0.0.0.0"
    PORT: int = 8008
    WORKERS: int = 2

    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./notes_saver_v2.db")

    def model_post_init(self, __context) -> None:
        if self.DATABASE_URL.startswith("postgres://"):
            self.DATABASE_URL = self.DATABASE_URL.replace("postgres://", "postgresql://", 1)

    # CORS
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:8088",
        "http://127.0.0.1:8088",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:80",
        "http://localhost",
        "*",
    ]

    model_config = SettingsConfigDict(case_sensitive=True, env_file=".env", extra="ignore")


settings = Settings()
