"""
Modelos de base de datos para el sistema SUNTUAP.
Define todas las tablas, relaciones e índices de PostgreSQL.
"""

from app.models.user import User
from app.models.affiliate import Affiliate, AffiliateDocument, AffiliateStatusHistory
from app.models.receipt import Receipt, ReceiptImage
from app.models.contribution import Contribution
from app.models.communication import Communication, CommunicationRead
from app.models.voting import Votation, VotationOption, Vote
from app.models.audit import AuditLog
from app.models.notification import Notification
from app.models.batch import BatchJob

__all__ = [
    "User",
    "Affiliate",
    "AffiliateDocument",
    "AffiliateStatusHistory",
    "Receipt",
    "ReceiptImage",
    "Contribution",
    "Communication",
    "CommunicationRead",
    "Votation",
    "VotationOption",
    "Vote",
    "AuditLog",
    "Notification",
    "BatchJob",
]
