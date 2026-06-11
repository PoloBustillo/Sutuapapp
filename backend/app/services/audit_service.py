"""
Servicio de auditoría.
Registra acciones importantes del sistema para trazabilidad.
"""

import uuid
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit import AuditLog


class AuditService:
    """
    Servicio de registro de auditoría.

    Registra cada acción significativa realizada en el sistema,
    proporcionando trazabilidad completa para auditorías internas
    y externas.
    """

    async def log(
        self,
        db: AsyncSession,
        user_id: Optional[uuid.UUID],
        action: str,
        entity_type: str,
        entity_id: Optional[uuid.UUID] = None,
        old_values: Optional[dict] = None,
        new_values: Optional[dict] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
    ) -> AuditLog:
        """
        Registra una acción de auditoría.

        Args:
            db: Sesión de base de datos.
            user_id: ID del usuario que realizó la acción.
            action: Acción realizada (INSERT, UPDATE, DELETE, LOGIN, etc.).
            entity_type: Tipo de entidad afectada.
            entity_id: ID de la entidad afectada.
            old_values: Valores anteriores (para UPDATE/DELETE).
            new_values: Nuevos valores (para INSERT/UPDATE).
            ip_address: Dirección IP del cliente.
            user_agent: User-Agent del cliente.

        Returns:
            Registro de auditoría creado.
        """
        audit_log = AuditLog(
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            old_values=old_values,
            new_values=new_values,
            ip_address=ip_address,
            user_agent=user_agent,
        )
        db.add(audit_log)
        await db.flush()
        return audit_log

    async def get_entity_history(
        self,
        db: AsyncSession,
        entity_type: str,
        entity_id: uuid.UUID,
        limit: int = 50,
    ) -> list[AuditLog]:
        """
        Obtiene el historial de auditoría de una entidad específica.

        Args:
            db: Sesión de base de datos.
            entity_type: Tipo de entidad.
            entity_id: ID de la entidad.
            limit: Límite de registros a retornar.

        Returns:
            Lista de registros de auditoría ordenados por fecha.
        """
        from sqlalchemy import select

        result = await db.execute(
            select(AuditLog)
            .where(
                AuditLog.entity_type == entity_type,
                AuditLog.entity_id == entity_id,
            )
            .order_by(AuditLog.created_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_user_activity(
        self,
        db: AsyncSession,
        user_id: uuid.UUID,
        limit: int = 100,
    ) -> list[AuditLog]:
        """
        Obtiene la actividad reciente de un usuario.

        Args:
            db: Sesión de base de datos.
            user_id: ID del usuario.
            limit: Límite de registros a retornar.

        Returns:
            Lista de registros de auditoría del usuario.
        """
        from sqlalchemy import select

        result = await db.execute(
            select(AuditLog)
            .where(AuditLog.user_id == user_id)
            .order_by(AuditLog.created_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())
