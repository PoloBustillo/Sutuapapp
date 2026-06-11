"""
Configuración de la base de datos con SQLAlchemy async.
Maneja la conexión a PostgreSQL y sesiones de base de datos.
"""

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import DeclarativeBase
from app.config import settings


# Crear motor asíncrono de SQLAlchemy
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    pool_size=20,
    max_overflow=10,
    pool_pre_ping=True,
)

# Fábrica de sesiones asíncronas
async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    """
    Clase base para todos los modelos de SQLAlchemy.
    Proporciona funcionalidad común como representación en string.
    """

    pass


async def get_db() -> AsyncSession:
    """
    Dependency injection para obtener una sesión de base de datos.
    Se usa en los endpoints de FastAPI.

    Yields:
        AsyncSession: Sesión de base de datos async.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db():
    """
    Inicializa la base de datos creando todas las tablas definidas en los modelos.
    Se ejecuta al iniciar la aplicación.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def close_db():
    """Cierra el motor de base de datos al finalizar la aplicación."""
    await engine.dispose()
