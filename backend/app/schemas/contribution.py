"""
Schemas para gestión de contribuciones/aportaciones.
"""

import uuid
from datetime import date
from typing import List, Optional
from pydantic import BaseModel, Field


class ContributionCreate(BaseModel):
    """
    Schema para creación de contribución.

    Attributes:
        receipt_id: ID del recibo asociado.
        affiliate_id: ID del afiliado.
        amount: Monto de la aportación.
        concept: Concepto de la aportación.
        contribution_date: Fecha de la aportación.
        period: Periodo (ej: "2024-Q1").
    """

    receipt_id: uuid.UUID = Field(..., description="ID del recibo asociado")
    affiliate_id: uuid.UUID = Field(..., description="ID del afiliado")
    amount: float = Field(..., gt=0, description="Monto de la aportación en MXN")
    concept: str = Field(..., min_length=1, max_length=500, description="Concepto")
    contribution_date: date = Field(..., description="Fecha de la aportación")
    period: Optional[str] = Field(None, max_length=20, description="Periodo")


class ContributionResponse(BaseModel):
    """Schema de respuesta de contribución."""

    id: uuid.UUID
    receipt_id: uuid.UUID
    affiliate_id: uuid.UUID
    amount: float
    concept: str
    contribution_date: date
    period: Optional[str] = None
    status: str
    created_at: date

    class Config:
        from_attributes = True


class ContributionSummary(BaseModel):
    """
    Schema de resumen de contribuciones para un afiliado.

    Attributes:
        affiliate_id: ID del afiliado.
        full_name: Nombre completo.
        employee_number: Número de empleado.
        total_contributions: Número total de aportaciones.
        total_amount: Monto total aportado.
        first_contribution: Fecha de primera aportación.
        last_contribution: Fecha de última aportación.
    """

    affiliate_id: uuid.UUID
    full_name: str
    employee_number: str
    total_contributions: int
    total_amount: float
    first_contribution: Optional[date] = None
    last_contribution: Optional[date] = None


class ContributionListResponse(BaseModel):
    """Schema de respuesta paginada para lista de contribuciones."""

    items: List[ContributionResponse]
    total: int
    page: int
    page_size: int
    pages: int
    summary: Optional[ContributionSummary] = None
