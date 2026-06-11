"""
Rutas de autenticación.
Endpoints para registro, login y gestión de tokens.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.auth import (
    UserCreate,
    UserLogin,
    UserResponse,
    TokenResponse,
    TokenRefresh,
)
from app.services.auth_service import AuthService
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Autenticación"])

auth_service = AuthService()


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nuevo usuario",
)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    """
    Registra un nuevo usuario en el sistema.

    - **email**: Correo electrónico único
    - **password**: Contraseña (mínimo 8 caracteres)
    - **first_name**: Nombre(s)
    - **last_name_paterno**: Apellido paterno
    - **last_name_materno**: Apellido materno (opcional)
    """
    try:
        user = await auth_service.register(db, user_data)
        return user
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Iniciar sesión",
)
async def login(credentials: UserLogin, db: AsyncSession = Depends(get_db)):
    """
    Autentica un usuario y retorna tokens de acceso.

    - **email**: Correo electrónico registrado
    - **password**: Contraseña del usuario
    """
    try:
        tokens = await auth_service.login(db, credentials)
        return tokens
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refrescar token de acceso",
)
async def refresh_token(body: TokenRefresh, db: AsyncSession = Depends(get_db)):
    """
    Refresca el access token usando un refresh token válido.

    - **refresh_token**: Token de refresco JWT
    """
    try:
        tokens = await auth_service.refresh_token(db, body.refresh_token)
        return tokens
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
        )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Obtener perfil del usuario actual",
)
async def get_me(current_user: User = Depends(get_current_user)):
    """
    Retorna la información del usuario autenticado actualmente.
    """
    from sqlalchemy import select
    from app.models.affiliate import Affiliate
    
    # Obtener nombre del afiliado si existe
    nombre = None
    try:
        result = await current_user.__class__.metadata.bind  # type: ignore
    except:
        pass
    
    # Buscar afiliado asociado
    from app.database import async_session_factory
    async with async_session_factory() as db:
        aff_result = await db.execute(
            select(Affiliate).where(Affiliate.user_id == current_user.id)
        )
        affiliate = aff_result.scalar_one_or_none()
        if affiliate:
            nombre = f"{affiliate.first_name} {affiliate.last_name_paterno}"
    
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        role=current_user.role,
        is_active=current_user.is_active,
        nombre=nombre,
        created_at=current_user.created_at,
        last_login=current_user.last_login,
    )
