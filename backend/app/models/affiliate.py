"""
Modelo de afiliado del sindicato.
Contiene información personal, laboral y de solicitud del trabajador.
Ampliado con campos del plan maestro SUNTUAP.
"""

import uuid
from datetime import date, datetime
from sqlalchemy import Date, DateTime, ForeignKey, String, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class Affiliate(Base):
    """
    Modelo de afiliado sindical SUNTUAP.

    Cada afiliado está vinculado a un usuario del sistema
    y contiene información personal, laboral y de solicitud.

    Attributes:
        id: Identificador único UUID del afiliado.
        user_id: FK al usuario del sistema.
        employee_number: Número de empleado único.
        first_name: Nombre(s) del afiliado.
        last_name_paterno: Apellido paterno.
        last_name_materno: Apellido materno.
        dependency: Dependencia o departamento.
        delegation: Delegación sindical.
        position: Cargo o puesto.
        admission_date: Fecha de ingreso a la BUAP.
        termination_date: Fecha de baja (si aplica).
        status: Estado del afiliado (active, inactive, retired, terminated).

        -- Datos personales ampliados --
        fecha_nacimiento: Fecha de nacimiento.
        sexo: Sexo (M, F, Otro).
        lugar_nacimiento: Lugar de nacimiento.
        curp: CURP.
        rfc: RFC.
        domicilio_calle: Calle del domicilio.
        domicilio_numero: Número exterior.
        domicilio_colonia: Colonia.
        codigo_postal: Código postal.
        municipio: Municipio.
        estado: Estado.
        telefono: Teléfono principal.
        telefono_alt: Teléfono alternativo.
        facebook: Perfil de Facebook.

        -- Datos laborales ampliados --
        categoria: Categoría del trabajador.
        fecha_ingreso_buap: Fecha de ingreso a la BUAP.
        definitividad: Si tiene plaza definitiva.
        jubilacion: Si está jubilado.
        tipo_contratacion: Tipo de contratación.
        actividad_desempenada: Actividad que desempeña.
        unidad_academica: Unidad académica o administrativa.
        complejo_regional: Complejo regional.
        adscripcion: Adscripción.
        turno: Turno.

        -- Clasificación --
        clasificacion: Tipo de afiliado (activo, jubilado, pasivo).

        -- Solicitud de afiliación --
        estado_solicitud: Estado de la solicitud (pendiente, en_revision, observaciones, validado, aprobado, rechazado).
        fecha_solicitud: Fecha de envío de solicitud.
        fecha_revision: Fecha de última revisión.
        revisado_por: ID del usuario que revisó.
        observaciones: Observaciones de la revisión.
    """

    __tablename__ = "affiliates"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        comment="Identificador único del afiliado",
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
        comment="FK al usuario del sistema",
    )

    # --- Datos básicos ---
    employee_number: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False, index=True,
        comment="Número de empleado único",
    )
    first_name: Mapped[str] = mapped_column(
        String(100), nullable=False, comment="Nombre(s) del afiliado",
    )
    last_name_paterno: Mapped[str] = mapped_column(
        String(100), nullable=False, comment="Apellido paterno",
    )
    last_name_materno: Mapped[str | None] = mapped_column(
        String(100), nullable=True, comment="Apellido materno",
    )
    dependency: Mapped[str] = mapped_column(
        String(200), nullable=False, index=True,
        comment="Dependencia o departamento de la BUAP",
    )
    delegation: Mapped[str | None] = mapped_column(
        String(200), nullable=True, index=True,
        comment="Delegación sindical",
    )
    position: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Cargo o puesto del trabajador",
    )
    admission_date: Mapped[date | None] = mapped_column(
        Date, nullable=True, comment="Fecha de ingreso a la BUAP",
    )
    termination_date: Mapped[date | None] = mapped_column(
        Date, nullable=True, comment="Fecha de baja del sindicato",
    )
    status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="active", index=True,
        comment="Estado: active, inactive, retired, terminated",
    )

    # --- Datos personales ampliados ---
    fecha_nacimiento: Mapped[date | None] = mapped_column(
        Date, nullable=True, comment="Fecha de nacimiento",
    )
    sexo: Mapped[str | None] = mapped_column(
        String(10), nullable=True, comment="Sexo: M, F, Otro",
    )
    lugar_nacimiento: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Lugar de nacimiento",
    )
    curp: Mapped[str | None] = mapped_column(
        String(18), nullable=True, unique=True, index=True,
        comment="CURP del afiliado",
    )
    rfc: Mapped[str | None] = mapped_column(
        String(13), nullable=True, unique=True, index=True,
        comment="RFC del afiliado",
    )
    domicilio_calle: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Calle del domicilio",
    )
    domicilio_numero: Mapped[str | None] = mapped_column(
        String(20), nullable=True, comment="Número exterior",
    )
    domicilio_colonia: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Colonia",
    )
    codigo_postal: Mapped[str | None] = mapped_column(
        String(5), nullable=True, index=True, comment="Código postal",
    )
    municipio: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Municipio",
    )
    estado: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Estado",
    )
    telefono: Mapped[str | None] = mapped_column(
        String(20), nullable=True, comment="Teléfono principal",
    )
    telefono_alt: Mapped[str | None] = mapped_column(
        String(20), nullable=True, comment="Teléfono alternativo",
    )
    facebook: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Perfil de Facebook",
    )

    # --- Datos laborales ampliados ---
    categoria: Mapped[str | None] = mapped_column(
        String(100), nullable=True, comment="Categoría del trabajador",
    )
    fecha_ingreso_buap: Mapped[date | None] = mapped_column(
        Date, nullable=True, comment="Fecha de ingreso a la BUAP",
    )
    definitividad: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="Si tiene plaza definitiva",
    )
    jubilacion: Mapped[bool] = mapped_column(
        Boolean, default=False, comment="Si está jubilado",
    )
    tipo_contratacion: Mapped[str | None] = mapped_column(
        String(100), nullable=True, comment="Tipo de contratación",
    )
    actividad_desempenada: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Actividad que desempeña",
    )
    unidad_academica: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Unidad académica o administrativa",
    )
    complejo_regional: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Complejo regional",
    )
    adscripcion: Mapped[str | None] = mapped_column(
        String(200), nullable=True, comment="Adscripción",
    )
    turno: Mapped[str | None] = mapped_column(
        String(100), nullable=True, comment="Turno",
    )

    # --- Clasificación ---
    clasificacion: Mapped[str] = mapped_column(
        String(20), nullable=False, default="activo", index=True,
        comment="Clasificación: activo, jubilado, pasivo",
    )

    # --- Solicitud de afiliación ---
    estado_solicitud: Mapped[str] = mapped_column(
        String(20), nullable=False, default="pendiente", index=True,
        comment="Estado: pendiente, en_revision, observaciones, validado, aprobado, rechazado",
    )
    fecha_solicitud: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True, comment="Fecha de envío de solicitud",
    )
    fecha_revision: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True, comment="Fecha de última revisión",
    )
    revisado_por: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=True,
        comment="ID del usuario que revisó",
    )
    observaciones: Mapped[str | None] = mapped_column(
        Text, nullable=True, comment="Observaciones de la revisión",
    )

    # --- Timestamps ---
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=datetime.utcnow,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    # --- Relaciones ---
    user = relationship("User", back_populates="affiliate", foreign_keys=[user_id])
    receipts = relationship("Receipt", back_populates="affiliate")
    contributions = relationship("Contribution", back_populates="affiliate")
    documents = relationship("AffiliateDocument", back_populates="affiliate")
    status_history = relationship("AffiliateStatusHistory", back_populates="affiliate")

    def __repr__(self) -> str:
        return (
            f"<Affiliate(id={self.id}, employee={self.employee_number}, "
            f"name={self.first_name} {self.last_name_paterno}, "
            f"status={self.estado_solicitud})>"
        )


