"""
Aplicación principal FastAPI.
Punto de entrada del sistema SUNTUAP Backend.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db, close_db
from app.api import (
    auth_router,
    receipts_router,
    members_router,
    communications_router,
    voting_router,
    affiliates_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Gestiona el ciclo de vida de la aplicación.
    Inicializa la base de datos al iniciar y la cierra al finalizar.
    """
    # Startup
    await init_db()
    yield
    # Shutdown
    await close_db()


app = FastAPI(
    title="SUNTUAP API",
    description=(
        "API del sistema de digitalización de recibos y gestión sindical "
        "del Sindicato Unitario de Trabajadores de la Universidad Autónoma de Puebla."
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url="/redoc" if settings.DEBUG else None,
)

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar rutas
app.include_router(auth_router, prefix="/api")
app.include_router(receipts_router, prefix="/api")
app.include_router(members_router, prefix="/api")
app.include_router(communications_router, prefix="/api")
app.include_router(voting_router, prefix="/api")
app.include_router(affiliates_router, prefix="/api")


@app.get("/", tags=["Health"])
async def root():
    """
    Endpoint de salud del API.
    Retorna información básica del sistema.
    """
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "status": "operational",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint para monitoreo.
    """
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        workers=settings.WORKERS,
    )
