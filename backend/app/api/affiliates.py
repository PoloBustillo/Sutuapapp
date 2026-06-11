"""
Rutas API para el módulo de afiliación.
Maneja CRUD de solicitudes, workflow de estados y documentos.
"""

import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.api.deps import get_current_user, require_role
from app.models.user import User
from app.schemas.affiliate import (
    AffiliateCreateSchema,
    AffiliateResponseSchema,
    AffiliateListResponseSchema,
    AffiliateStatusUpdateSchema,
    AffiliateDocumentResponseSchema,
)
from app.services.affiliate_service import AffiliateService
from app.services.storage_service import StorageService
from app.services.audit_service import AuditService

router = APIRouter(prefix="/affiliates", tags=["Afiliación"])


# ============ CREAR SOLICITUD ============

@router.post("", response_model=AffiliateResponseSchema, status_code=201)
async def create_affiliate(
    payload: AffiliateCreateSchema,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Crea una nueva solicitud de afiliación.

    El usuario autenticado envía sus datos personales, laborales
    y declaración sindical para iniciar el proceso de afiliación.
    """
    service = AffiliateService(db)

    try:
        affiliate = await service.create_solicitud(
            user_id=current_user.id,
            datos_personales=payload.datos_personales.model_dump(),
            datos_laborales=payload.datos_laborales.model_dump(),
            clasificacion=payload.clasificacion,
            declaracion=payload.declaracion.model_dump(),
        )

        await AuditService(db).log(
            user_id=current_user.id,
            action="create",
            entity_type="affiliate",
            entity_id=str(affiliate.id),
            new_values={"estado_solicitud": "pendiente"},
        )

        return affiliate

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ============ OBTENER SOLICITUD PROPIA ============

@router.get("/me", response_model=AffiliateResponseSchema)
async def get_my_affiliate(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene la solicitud de afiliación del usuario actual."""
    service = AffiliateService(db)
    affiliate = await service.get_solicitud_by_user(current_user.id)

    if not affiliate:
        raise HTTPException(status_code=404, detail="No tienes una solicitud de afiliación")

    return affiliate


# ============ OBTENER SOLICITUD POR ID ============

@router.get("/{affiliate_id}", response_model=AffiliateResponseSchema)
async def get_affiliate(
    affiliate_id: uuid.UUID,
    current_user: User = Depends(require_role(["admin", "operator"])),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene una solicitud de afiliación por ID (admin/operator)."""
    service = AffiliateService(db)
    affiliate = await service.get_solicitud(affiliate_id)

    if not affiliate:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")

    return affiliate


# ============ LISTAR SOLICITUDES ============

@router.get("", response_model=AffiliateListResponseSchema)
async def list_affiliates(
    page: int = 1,
    limit: int = 20,
    status: str = None,
    clasificacion: str = None,
    search: str = None,
    current_user: User = Depends(require_role(["admin", "operator"])),
    db: AsyncSession = Depends(get_db),
):
    """Lista solicitudes de afiliación con filtros y paginación."""
    service = AffiliateService(db)
    result = await service.list_solicitudes(
        page=page, limit=limit, status=status,
        clasificacion=clasificacion, search=search,
    )
    return result


# ============ ACTUALIZAR ESTADO (WORKFLOW) ============

@router.put("/{affiliate_id}/status", response_model=AffiliateResponseSchema)
async def update_affiliate_status(
    affiliate_id: uuid.UUID,
    payload: AffiliateStatusUpdateSchema,
    current_user: User = Depends(require_role(["admin", "operator"])),
    db: AsyncSession = Depends(get_db),
):
    """
    Actualiza el estado de una solicitud de afiliación.

    Transiciones válidas:
    - pendiente → en_revision, rechazado
    - en_revision → observaciones, validado, rechazado
    - observaciones → pendiente
    - validado → aprobado, rechazado
    """
    service = AffiliateService(db)

    try:
        affiliate = await service.update_status(
            affiliate_id=affiliate_id,
            new_status=payload.new_status,
            changed_by=current_user.id,
            reason=payload.reason,
            observaciones=payload.observaciones,
        )

        await AuditService(db).log(
            user_id=current_user.id,
            action="update_status",
            entity_type="affiliate",
            entity_id=str(affiliate_id),
            old_values={"estado_solicitud": affiliate.estado_solicitud},
            new_values={"estado_solicitud": payload.new_status},
        )

        return affiliate

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ============ SUBIR DOCUMENTO ============

@router.post("/{affiliate_id}/documents", response_model=AffiliateDocumentResponseSchema, status_code=201)
async def upload_document(
    affiliate_id: uuid.UUID,
    document_type: str = Form(...),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Sube un documento para la solicitud de afiliación.

    Tipos válidos: ine, curp, nomina, fotografia, carta_renuncia
    """
    service = AffiliateService(db)
    affiliate = await service.get_solicitud(affiliate_id)

    if not affiliate:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")

    if affiliate.user_id != current_user.id and current_user.role not in ["admin", "operator"]:
        raise HTTPException(status_code=403, detail="No autorizado")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="El archivo excede 10MB")

    storage = StorageService()
    filename = f"affiliates/{affiliate_id}/{document_type}_{file.filename}"
    url = await storage.upload_file(content, filename, file.content_type)

    import hashlib
    hash_sha256 = hashlib.sha256(content).hexdigest()

    doc = await service.add_document(
        affiliate_id=affiliate_id,
        document_type=document_type,
        filename=file.filename,
        url_original=url,
        hash_sha256=hash_sha256,
    )

    return doc


# ============ OBTENER DOCUMENTOS ============

@router.get("/{affiliate_id}/documents", response_model=list[AffiliateDocumentResponseSchema])
async def get_documents(
    affiliate_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene los documentos de una solicitud de afiliación."""
    service = AffiliateService(db)
    affiliate = await service.get_solicitud(affiliate_id)

    if not affiliate:
        raise HTTPException(status_code=404, detail="Afiliado no encontrado")

    if affiliate.user_id != current_user.id and current_user.role not in ["admin", "operator"]:
        raise HTTPException(status_code=403, detail="No autorizado")

    return await service.get_documents(affiliate_id)


# ============ ESTADÍSTICAS ============

@router.get("/stats/summary")
async def get_affiliate_stats(
    current_user: User = Depends(require_role(["admin"])),
    db: AsyncSession = Depends(get_db),
):
    """Obtiene estadísticas de afiliaciones (solo admin)."""
    service = AffiliateService(db)
    return await service.get_stats()
