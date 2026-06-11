"""
Modelo de registros de auditoría.
Registra todas las acciones importantes del sistema para trazabilidad.
"""

import uuid
from datetime import datetime
from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class AuditLog(Base):
    """
    Modelo de registro de auditoría.

    Captura cada acción significativa realizada en el sistema,
    proporcionando trazabilidad completa para auditorías internas
    y externas.

    Attributes:
        id: Identificador único del registro.
        user_id: FK al usuario que realizó la acción.
        action: Acción realizada (INSERT, UPDATE, DELETE, LOGIN, etc.).
        entity_type: Tipo de entidad afectada (receipt, vote, etc.).
        entity_id: ID de la entidad afectada.
        old_values: Valores anteriores (para UPDATE/DELETE).
        new_values: Nuevos valores (para INSERT/UPDATE).
        ip_address: Dirección IP del cliente.
        user_agent: User-Agent del navegador/dispositivo.
        created_at: Fecha y hora de la acción.
    """

    __tablename__ = "audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único del registro de auditoría",
    )
    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
        comment="FK al usuario que realizó la acción",
    )
    action: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        index=True,
        comment="Acción: INSERT, UPDATE, DELETE, LOGIN, etc.",
    )
    entity_type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        index=True,
        comment="Tipo de entidad: receipt, vote, contribution, etc.",
    )
    entity_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        nullable=True,
        index=True,
        comment="ID de la entidad afectada",
    )
    old_values: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
        comment="Valores anteriores (para UPDATE/DELETE)",
    )
    new_values: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
        comment="Nuevos valores (para INSERT/UPDATE)",
    )
    ip_address: Mapped[str | None] = mapped_column(
        String(45),
        nullable=True,
        comment="Dirección IPv4 o IPv6 del cliente",
    )
    user_agent: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
        comment="User-Agent del navegador o dispositivo",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        index=True,
        comment="Fecha y hora de la acción auditada",
    )

    # Relaciones
    user = relationship("User", back_populates="audit_logs")

    def __repr__(self) -> str:
        return (
            f"<AuditLog(id={self.id}, action={self.action}, "
            f"entity={self.entity_type}/{self.entity_id})>"
        )
