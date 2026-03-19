import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

POSTGRES_URL = os.getenv("POSTGRES_URL", "postgresql+asyncpg://alphabot:alphabot123@localhost:5432/alphabot")

try:
    engine = create_async_engine(
        POSTGRES_URL,
        echo=False,
        pool_pre_ping=True,
        pool_size=10,
        max_overflow=20
    )
except Exception as e:
    print(f"Failed to connect to PostgreSQL: {e}")
    print("Using SQLite fallback for development")
    engine = create_async_engine(
        "sqlite+aiosqlite:////alphabot.db",
        echo=False
    )

AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)