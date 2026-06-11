"""
Schemas Pydantic para validación de datos.
Definen la estructura de request/response de la API.
"""

from app.schemas.auth import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    TokenRefresh,
)
from app.schemas.receipt import (
    ReceiptCreate,
    ReceiptUpdate,
    ReceiptResponse,
    ReceiptListResponse,
    OCRResultResponse,
    OCRValidationRequest,
)
from app.schemas.contribution import (
    ContributionCreate,
    ContributionResponse,
    ContributionSummary,
)
from app.schemas.communication import (
    CommunicationCreate,
    CommunicationUpdate,
    CommunicationResponse,
)
from app.schemas.voting import (
    VotationCreate,
    VotationResponse,
    VoteRequest,
    VoteResponse,
    VotationResults,
)

__all__ = [
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "TokenResponse",
    "TokenRefresh",
    "ReceiptCreate",
    "ReceiptUpdate",
    "ReceiptResponse",
    "ReceiptListResponse",
    "OCRResultResponse",
    "OCRValidationRequest",
    "ContributionCreate",
    "ContributionResponse",
    "ContributionSummary",
    "CommunicationCreate",
    "CommunicationUpdate",
    "CommunicationResponse",
    "VotationCreate",
    "VotationResponse",
    "VoteRequest",
    "VoteResponse",
    "VotationResults",
]
