"""
Modelo de contribuciones/aportaciones sindicales.
Registra cada aportación realizada por un afiliado.
"""

import uuid
from datetime import date, datetime
from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Contribution(Base):
    """
    Modelo de contribución sindical.

    Cada contribución está vinculada a un recibo digitalizado
    y representa una aportación monetaria del afiliado.

    Attributes:
        id: Identificador único UUID de la contribución.
        receipt_id: FK al recibo asociado.
        affiliate_id: FK al afiliado que realizó la aportación.
        amount: Monto de la aportación en pesos mexicanos.
        concept: Concepto de la aportación.
        contribution_date: Fecha de la aportación.
        period: Periodo de la aportación (ej: "2024-Q1").
        status: Estado de la contribución (confirmed, pending, disputed).
    """

    __tablename__ = "contributions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único de la contribución",
    )
    receipt_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("receipts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="FK al recibo asociado",
    )
    affiliate_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("affiliates.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
        comment="FK al afiliado que realizó la aportación",
    )
    amount: Mapped[float] = mapped_column(
        Numeric(12, 2),
        nullable=False,
        comment="Monto de la aportación en MXN",
    )
    concept: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
        index=True,
        comment="Concepto de la aportación",
    )
    contribution_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True,
        comment="Fecha de la aportación",
    )
    period: Mapped[str | None] = mapped_column(
        String(20),
        nullable=True,
        index=True,
        comment="Periodo: año-trimestre, año-mes, etc.",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="confirmed",
        comment="Estado: confirmed, pending, disputed",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    receipt = relationship("Receipt", back_populates="contribution")
    affiliate = relationship("Affiliate", back_populates="contributions")

    def __repr__(self) -> str:
        return (
            f"<Contribution(id={self.id}, amount={self.amount}, "
            f"date={self.contribution_date})>"
        )
