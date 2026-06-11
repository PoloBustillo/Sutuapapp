"""
Rutas de gestión de afiliados/miembros.
Endpoints para consulta de historial y perfil de afiliados.
"""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.affiliate import Affiliate
from app.models.contribution import Contribution
from app.models.user import User
from app.schemas.contribution import (
    ContributionResponse,
    ContributionSummary,
    ContributionListResponse,
)
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/members", tags=["Afiliados"])


@router.get(
    "/me",
    summary="Obtener perfil del afiliado actual",
)
async def get_my_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Retorna el perfil completo del afiliado autenticado.
    """
    result = await db.execute(
        select(Affiliate).where(Affiliate.user_id == current_user.id)
    )
    affiliate = result.scalar_one_or_none()

    if not affiliate:
        if current_user.role == "admin":
            return {
                "id": None,
                "employee_number": None,
                "first_name": current_user.email.split("@")[0],
                "last_name_paterno": "",
                "last_name_materno": None,
                "full_name": current_user.email.split("@")[0],
                "dependency": None,
                "delegation": None,
                "position": current_user.role,
                "admission_date": None,
                "status": "active",
            }
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Perfil de afiliado no encontrado",
        )

    return {
        "id": affiliate.id,
        "employee_number": affiliate.employee_number,
        "first_name": affiliate.first_name,
        "last_name_paterno": affiliate.last_name_paterno,
        "last_name_materno": affiliate.last_name_materno,
        "full_name": f"{affiliate.first_name} {affiliate.last_name_paterno} {affiliate.last_name_materno or ''}",
        "dependency": affiliate.dependency,
        "delegation": affiliate.delegation,
        "position": affiliate.position,
        "admission_date": affiliate.admission_date,
        "status": affiliate.status,
    }


@router.get(
    "/me/contributions",
    response_model=ContributionListResponse,
    summary="Obtener historial de contribuciones propias",
)
async def get_my_contributions(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    concept: Optional[str] = Query(None, description="Filtrar por concepto"),
    date_from: Optional[str] = Query(None, description="Fecha inicio (YYYY-MM-DD)"),
    date_to: Optional[str] = Query(None, description="Fecha fin (YYYY-MM-DD)"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Retorna el historial de contribuciones del afiliado autenticado.

    Soporta filtros por concepto y rango de fechas.
    """
    # Obtener ID del afiliado
    result = await db.execute(
        select(Affiliate).where(Affiliate.user_id == current_user.id)
    )
    affiliate = result.scalar_one_or_none()

    if not affiliate:
        if current_user.role == "admin":
            return ContributionListResponse(items=[], total=0, page=1, page_size=20)
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Perfil de afiliado no encontrado",
        )

    # Construir query de contribuciones
    query = select(Contribution).where(
        Contribution.affiliate_id == affiliate.id
    )
    count_query = select(func.count(Contribution.id)).where(
        Contribution.affiliate_id == affiliate.id
    )

    # Aplicar filtros
    if concept:
        query = query.where(Contribution.concept.ilike(f"%{concept}%"))
        count_query = count_query.where(Contribution.concept.ilike(f"%{concept}%"))

    # Contar total
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Paginación
    offset = (page - 1) * page_size
    query = (
        query.offset(offset)
        .limit(page_size)
        .order_by(Contribution.contribution_date.desc())
    )

    result = await db.execute(query)
    contributions = result.scalars().all()

    return ContributionListResponse(
        items=contributions,
        total=total,
        page=page,
        page_size=page_size,
        pages=(total + page_size - 1) // page_size,
    )


@router.get(
    "/me/contributions/summary",
    response_model=ContributionSummary,
    summary="Obtener resumen de contribuciones",
)
async def get_my_contributions_summary(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Retorna un resumen estadístico de las contribuciones del afiliado.
    """
    result = await db.execute(
        select(Affiliate).where(Affiliate.user_id == current_user.id)
    )
    affiliate = result.scalar_one_or_none()

    if not affiliate:
        if current_user.role == "admin":
            return ContributionSummary(
                total_contributions=0, total_amount=0,
                first_contribution=None, last_contribution=None,
                months_active=0, average_monthly=0,
            )
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Perfil de afiliado no encontrado",
        )

    # Obtener estadísticas
    stats_result = await db.execute(
        select(
            func.count(Contribution.id).label("total_contributions"),
            func.coalesce(func.sum(Contribution.amount), 0).label("total_amount"),
            func.min(Contribution.contribution_date).label("first_contribution"),
            func.max(Contribution.contribution_date).label("last_contribution"),
        ).where(Contribution.affiliate_id == affiliate.id)
    )
    stats = stats_result.one()

    return ContributionSummary(
        affiliate_id=affiliate.id,
        full_name=f"{affiliate.first_name} {affiliate.last_name_paterno} {affiliate.last_name_materno or ''}",
        employee_number=affiliate.employee_number,
        total_contributions=stats.total_contributions,
        total_amount=float(stats.total_amount),
        first_contribution=stats.first_contribution,
        last_contribution=stats.last_contribution,
    )
