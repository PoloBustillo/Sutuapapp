"""
Modelo de trabajos por lotes.
Registra el progreso de procesamiento de lotes de recibos.
"""

import uuid
from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, Integer, String
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class BatchJob(Base):
    """
    Modelo de trabajo por lote.

    Registra el progreso de procesamiento de lotes de recibos
    u otras operaciones batch del sistema.

    Attributes:
        id: Identificador único del trabajo.
        name: Nombre descriptivo del trabajo.
        status: Estado: pending, processing, completed, failed.
        total_items: Total de elementos a procesar.
        processed_items: Elementos procesados exitosamente.
        failed_items: Elementos que fallaron.
        job_metadata: Metadatos adicionales del trabajo.
        created_by: FK al usuario que creó el trabajo.
        started_at: Fecha y hora de inicio del procesamiento.
        completed_at: Fecha y hora de finalización.
    """

    __tablename__ = "batch_jobs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        comment="Nombre descriptivo del trabajo batch",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending",
        index=True,
        comment="Estado: pending, processing, completed, failed",
    )
    total_items: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Total de elementos a procesar",
    )
    processed_items: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Elementos procesados exitosamente",
    )
    failed_items: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Elementos que fallaron durante el procesamiento",
    )
    job_metadata: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
        comment="Metadatos adicionales del trabajo batch",
    )
    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Fecha y hora de inicio del procesamiento",
    )
    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Fecha y hora de finalización del procesamiento",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        index=True,
    )

    # Relaciones
    creator = relationship("User", back_populates="batch_jobs")

    def __repr__(self) -> str:
        return (
            f"<BatchJob(id={self.id}, name={self.name}, "
            f"status={self.status}, progress={self.processed_items}/{self.total_items})>"
        )
