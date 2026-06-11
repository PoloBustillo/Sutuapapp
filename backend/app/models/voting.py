"""
Modelos de votaciones y participación digital.
Sistema de votaciones anónimas, seguras y auditables.
"""

import uuid
from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Votation(Base):
    """
    Modelo de votación sindical.

    Representa una votación de asamblea o consulta interna.
    Los votos son anónimos pero la votación es auditada.

    Attributes:
        id: Identificador único UUID de la votación.
        title: Título de la votación.
        description: Descripción y contexto de la votación.
        start_date: Fecha y hora de inicio.
        end_date: Fecha y hora de cierre.
        status: Estado: draft, active, closed, cancelled.
        total_eligible: Total de afiliados elegibles para votar.
        total_votes: Total de votos emitidos.
    """

    __tablename__ = "votations"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único de la votación",
    )
    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
        comment="Título de la votación",
    )
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="Descripción y contexto de la votación",
    )
    start_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        comment="Fecha y hora de inicio de la votación",
    )
    end_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        comment="Fecha y hora de cierre de la votación",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="draft",
        index=True,
        comment="Estado: draft, active, closed, cancelled",
    )
    total_eligible: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Total de afiliados elegibles",
    )
    total_votes: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Total de votos emitidos",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    options = relationship("VotationOption", back_populates="votation", cascade="all, delete-orphan")
    votes = relationship("Vote", back_populates="votation", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Votation(id={self.id}, title={self.title[:30]}, status={self.status})>"


class VotationOption(Base):
    """
    Modelo de opción de votación.

    Cada votación tiene múltiples opciones entre las cuales
    eligen los afiliados.

    Attributes:
        id: Identificador único de la opción.
        votation_id: FK a la votación padre.
        option_text: Texto de la opción.
        display_order: Orden de visualización.
        vote_count: Conteo acumulado de votos para esta opción.
    """

    __tablename__ = "votation_options"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    votation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("votations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    option_text: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
        comment="Texto de la opción de votación",
    )
    display_order: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Orden de visualización de la opción",
    )
    vote_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Conteo acumulado de votos",
    )

    # Relaciones
    votation = relationship("Votation", back_populates="options")
    votes = relationship("Vote", back_populates="option")

    def __repr__(self) -> str:
        return f"<VotationOption(id={self.id}, text={self.option_text[:30]})>"


class Vote(Base):
    """
    Modelo de voto emitido.

    Almacena cada voto de forma anónima. El anonymous_hash
    permite verificar la integridad sin revelar identidad.

    Attributes:
        id: Identificador único del voto.
        votation_id: FK a la votación.
        option_id: FK a la opción elegida.
        anonymous_hash: Hash anónimo para verificación.
        voted_at: Fecha y hora del voto.
        is_valid: Indica si el voto es válido.
    """

    __tablename__ = "votes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    votation_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("votations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    option_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("votation_options.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    anonymous_hash: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
        comment="Hash SHA-256 anónimo para verificación de integridad",
    )
    voted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )
    is_valid: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        comment="Indica si el voto es válido",
    )

    # Relaciones
    votation = relationship("Votation", back_populates="votes")
    option = relationship("VotationOption", back_populates="votes")

    def __repr__(self) -> str:
        return f"<Vote(id={self.id}, votation={self.votation_id})>"
