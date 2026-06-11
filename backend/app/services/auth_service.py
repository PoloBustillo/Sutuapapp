"""
Servicio de autenticación.
Maneja registro, login, JWT y gestión de sesiones.
"""

import uuid
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.user import User
from app.schemas.auth import UserCreate, UserLogin, TokenResponse


class AuthService:
    """
    Servicio de autenticación y autorización.

    Proporciona métodos para:
    - Registro de usuarios
    - Inicio de sesión
    - Generación y validación de tokens JWT
    - Gestión de contraseñas seguras

    Attributes:
        pwd_context: Contexto de hashing de contraseñas (bcrypt).
    """

    def __init__(self):
        """Inicializa el servicio con el contexto de hashing bcrypt."""
        self.pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

    def hash_password(self, password: str) -> str:
        """
        Genera un hash seguro de la contraseña usando bcrypt.

        Args:
            password: Contraseña en texto plano.

        Returns:
            Hash de la contraseña.
        """
        return self.pwd_context.hash(password)

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """
        Verifica si una contraseña coincide con su hash.

        Args:
            plain_password: Contraseña en texto plano.
            hashed_password: Hash almacenado en la base de datos.

        Returns:
            True si la contraseña coincide, False otherwise.
        """
        return self.pwd_context.verify(plain_password, hashed_password)

    def create_access_token(self, user_id: uuid.UUID, role: str) -> str:
        """
        Genera un token JWT de acceso (corta duración).

        Args:
            user_id: ID del usuario.
            role: Rol del usuario.

        Returns:
            Token JWT firmado.
        """
        expire = datetime.utcnow() + timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )
        payload = {
            "sub": str(user_id),
            "role": role,
            "exp": expire,
            "type": "access",
        }
        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    def create_refresh_token(self, user_id: uuid.UUID) -> str:
        """
        Genera un token JWT de refresco (larga duración).

        Args:
            user_id: ID del usuario.

        Returns:
            Token JWT de refresco firmado.
        """
        expire = datetime.utcnow() + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
        payload = {
            "sub": str(user_id),
            "exp": expire,
            "type": "refresh",
        }
        return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

    def decode_token(self, token: str) -> Optional[dict]:
        """
        Decodifica y valida un token JWT.

        Args:
            token: Token JWT a decodificar.

        Returns:
            Payload del token si es válido, None otherwise.
        """
        try:
            payload = jwt.decode(
                token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
            )
            return payload
        except JWTError:
            return None

    async def register(
        self, db: AsyncSession, user_data: UserCreate
    ) -> User:
        """
        Registra un nuevo usuario en el sistema.

        Args:
            db: Sesión de base de datos.
            user_data: Datos del usuario a crear.

        Returns:
            Usuario creado.

        Raises:
            ValueError: Si el email ya está registrado.
        """
        # Verificar que el email no exista
        existing = await db.execute(
            select(User).where(User.email == user_data.email)
        )
        if existing.scalar_one_or_none():
            raise ValueError(f"El email {user_data.email} ya está registrado")

        # Crear usuario
        user = User(
            email=user_data.email,
            password_hash=self.hash_password(user_data.password),
            role="affiliate",
            is_active=True,
        )
        db.add(user)
        await db.flush()
        return user

    async def login(
        self, db: AsyncSession, credentials: UserLogin
    ) -> TokenResponse:
        """
        Autentica un usuario y retorna tokens de acceso.

        Args:
            db: Sesión de base de datos.
            credentials: Credenciales de inicio de sesión.

        Returns:
            TokenResponse con access_token y refresh_token.

        Raises:
            ValueError: Si las credenciales son incorrectas.
        """
        # Buscar usuario por email
        result = await db.execute(
            select(User).where(User.email == credentials.email)
        )
        user = result.scalar_one_or_none()

        if not user or not self.verify_password(
            credentials.password, user.password_hash
        ):
            raise ValueError("Credenciales incorrectas")

        if not user.is_active:
            raise ValueError("Cuenta desactivada")

        # Actualizar último login
        user.last_login = datetime.utcnow()

        # Generar tokens
        access_token = self.create_access_token(user.id, user.role)
        refresh_token = self.create_refresh_token(user.id)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )

    async def refresh_token(
        self, db: AsyncSession, refresh_token: str
    ) -> TokenResponse:
        """
        Refresca el access token usando un refresh token válido.

        Args:
            db: Sesión de base de datos.
            refresh_token: Token de refresco.

        Returns:
            Nuevo TokenResponse.

        Raises:
            ValueError: Si el refresh token es inválido o expirado.
        """
        payload = self.decode_token(refresh_token)

        if not payload or payload.get("type") != "refresh":
            raise ValueError("Token de refresco inválido")

        user_id = uuid.UUID(payload["sub"])

        # Verificar que el usuario exista y esté activo
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()

        if not user or not user.is_active:
            raise ValueError("Usuario no encontrado o inactivo")

        # Generar nuevos tokens
        access_token = self.create_access_token(user.id, user.role)
        new_refresh_token = self.create_refresh_token(user.id)

        return TokenResponse(
            access_token=access_token,
            refresh_token=new_refresh_token,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )
