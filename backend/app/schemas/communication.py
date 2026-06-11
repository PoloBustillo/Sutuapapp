"""
Schemas para gestión de comunicaciones sindicales.
"""

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class CommunicationCreate(BaseModel):
    """
    Schema para creación de comunicación.

    Attributes:
        title: Título de la comunicación.
        content: Contenido (soporta HTML/Markdown).
        type: Tipo de comunicación.
        target_audience: Audiencia objetivo.
        is_published: Si es true, se publica inmediatamente.
    """

    title: str = Field(..., min_length=1, max_length=300, description="Título")
    content: str = Field(..., min_length=1, description="Contenido")
    type: str = Field(
        default="general",
        description="Tipo: news, bulletin, assembly_call, event, general",
    )
    target_audience: str = Field(
        default="all",
        description="Audiencia: all, active, retired, dependency, delegation",
    )
    is_published: bool = Field(
        default=False,
        description="Publicar inmediatamente",
    )


class CommunicationUpdate(BaseModel):
    """Schema para actualización de comunicación. Todos los campos opcionales."""

    title: Optional[str] = Field(None, min_length=1, max_length=300)
    content: Optional[str] = Field(None, min_length=1)
    type: Optional[str] = None
    target_audience: Optional[str] = None
    is_published: Optional[bool] = None


class CommunicationResponse(BaseModel):
    """Schema de respuesta de comunicación."""

    id: uuid.UUID
    title: str
    content: str
    type: str
    target_audience: str
    author_id: uuid.UUID
    is_published: bool
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CommunicationListResponse(BaseModel):
    """Schema de respuesta paginada para lista de comunicaciones."""

    items: list[CommunicationResponse]
    total: int
    page: int
    page_size: int
    pages: int
