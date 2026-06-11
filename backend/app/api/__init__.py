"""
Rutas de la API.
Definen los endpoints del sistema SUNTUAP.
"""

from app.api.auth import router as auth_router
from app.api.receipts import router as receipts_router
from app.api.members import router as members_router
from app.api.communications import router as communications_router
from app.api.voting import router as voting_router
from app.api.affiliates import router as affiliates_router
from app.api.deps import get_current_user, get_db

__all__ = [
    "auth_router",
    "receipts_router",
    "members_router",
    "communications_router",
    "voting_router",
    "affiliates_router",
    "get_current_user",
    "get_db",
]
