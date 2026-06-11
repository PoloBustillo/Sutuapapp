"""
Schemas Pydantic para el módulo de afiliación.
Incluye schemas de creación, actualización, respuesta y workflow.
"""

import uuid
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, EmailStr, ConfigDict


# ============ SCHEMAS DE DATOS PERSONALES ============

class DomicilioSchema(BaseModel):
    """Schema para dirección del domicilio."""
    calle: str = Field(..., max_length=200, description="Calle")
    numero: str = Field(..., max_length=20, description="Número exterior")
    colonia: str = Field(..., max_length=200, description="Colonia")
    codigo_postal: str = Field(..., min_length=5, max_length=5, description="Código postal")
    municipio: str = Field(..., max_length=200, description="Municipio")
    estado: str = Field(..., max_length=200, description="Estado")


class DatosPersonalesSchema(BaseModel):
    """Schema para datos personales del solicitante."""
    email: EmailStr
    nombre: str = Field(..., min_length=1, max_length=100, description="Nombre(s)")
    apellido_paterno: str = Field(..., min_length=1, max_length=100, description="Apellido paterno")
    apellido_materno: Optional[str] = Field(None, max_length=100, description="Apellido materno")
    fecha_nacimiento: Optional[date] = Field(None, description="Fecha de nacimiento")
    sexo: Optional[str] = Field(None, pattern=r"^(M|F|Otro)$", description="Sexo")
    lugar_nacimiento: Optional[str] = Field(None, max_length=200, description="Lugar de nacimiento")
    curp: Optional[str] = Field(None, min_length=18, max_length=18, description="CURP")
    rfc: Optional[str] = Field(None, min_length=10, max_length=13, description="RFC")
    domicilio: Optional[DomicilioSchema] = Field(None, description="Domicilio completo")
    telefono: Optional[str] = Field(None, max_length=20, description="Teléfono principal")
    telefono_alt: Optional[str] = Field(None, max_length=20, description="Teléfono alternativo")
    facebook: Optional[str] = Field(None, max_length=200, description="Perfil de Facebook")


# ============ SCHEMAS DE DATOS LABORALES ============

class DatosLaboralesSchema(BaseModel):
    """Schema para datos laborales del solicitante."""
    numero_empleado: str = Field(..., min_length=1, max_length=50, description="Número de empleado")
    categoria: Optional[str] = Field(None, max_length=100, description="Categoría")
    fecha_ingreso_buap: Optional[date] = Field(None, description="Fecha de ingreso a la BUAP")
    definitividad: bool = Field(False, description="Si tiene plaza definitiva")
    jubilacion: bool = Field(False, description="Si está jubilado")
    tipo_contratacion: Optional[str] = Field(None, max_length=100, description="Tipo de contratación")
    actividad_desempenada: Optional[str] = Field(None, max_length=200, description="Actividad desempeñada")
    unidad_academica: Optional[str] = Field(None, max_length=200, description="Unidad académica o administrativa")
    complejo_regional: Optional[str] = Field(None, max_length=200, description="Complejo regional")
    adscripcion: Optional[str] = Field(None, max_length=200, description="Adscripción")
    turno: Optional[str] = Field(None, max_length=100, description="Turno")


# ============ SCHEMAS DE DECLARACIÓN ============

class DeclaracionSchema(BaseModel):
    """Schema para declaración sindical del solicitante."""
    libre_voluntaria: bool = Field(True, description="Solicita afiliación libre y voluntaria")
    no_otro_sindicato: bool = Field(..., description="No pertenece a otro sindicato de la BUAP")
    acepta_estatutos: bool = Field(..., description="Acepta los estatutos del SUNTUAP")
    autoriza_cuotas: bool = Field(..., description="Autoriza aportaciones sindicales")


# ============ SCHEMAS DE CREACIÓN ============

class AffiliateCreateSchema(BaseModel):
    """Schema completo para crear una solicitud de afiliación."""
    datos_personales: DatosPersonalesSchema
    datos_laborales: DatosLaboralesSchema
    clasificacion: str = Field("activo", pattern=r"^(activo|jubilado|pasivo)$", description="Clasificación del afiliado")
    declaracion: DeclaracionSchema


# ============ SCHEMAS DE RESPUESTA ============

class AffiliateResponseSchema(BaseModel):
    """Schema de respuesta con datos completos del afiliado."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    employee_number: str
    first_name: str
    last_name_paterno: str
    last_name_materno: Optional[str] = None
    dependency: str
    delegation: Optional[str] = None
    position: Optional[str] = None
    admission_date: Optional[date] = None
    status: str
    clasificacion: str
    estado_solicitud: str
    fecha_solicitud: Optional[datetime] = None
    fecha_revision: Optional[datetime] = None
    observaciones: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class AffiliateListResponseSchema(BaseModel):
    """Schema de respuesta para lista de afiliados."""
    items: list[AffiliateResponseSchema]
    total: int
    page: int
    limit: int
    pages: int


# ============ SCHEMAS DE ACTUALIZACIÓN DE ESTADO ============

class AffiliateStatusUpdateSchema(BaseModel):
    """Schema para actualizar estado de solicitud de afiliación."""
    new_status: str = Field(..., pattern=r"^(pendiente|en_revision|observaciones|validado|aprobado|rechazado)$")
    reason: Optional[str] = Field(None, max_length=500, description="Motivo del cambio")
    observaciones: Optional[str] = Field(None, max_length=1000, description="Observaciones para el afiliado")


# ============ SCHEMAS DE DOCUMENTOS ============

class AffiliateDocumentResponseSchema(BaseModel):
    """Schema de respuesta para documentos del afiliado."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    document_type: str
    filename: str
    url_original: str
    url_processed: Optional[str] = None
    uploaded_at: datetime


# ============ SCHEMAS DE HISTORIAL ============

class AffiliateStatusHistorySchema(BaseModel):
    """Schema de respuesta para historial de estados."""
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    previous_status: str
    new_status: str
    changed_by: uuid.UUID
    changed_at: datetime
    reason: Optional[str] = None


# ============ SCHEMAS DE CONSULTA ============

class AffiliateQuerySchema(BaseModel):
    """Schema para parámetros de consulta de afiliados."""
    page: int = Field(1, ge=1, description="Número de página")
    limit: int = Field(20, ge=1, le=100, description="Elementos por página")
    status: Optional[str] = Field(None, description="Filtrar por estado de solicitud")
    clasificacion: Optional[str] = Field(None, description="Filtrar por clasificación")
    search: Optional[str] = Field(None, description="Buscar por nombre o número de empleado")
