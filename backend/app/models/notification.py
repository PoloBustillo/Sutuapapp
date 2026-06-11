"""
Modelo de notificaciones push.
Registra notificaciones enviadas a los usuarios.
"""

import uuid
from datetime import datetime
from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Notification(Base):
    """
    Modelo de notificación.

    Almacena notificaciones enviadas a los usuarios,
    tanto push como in-app.

    Attributes:
        id: Identificador único de la notificación.
        user_id: FK al usuario destinatario.
        title: Título de la notificación.
        body: Cuerpo del mensaje.
        type: Tipo: push, info, alert, reminder.
        data: Datos adicionales (deep links, IDs, etc.).
        is_read: Indica si la notificación ha sido leída.
        sent_at: Fecha y hora de envío.
        read_at: Fecha y hora de lectura.
    """

    __tablename__ = "notifications"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Título de la notificación",
    )
    body: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        comment="Cuerpo del mensaje de notificación",
    )
    type: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="Tipo: push, info, alert, reminder",
    )
    data: Mapped[dict | None] = mapped_column(
        JSONB,
        nullable=True,
        comment="Datos adicionales para deep links o información extra",
    )
    is_read: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        comment="Indica si la notificación ha sido leída",
    )
    sent_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        comment="Fecha y hora de envío de la notificación",
    )
    read_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Fecha y hora en que el usuario leyó la notificación",
    )

    # Relaciones
    user = relationship("User", back_populates="notifications")

    def __repr__(self) -> str:
        return f"<Notification(id={self.id}, title={self.title[:30]})>"
