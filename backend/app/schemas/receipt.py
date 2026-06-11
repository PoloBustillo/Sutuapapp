"""
Schemas para gestión de recibos.
"""

import uuid
from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ReceiptCreate(BaseModel):
    """
    Schema para creación de recibo.

    Attributes:
        folio: Número de folio del recibo.
        affiliate_id: ID del afiliado propietario.
        amount: Cantidad monetaria.
        amount_in_words: Importe con letra.
        concept: Concepto del pago.
        dependency: Dependencia emisora.
        delegation: Delegación sindical.
        received_by: Persona que recibe.
        signer_name: Nombre de quien firma.
        receipt_date: Fecha del recibo.
    """

    folio: Optional[str] = Field(None, max_length=50, description="Número de folio")
    affiliate_id: Optional[uuid.UUID] = Field(None, description="ID del afiliado")
    amount: Optional[float] = Field(None, ge=0, description="Cantidad monetaria")
    amount_in_words: Optional[str] = Field(None, description="Importe con letra")
    concept: Optional[str] = Field(None, max_length=500, description="Concepto del pago")
    dependency: Optional[str] = Field(None, max_length=200, description="Dependencia")
    delegation: Optional[str] = Field(None, max_length=200, description="Delegación")
    received_by: Optional[str] = Field(None, max_length=200, description="Quien recibe")
    signer_name: Optional[str] = Field(None, max_length=200, description="Quien firma")
    receipt_date: Optional[date] = Field(None, description="Fecha del recibo")


class ReceiptUpdate(BaseModel):
    """
    Schema para actualización de recibo.
    Todos los campos son opcionales (actualización parcial).
    """

    folio: Optional[str] = Field(None, max_length=50)
    affiliate_id: Optional[uuid.UUID] = None
    amount: Optional[float] = Field(None, ge=0)
    amount_in_words: Optional[str] = None
    concept: Optional[str] = Field(None, max_length=500)
    dependency: Optional[str] = Field(None, max_length=200)
    delegation: Optional[str] = Field(None, max_length=200)
    received_by: Optional[str] = Field(None, max_length=200)
    signer_name: Optional[str] = Field(None, max_length=200)
    receipt_date: Optional[date] = None
    status: Optional[str] = Field(None, max_length=20)


class ReceiptImageResponse(BaseModel):
    """Schema de respuesta para imagen de recibo."""

    id: uuid.UUID
    original_url: str
    processed_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    width: Optional[int] = None
    height: Optional[int] = None
    mime_type: str
    file_size: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ReceiptResponse(BaseModel):
    """
    Schema de respuesta completa de recibo.
    Incluye información del recibo, imágenes y estado OCR.
    """

    id: uuid.UUID
    folio: Optional[str] = None
    affiliate_id: Optional[uuid.UUID] = None
    captured_by: uuid.UUID
    status: str
    ocr_status: str
    amount: Optional[float] = None
    amount_in_words: Optional[str] = None
    concept: Optional[str] = None
    other_details: Optional[str] = None
    dependency: Optional[str] = None
    delegation: Optional[str] = None
    received_by: Optional[str] = None
    signer_name: Optional[str] = None
    receipt_date: Optional[date] = None
    batch_id: Optional[uuid.UUID] = None
    created_at: datetime
    updated_at: datetime
    images: List[ReceiptImageResponse] = []

    class Config:
        from_attributes = True


class ReceiptListResponse(BaseModel):
    """Schema de respuesta paginada para lista de recibos."""

    items: List[ReceiptResponse]
    total: int
    page: int
    page_size: int
    pages: int


class OCRResultResponse(BaseModel):
    """Schema de respuesta para resultados OCR."""

    id: uuid.UUID
    receipt_id: uuid.UUID
    engine_used: str
    raw_text: Optional[dict] = None
    extracted_fields: dict
    confidence_scores: dict
    requires_review: bool
    processed_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True


class OCRValidationRequest(BaseModel):
    """
    Schema para validación de resultados OCR.

    Attributes:
        fields: Campos corregidos por el usuario.
        approved: Indica si el usuario aprueba los resultados.
    """

    fields: dict = Field(
        ...,
        description="Campos corregidos: {campo: valor_corregido}",
    )
    approved: bool = Field(
        default=True,
        description="Indica si el usuario aprueba los resultados",
    )
    reason: Optional[str] = Field(
        None,
        description="Razón de las correcciones realizadas",
    )
