"""
Rutas de votaciones y participación digital.
Endpoints para votaciones, emisión de votos y resultados.
"""

import hashlib
import uuid
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.models.voting import Votation, VotationOption, Vote
from app.schemas.voting import (
    VotationCreate,
    VotationResponse,
    VoteRequest,
    VoteResponse,
    VotationResults,
    VotationListResponse,
)
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/votations", tags=["Votaciones"])


@router.post(
    "/",
    response_model=VotationResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear votación",
)
async def create_votation(
    votation_data: VotationCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    """
    Crea una nueva votación sindical.

    Requiere rol de administrador.

    - **title**: Título de la votación
    - **description**: Descripción y contexto
    - **start_date**: Fecha y hora de inicio
    - **end_date**: Fecha y hora de cierre
    - **options**: Lista de opciones (mínimo 2)
    - **total_eligible**: Total de afiliados elegibles
    """
    # Validar fechas
    if votation_data.start_date >= votation_data.end_date:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La fecha de inicio debe ser anterior a la de cierre",
        )

    # Crear votación
    votation = Votation(
        title=votation_data.title,
        description=votation_data.description,
        start_date=votation_data.start_date,
        end_date=votation_data.end_date,
        status="draft",
        total_eligible=votation_data.total_eligible,
    )
    db.add(votation)
    await db.flush()

    # Crear opciones
    for idx, option_data in enumerate(votation_data.options):
        option = VotationOption(
            votation_id=votation.id,
            option_text=option_data.option_text,
            display_order=option_data.display_order or idx,
        )
        db.add(option)

    await db.flush()

    return votation


@router.get(
    "/",
    response_model=VotationListResponse,
    summary="Listar votaciones",
)
async def list_votations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna votaciones disponibles.

    Los administradores ven todas.
    Los afiliados solo ven activas y cerradas.
    """
    query = select(Votation)
    count_query = select(func.count(Votation.id))

    # Filtrar por estado
    if status_filter:
        query = query.where(Votation.status == status_filter)
        count_query = count_query.where(Votation.status == status_filter)
    elif current_user.role != "admin":
        # Afiliados solo ven activas y cerradas
        query = query.where(Votation.status.in_(["active", "closed"]))
        count_query = count_query.where(Votation.status.in_(["active", "closed"]))

    # Contar total
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginación
    offset = (page - 1) * page_size
    query = (
        query.offset(offset)
        .limit(page_size)
        .order_by(Votation.created_at.desc())
    )

    result = await db.execute(query)
    votations = result.scalars().all()

    return VotationListResponse(
        items=votations,
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size,
    )


@router.get(
    "/{votation_id}",
    response_model=VotationResponse,
    summary="Obtener votación",
)
async def get_votation(
    votation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna una votación específica con sus opciones.
    """
    result = await db.execute(
        select(Votation).where(Votation.id == votation_id)
    )
    votation = result.scalar_one_or_none()

    if not votation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Votación no encontrada",
        )

    return votation


@router.post(
    "/{votation_id}/vote",
    response_model=VoteResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Emitir voto",
)
async def cast_vote(
    votation_id: uuid.UUID,
    vote_data: VoteRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Emite un voto en una votación activa.

    El voto es anónimo e irrepetible.

    - **option_id**: ID de la opción elegida
    - **confirmation_token**: PIN de confirmación
    """
    # Solo los afiliados pueden votar
    if current_user.role != "affiliate":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los afiliados pueden votar",
        )

    # Verificar que la votación existe y está activa
    result = await db.execute(
        select(Votation).where(Votation.id == votation_id)
    )
    votation = result.scalar_one_or_none()

    if not votation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Votación no encontrada",
        )

    if votation.status != "active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La votación no está activa",
        )

    # Verificar que no haya votado ya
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

    existing_vote = await db.execute(
        select(Vote).where(
            Vote.votation_id == votation_id,
            Vote.anonymous_hash.like(f"%{affiliate.id}%"),
        )
    )
    if existing_vote.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya ha emitido su voto en esta votación",
        )

    # Verificar que la opción existe
    option_result = await db.execute(
        select(VotationOption).where(
            VotationOption.id == vote_data.option_id,
            VotationOption.votation_id == votation_id,
        )
    )
    option = option_result.scalar_one_or_none()

    if not option:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Opción no válida para esta votación",
        )

    # Generar hash anónimo
    anonymous_seed = f"{votation_id}:{affiliate.id}:{datetime.utcnow().isoformat()}"
    anonymous_hash = hashlib.sha256(anonymous_seed.encode()).hexdigest()

    # Registrar voto
    vote = Vote(
        votation_id=votation_id,
        option_id=vote_data.option_id,
        anonymous_hash=anonymous_hash,
    )
    db.add(vote)

    # Actualizar contadores
    option.vote_count += 1
    votation.total_votes += 1

    await db.flush()

    return VoteResponse(
        vote_id=vote.id,
        anonymous_hash=anonymous_hash,
        voted_at=vote.voted_at,
        message="Voto registrado exitosamente",
    )


@router.get(
    "/{votation_id}/results",
    response_model=VotationResults,
    summary="Ver resultados de votación",
)
async def get_votation_results(
    votation_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna los resultados de una votación.

    Solo disponible después del cierre de la votación.
    """
    result = await db.execute(
        select(Votation).where(Votation.id == votation_id)
    )
    votation = result.scalar_one_or_none()

    if not votation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Votación no encontrada",
        )

    # Verificar que la votación esté cerrada
    if votation.status != "closed" and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Los resultados solo están disponibles después del cierre",
        )

    # Obtener resultados por opción
    options_result = await db.execute(
        select(VotationOption)
        .where(VotationOption.votation_id == votation_id)
        .order_by(VotationOption.display_order)
    )
    options = options_result.scalars().all()

    results = []
    for option in options:
        results.append({
            "option_id": option.id,
            "option_text": option.option_text,
            "vote_count": option.vote_count,
            "percentage": (
                (option.vote_count / votation.total_votes * 100)
                if votation.total_votes > 0
                else 0
            ),
        })

    # Calcular participación
    participation_rate = (
        (votation.total_votes / votation.total_eligible * 100)
        if votation.total_eligible > 0
        else 0
    )

    return VotationResults(
        votation_id=votation.id,
        title=votation.title,
        status=votation.status,
        total_votes=votation.total_votes,
        total_eligible=votation.total_eligible,
        participation_rate=round(participation_rate, 2),
        results=results,
    )
