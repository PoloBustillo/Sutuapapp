"""
Modelos de recibos y sus imágenes.
Los recibos son los comprobantes físicos digitalizados.
"""

import uuid
from datetime import date, datetime
from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Receipt(Base):
    """
    Modelo de recibo sindical digitalizado.

    Representa un recibo físico que ha sido capturado y procesado
    mediante OCR. Contiene los campos estructurados extraídos.

    Attributes:
        id: Identificador único UUID del recibo.
        folio: Número de folio del recibo original.
        affiliate_id: FK al afiliado propietario del recibo.
        captured_by: FK al usuario que capturó el recibo.
        status: Estado del recibo en el pipeline de procesamiento.
        ocr_status: Estado del procesamiento OCR.
        amount: Cantidad monetaria del recibo.
        amount_in_words: Importe escrito con letra.
        concepto: Concepto del pago o aportación.
        other_details: Información adicional del recibo.
        dependency: Dependencia que emite el recibo.
        delegation: Delegación sindical.
        received_by: Persona que recibe el pago.
        signer_name: Nombre de quien firma el recibo.
        receipt_date: Fecha del recibo original.
        batch_id: ID del lote de procesamiento.
    """

    __tablename__ = "receipts"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único del recibo",
    )
    folio: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
        index=True,
        comment="Número de folio del recibo original",
    )
    affiliate_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("affiliates.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
        comment="FK al afiliado propietario",
    )
    captured_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
        comment="FK al usuario que capturó el recibo",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending",
        index=True,
        comment="Estado: pending, processing, validated, corrected, rejected",
    )
    ocr_status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending",
        index=True,
        comment="Estado OCR: pending, processing, completed, failed, manual_required",
    )
    amount: Mapped[float | None] = mapped_column(
        nullable=True,
        comment="Cantidad monetaria del recibo",
    )
    amount_in_words: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="Importe escrito con letra",
    )
    concept: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
        comment="Concepto del pago o aportación",
    )
    other_details: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="Información adicional del recibo",
    )
    dependency: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
        index=True,
        comment="Dependencia que emite el recibo",
    )
    delegation: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
        comment="Delegación sindical",
    )
    received_by: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
        comment="Persona que recibe el pago",
    )
    signer_name: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
        comment="Nombre de quien firma el recibo",
    )
    receipt_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
        index=True,
        comment="Fecha del recibo original",
    )
    batch_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True,
        index=True,
        comment="ID del lote de procesamiento",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        index=True,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    # Relaciones
    affiliate = relationship("Affiliate", back_populates="receipts")
    images = relationship("ReceiptImage", back_populates="receipt", cascade="all, delete-orphan")
    ocr_results = relationship("OCRResult", back_populates="receipt", cascade="all, delete-orphan")
    contribution = relationship("Contribution", back_populates="receipt", uselist=False)

    def __repr__(self) -> str:
        return f"<Receipt(id={self.id}, folio={self.folio}, status={self.status})>"


class ReceiptImage(Base):
    """
    Modelo de imagen de recibo.

    Almacena las URLs de las imágenes asociadas a un recibo:
    original, procesada y miniatura.

    Attributes:
        id: Identificador único UUID de la imagen.
        receipt_id: FK al recibo asociado.
        original_url: URL de la imagen original en S3/MinIO.
        processed_url: URL de la imagen preprocesada.
        thumbnail_url: URL de la miniatura.
        width: Ancho de la imagen en píxeles.
        height: Alto de la imagen en píxeles.
        mime_type: Tipo MIME de la imagen.
        file_size: Tamaño del archivo en bytes.
    """

    __tablename__ = "receipt_images"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único de la imagen",
    )
    receipt_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("receipts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="FK al recibo asociado",
    )
    original_url: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
        comment="URL de la imagen original en S3/MinIO",
    )
    processed_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
        comment="URL de la imagen preprocesada",
    )
    thumbnail_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
        comment="URL de la miniatura",
    )
    width: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        comment="Ancho de la imagen en píxeles",
    )
    height: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
        comment="Alto de la imagen en píxeles",
    )
    mime_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="Tipo MIME (image/jpeg, image/png, etc.)",
    )
    file_size: Mapped[int | None] = mapped_column(
        nullable=True,
        comment="Tamaño del archivo en bytes",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    receipt = relationship("Receipt", back_populates="images")

    def __repr__(self) -> str:
        return f"<ReceiptImage(id={self.id}, receipt_id={self.receipt_id})>"


class OCRResult(Base):
    """
    Modelo de resultado OCR.

    Almacena los resultados del procesamiento OCR de un recibo,
    incluyendo el texto extraído, campos estructurados y niveles de confianza.

    Attributes:
        id: Identificador único del resultado.
        receipt_id: FK al recibo procesado.
        engine_used: Motor OCR utilizado.
        raw_text: Texto crudo extraído por OCR.
        extracted_fields: Campos estructurados extraídos.
        confidence_scores: Niveles de confianza por campo.
        requires_review: Indica si requiere revisión humana.
        processed_at: Fecha y hora del procesamiento.
    """

    __tablename__ = "ocr_results"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    receipt_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("receipts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    engine_used: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="Motor OCR: mlkit, tesseract, google_vision",
    )
    raw_text: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
        comment="Texto crudo extraído por OCR",
    )
    extracted_fields: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
        comment="Campos estructurados extraídos del recibo",
    )
    confidence_scores: Mapped[dict] = mapped_column(
        JSONB,
        nullable=False,
        comment="Niveles de confianza por campo extraído",
    )
    requires_review: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        index=True,
        comment="Indica si el resultado requiere revisión humana",
    )
    processed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        comment="Fecha y hora del procesamiento OCR",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    receipt = relationship("Receipt", back_populates="ocr_results")
    corrections = relationship("OCRCorrection", back_populates="ocr_result", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<OCRResult(id={self.id}, engine={self.engine_used})>"


class OCRCorrection(Base):
    """
    Modelo de corrección OCR.

    Registra cada corrección manual realizada a un resultado OCR,
    proporcionando trazabilidad completa de los cambios.

    Attributes:
        id: Identificador único de la corrección.
        ocr_result_id: FK al resultado OCR corregido.
        corrected_by: FK al usuario que realizó la corrección.
        field_name: Nombre del campo corregido.
        old_value: Valor anterior (extraído por OCR).
        new_value: Valor nuevo (corregido por humano).
        reason: Razón de la corrección.
        corrected_at: Fecha y hora de la corrección.
    """

    __tablename__ = "ocr_corrections"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    ocr_result_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("ocr_results.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    corrected_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )
    field_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        comment="Nombre del campo corregido",
    )
    old_value: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="Valor anterior (extraído por OCR)",
    )
    new_value: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        comment="Valor nuevo (corregido por humano)",
    )
    reason: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="Razón de la corrección",
    )
    corrected_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    ocr_result = relationship("OCRResult", back_populates="corrections")

    def __repr__(self) -> str:
        return (
            f"<OCRCorrection(id={self.id}, field={self.field_name}, "
            f"corrected_by={self.corrected_by})>"
        )
