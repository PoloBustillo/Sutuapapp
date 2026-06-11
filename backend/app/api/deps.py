"""
Dependencies inyectadas para los endpoints de FastAPI.
Maneja autenticación JWT y sesiones de base de datos.
"""

import uuid
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models.user import User
from app.services.auth_service import AuthService

# Esquema de seguridad Bearer Token
security = HTTPBearer()

# Servicio de autenticación
auth_service = AuthService()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """
    Dependency que obtiene el usuario actual a partir del token JWT.

    Valida el token, decodifica el payload y retorna el usuario
    correspondiente.

    Args:
        credentials: Credenciales Bearer del header Authorization.
        db: Sesión de base de datos.

    Returns:
        Usuario autenticado.

    Raises:
        HTTPException 401: Token inválido o expirado.
        HTTPException 403: Usuario inactivo.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudieron validar las credenciales",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = auth_service.decode_token(credentials.credentials)
        if payload is None:
            raise credentials_exception

        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception

        # Verificar tipo de token
        if payload.get("type") != "access":
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    # Buscar usuario
    from sqlalchemy import select

    result = await db.execute(select(User).where(User.id == uuid.UUID(user_id)))
    user = result.scalar_one_or_none()

    if user is None:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cuenta desactivada",
        )

    return user


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(
        HTTPBearer(auto_error=False)
    ),
    db: AsyncSession = Depends(get_db),
) -> Optional[User]:
    """
    Dependency que opcionalmente obtiene el usuario actual.
    No lanza excepción si no hay token.

    Args:
        credentials: Credenciales Bearer (opcionales).
        db: Sesión de base de datos.

    Returns:
        Usuario autenticado o None.
    """
    if credentials is None:
        return None

    try:
        return await get_current_user(credentials, db)
    except HTTPException:
        return None


def require_role(*roles: str):
    """
    Factory de dependencies que requieren roles específicos.

    Args:
        *roles: Roles permitidos (ej: "admin", "operator").

    Returns:
        Dependency que valida el rol del usuario.
    """

    async def role_checker(
        current_user: User = Depends(get_current_user),
    ) -> User:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Se requiere uno de estos roles: {', '.join(roles)}",
            )
        return current_user

    return role_checker