class AffiliateDocument(Base):
    """
    Documentos subidos por un afiliado como parte de su solicitud.

    Attributes:
        id: Identificador único.
        affiliate_id: FK al afiliado.
        document_type: Tipo de documento (ine, curp, nomina, fotografia, carta_renuncia).
        filename: Nombre original del archivo.
        url_original: URL en MinIO de la imagen original.
        url_processed: URL de la imagen procesada (si aplica).
        hash_sha256: Hash SHA-256 del archivo para integridad.
        uploaded_at: Fecha y hora de carga.
    """

    __tablename__ = "affiliate_documents"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4,
    )
    affiliate_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("affiliates.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    document_type: Mapped[str] = mapped_column(
        String(50), nullable=False,
        comment="Tipo: ine, curp, nomina, fotografia, carta_renuncia",
    )
    filename: Mapped[str] = mapped_column(
        String(255), nullable=False, comment="Nombre original del archivo",
    )
    url_original: Mapped[str] = mapped_column(
        String(500), nullable=False, comment="URL en MinIO",
    )
    url_processed: Mapped[str | None] = mapped_column(
        String(500), nullable=True, comment="URL imagen procesada",
    )
    hash_sha256: Mapped[str | None] = mapped_column(
        String(64), nullable=True, comment="Hash SHA-256 del archivo",
    )
    uploaded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=datetime.utcnow,
    )

    affiliate = relationship("Affiliate", back_populates="documents")

    def __repr__(self) -> str:
        return f"<AffiliateDocument(id={self.id}, type={self.document_type})>"


class AffiliateStatusHistory(Base):
    """
    Historial de cambios de estado de solicitud de afiliación.

    Attributes:
        id: Identificador único.
        affiliate_id: FK al afiliado.
        previous_status: Estado anterior.
        new_status: Estado nuevo.
        changed_by: ID del usuario que hizo el cambio.
        changed_at: Fecha y hora del cambio.
        reason: Motivo del cambio.
    """

    __tablename__ = "affiliate_status_history"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4,
    )
    affiliate_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("affiliates.id", ondelete="CASCADE"),
        nullable=False, index=True,
    )
    previous_status: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="Estado anterior",
    )
    new_status: Mapped[str] = mapped_column(
        String(20), nullable=False, comment="Estado nuevo",
    )
    changed_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id"), nullable=False,
    )
    changed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=datetime.utcnow,
    )
    reason: Mapped[str | None] = mapped_column(
        Text, nullable=True, comment="Motivo del cambio",
    )

    affiliate = relationship("Affiliate", back_populates="status_history")

    def __repr__(self) -> str:
        return f"<AffiliateStatusHistory(from={self.previous_status}, to={self.new_status})>"
