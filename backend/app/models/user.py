"""
Modelo de usuario del sistema.
Almacena credenciales, roles y estado de cuenta.
"""

import uuid
from datetime import datetime
from sqlalchemy import Boolean, DateTime, String, Enum as SQLEnum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class User(Base):
    """
    Modelo de usuario del sistema SUNTUAP.

    Attributes:
        id: Identificador único UUID.
        email: Correo electrónico único para autenticación.
        password_hash: Hash de la contraseña (nunca texto plano).
        role: Rol del usuario en el sistema.
        is_active: Indica si la cuenta está activa.
        created_at: Fecha de creación del registro.
        updated_at: Fecha de última actualización.
        last_login: Fecha del último inicio de sesión.
    """

    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único del usuario",
    )
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
        index=True,
        comment="Correo electrónico para autenticación",
    )
    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        comment="Hash bcrypt de la contraseña",
    )
    role: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="affiliate",
        comment="Rol: affiliate, operator, dep_admin, admin, auditor",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        comment="Estado de la cuenta (activa/inactiva)",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        comment="Fecha y hora de creación del registro",
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        comment="Fecha y hora de última actualización",
    )
    last_login: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Fecha y hora del último inicio de sesión",
    )

    # Relaciones
    affiliate = relationship("Affiliate", back_populates="user", uselist=False, foreign_keys="Affiliate.user_id")
    communications = relationship("Communication", back_populates="author")
    audit_logs = relationship("AuditLog", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    batch_jobs = relationship("BatchJob", back_populates="creator")

    def __repr__(self) -> str:
        return f"<User(id={self.id}, email={self.email}, role={self.role})>"
