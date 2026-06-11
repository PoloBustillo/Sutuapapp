"""
Schemas para autenticación y gestión de usuarios.
"""

import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    """
    Schema para creación de usuario.

    Attributes:
        email: Correo electrónico único.
        password: Contraseña (mínimo 8 caracteres).
        first_name: Nombre(s) del usuario.
        last_name_paterno: Apellido paterno.
        last_name_materno: Apellido materno (opcional).
    """

    email: EmailStr = Field(..., description="Correo electrónico único")
    password: str = Field(..., min_length=8, description="Contraseña (mínimo 8 caracteres)")
    first_name: str = Field(..., min_length=1, max_length=100, description="Nombre(s)")
    last_name_paterno: str = Field(..., min_length=1, max_length=100, description="Apellido paterno")
    last_name_materno: Optional[str] = Field(None, max_length=100, description="Apellido materno")


class UserLogin(BaseModel):
    """
    Schema para inicio de sesión.

    Attributes:
        email: Correo electrónico registrado.
        password: Contraseña del usuario.
    """

    email: EmailStr = Field(..., description="Correo electrónico registrado")
    password: str = Field(..., description="Contraseña del usuario")


class UserResponse(BaseModel):
    """
    Schema de respuesta con información del usuario.
    Excluye información sensible como contraseñas.
    """

    id: uuid.UUID
    email: str
    role: str
    is_active: bool
    nombre: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """
    Schema de respuesta con tokens de autenticación.

    Attributes:
        access_token: Token de acceso (corta duración).
        refresh_token: Token de refresco (larga duración).
        token_type: Tipo de token (bearer).
        expires_in: Tiempo de expiración en segundos.
    """

    access_token: str = Field(..., description="Token de acceso JWT")
    refresh_token: str = Field(..., description="Token de refresco JWT")
    token_type: str = Field(default="bearer", description="Tipo de token")
    expires_in: int = Field(..., description="Tiempo de expiración en segundos")


class TokenRefresh(BaseModel):
    """
    Schema para solicitud de refresh token.

    Attributes:
        refresh_token: Token de refresco válido.
    """

    refresh_token: str = Field(..., description="Token de refresco JWT")
