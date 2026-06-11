"""
Schemas para sistema de votaciones.
"""

import uuid
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class VotationOptionCreate(BaseModel):
    """Schema para creación de opción de votación."""

    option_text: str = Field(..., min_length=1, max_length=500, description="Texto de la opción")
    display_order: int = Field(default=0, description="Orden de visualización")


class VotationCreate(BaseModel):
    """
    Schema para creación de votación.

    Attributes:
        title: Título de la votación.
        description: Descripción y contexto.
        start_date: Fecha y hora de inicio.
        end_date: Fecha y hora de cierre.
        options: Lista de opciones de votación.
        total_eligible: Total de afiliados elegibles.
    """

    title: str = Field(..., min_length=1, max_length=300, description="Título")
    description: Optional[str] = Field(None, description="Descripción")
    start_date: datetime = Field(..., description="Fecha de inicio")
    end_date: datetime = Field(..., description="Fecha de cierre")
    options: List[VotationOptionCreate] = Field(
        ..., min_length=2, description="Mínimo 2 opciones"
    )
    total_eligible: int = Field(
        default=0, ge=0, description="Total de afiliados elegibles"
    )


class VotationOptionResponse(BaseModel):
    """Schema de respuesta de opción de votación."""

    id: uuid.UUID
    option_text: str
    display_order: int
    vote_count: int

    class Config:
        from_attributes = True


class VotationResponse(BaseModel):
    """Schema de respuesta de votación."""

    id: uuid.UUID
    title: str
    description: Optional[str] = None
    start_date: datetime
    end_date: datetime
    status: str
    total_eligible: int
    total_votes: int
    created_at: datetime
    options: List[VotationOptionResponse] = []

    class Config:
        from_attributes = True


class VoteRequest(BaseModel):
    """
    Schema para emisión de voto.

    Attributes:
        option_id: ID de la opción elegida.
        confirmation_token: Token de confirmación (PIN o biométrico).
    """

    option_id: uuid.UUID = Field(..., description="ID de la opción elegida")
    confirmation_token: str = Field(
        ..., min_length=4, description="PIN o token de confirmación"
    )


class VoteResponse(BaseModel):
    """Schema de respuesta al emitir voto."""

    vote_id: uuid.UUID
    anonymous_hash: str
    voted_at: datetime
    message: str


class VotationResults(BaseModel):
    """
    Schema de resultados de votación.
    Solo disponible después del cierre.

    Attributes:
        votation_id: ID de la votación.
        title: Título de la votación.
        status: Estado final.
        total_votes: Total de votos emitidos.
        total_eligible: Total de elegibles.
        participation_rate: Porcentaje de participación.
        results: Resultados por opción.
    """

    votation_id: uuid.UUID
    title: str
    status: str
    total_votes: int
    total_eligible: int
    participation_rate: float
    results: List[dict]


class VotationListResponse(BaseModel):
    """Schema de respuesta paginada para lista de votaciones."""

    items: List[VotationResponse]
    total: int
    page: int
    page_size: int
    pages: int
