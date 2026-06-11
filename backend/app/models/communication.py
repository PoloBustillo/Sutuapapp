"""
Modelos de comunicaciones sindicales.
Noticias, comunicados, convocatorias y eventos.
"""

import uuid
from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Communication(Base):
    """
    Modelo de comunicación sindical.

    Representa noticias, comunicados, convocatorias y otros
    contenidos publicados para los afiliados.

    Attributes:
        id: Identificador único UUID de la comunicación.
        title: Título de la comunicación.
        content: Contenido completo (soporta HTML/Markdown).
        type: Tipo: news, bulletin, assembly_call, event, general.
        target_audience: Audiencia: all, active, retired, dependency, delegation.
        author_id: FK al usuario que creó la comunicación.
        is_published: Indica si está publicada (borrador vs publicada).
        published_at: Fecha y hora de publicación.
    """

    __tablename__ = "communications"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único de la comunicación",
    )
    title: Mapped[str] = mapped_column(
        String(300),
        nullable=False,
        comment="Título de la comunicación",
    )
    content: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        comment="Contenido completo de la comunicación",
    )
    type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="general",
        index=True,
        comment="Tipo: news, bulletin, assembly_call, event, general",
    )
    target_audience: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        default="all",
        comment="Audiencia objetivo: all, active, retired, dependency, delegation",
    )
    author_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False,
        index=True,
        comment="FK al usuario autor de la comunicación",
    )
    is_published: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        index=True,
        comment="Indica si la comunicación está publicada",
    )
    published_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Fecha y hora de publicación",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    # Relaciones
    author = relationship("User", back_populates="communications")
    reads = relationship("CommunicationRead", back_populates="communication", cascade="all, delete-orphan")

    def __repr__(self) -> str:
        return f"<Communication(id={self.id}, title={self.title[:30]}, type={self.type})>"


class CommunicationRead(Base):
    """
    Modelo de lectura de comunicación.

    Registra qué afiliados han leído cada comunicación,
    permitiendo métricas de alcance y engagement.

    Attributes:
        id: Identificador único del registro.
        communication_id: FK a la comunicación leída.
        affiliate_id: FK al afiliado que leyó.
        read_at: Fecha y hora de la lectura.
    """

    __tablename__ = "communication_reads"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    communication_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("communications.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    affiliate_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("affiliates.id", ondelete="CASCADE"),
        nullable=False,
    )
    read_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
    )

    # Relaciones
    communication = relationship("Communication", back_populates="reads")

    def __repr__(self) -> str:
        return f"<CommunicationRead(communication={self.communication_id})>"
