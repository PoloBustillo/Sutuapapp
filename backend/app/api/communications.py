"""
Rutas de comunicaciones sindicales.
Endpoints para noticias, comunicados y eventos.
"""

import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.communication import Communication, CommunicationRead
from app.models.user import User
from app.schemas.communication import (
    CommunicationCreate,
    CommunicationUpdate,
    CommunicationResponse,
    CommunicationListResponse,
)
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/communications", tags=["Comunicaciones"])


@router.post(
    "/",
    response_model=CommunicationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear comunicación",
)
async def create_communication(
    comm_data: CommunicationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """
    Crea una nueva comunicación sindical.

    Requiere rol de administrador.

    - **title**: Título de la comunicación
    - **content**: Contenido (HTML/Markdown)
    - **type**: Tipo (news, bulletin, assembly_call, event, general)
    - **target_audience**: Audiencia (all, active, retired, dependency, delegation)
    - **is_published**: Publicar inmediatamente
    """
    communication = Communication(
        title=comm_data.title,
        content=comm_data.content,
        type=comm_data.type,
        target_audience=comm_data.target_audience,
        author_id=current_user.id,
        is_published=comm_data.is_published,
        published_at=datetime.utcnow() if comm_data.is_published else None,
    )
    db.add(communication)
    await db.flush()

    return communication


@router.get(
    "/",
    response_model=CommunicationListResponse,
    summary="Listar comunicaciones publicadas",
)
async def list_communications(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    type: Optional[str] = Query(None, description="Filtrar por tipo"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna comunicaciones publicadas.

    Los administradores ven todas (incluyendo borradores).
    """
    query = select(Communication)
    count_query = select(func.count(Communication.id))

    # Solo administradores ven borradores
    if current_user.role != "admin":
        query = query.where(Communication.is_published == True)
        count_query = count_query.where(Communication.is_published == True)

    # Filtrar por tipo
    if type:
        query = query.where(Communication.type == type)
        count_query = count_query.where(Communication.type == type)

    # Contar total
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginación
    offset = (page - 1) * page_size
    query = (
        query.offset(offset)
        .limit(page_size)
        .order_by(Communication.created_at.desc())
    )

    result = await db.execute(query)
    communications = result.scalars().all()

    return CommunicationListResponse(
        items=communications,
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size,
    )


@router.get(
    "/{communication_id}",
    response_model=CommunicationResponse,
    summary="Obtener comunicación",
)
async def get_communication(
    communication_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna una comunicación específica.
    """
    result = await db.execute(
        select(Communication).where(Communication.id == communication_id)
    )
    communication = result.scalar_one_or_none()

    if not communication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comunicación no encontrada",
        )

    # Verificar acceso (no publicadas solo para admin)
    if not communication.is_published and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Esta comunicación no está publicada",
        )

    return communication


@router.put(
    "/{communication_id}",
    response_model=CommunicationResponse,
    summary="Actualizar comunicación",
)
async def update_communication(
    communication_id: uuid.UUID,
    comm_data: CommunicationUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """
    Actualiza una comunicación existente.

    Requiere rol de administrador.
    """
    result = await db.execute(
        select(Communication).where(Communication.id == communication_id)
    )
    communication = result.scalar_one_or_none()

    if not communication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comunicación no encontrada",
        )

    # Actualizar campos
    update_data = comm_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(communication, field, value)

    # Si se publica, registrar fecha
    if comm_data.is_published and not communication.published_at:
        communication.published_at = datetime.utcnow()

    communication.updated_at = datetime.utcnow()
    await db.flush()

    return communication


@router.post(
    "/{communication_id}/read",
    status_code=status.HTTP_201_CREATED,
    summary="Marcar comunicación como leída",
)
async def mark_as_read(
    communication_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Marca una comunicación como leída por el afiliado actual.
    """
    # Verificar que la comunicación existe
    result = await db.execute(
        select(Communication).where(Communication.id == communication_id)
    )
    communication = result.scalar_one_or_none()

    if not communication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comunicación no encontrada",
        )

    # Verificar si ya la marcó como leída
    from app.models.affiliate import Affiliate

    affiliate_result = await db.execute(
        select(Affiliate).where(Affiliate.user_id == current_user.id)
    )
    affiliate = affiliate_result.scalar_one_or_none()

    if not affiliate:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se encontró perfil de afiliado",
        )

    existing_read = await db.execute(
        select(CommunicationRead).where(
            CommunicationRead.communication_id == communication_id,
            CommunicationRead.affiliate_id == affiliate.id,
        )
    )
    if existing_read.scalar_one_or_none():
        return {"message": "Comunicación ya marcada como leída"}

    # Registrar lectura
    read_record = CommunicationRead(
        communication_id=communication_id,
        affiliate_id=affiliate.id,
    )
    db.add(read_record)
    await db.flush()

    return {"message": "Comunicación marcada como leída"}
