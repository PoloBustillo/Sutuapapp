"""
Rutas de gestión de recibos.
Endpoints para CRUD de recibos y procesamiento OCR.
"""

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.user import User
from app.schemas.receipt import (
    ReceiptCreate,
    ReceiptUpdate,
    ReceiptResponse,
    ReceiptListResponse,
    OCRValidationRequest,
)
from app.services.receipt_service import ReceiptService
from app.services.audit_service import AuditService
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/receipts", tags=["Recibos"])

receipt_service = ReceiptService()
audit_service = AuditService()


@router.post(
    "/",
    response_model=ReceiptResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear nuevo recibo",
)
async def create_receipt(
    receipt_data: ReceiptCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("operator", "admin")),
):
    """
    Crea un nuevo recibo en el sistema.

    Requiere rol de operador o administrador.

    - **folio**: Número de folio del recibo
    - **amount**: Cantidad monetaria
    - **concept**: Concepto del pago
    - **dependency**: Dependencia emisora
    """
    receipt = await receipt_service.create_receipt(
        db, receipt_data, current_user.id
    )

    # Registrar auditoría
    await audit_service.log(
        db=db,
        user_id=current_user.id,
        action="CREATE",
        entity_type="receipt",
        entity_id=receipt.id,
        new_values={"folio": receipt.folio, "status": receipt.status},
    )

    return receipt


@router.get(
    "/",
    response_model=ReceiptListResponse,
    summary="Listar recibos",
)
async def list_receipts(
    page: int = Query(1, ge=1, description="Número de página"),
    page_size: int = Query(20, ge=1, le=100, description="Tamaño de página"),
    status: Optional[str] = Query(None, description="Filtrar por estado"),
    dependency: Optional[str] = Query(None, description="Filtrar por dependencia"),
    search: Optional[str] = Query(None, description="Buscar por folio o concepto"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Lista recibos con filtros y paginación.

    Los afiliados solo ven sus propios recibos.
    Los operadores y administradores ven todos.
    """
    # Si es afiliado, filtrar por sus recibos
    if current_user.role == "affiliate" and current_user.affiliate:
        result = await receipt_service.get_receipts_by_affiliate(
            db, current_user.affiliate.id, page, page_size
        )
    else:
        result = await receipt_service.list_receipts(
            db, page, page_size, status, dependency, search=search
        )

    return result


@router.get(
    "/{receipt_id}",
    response_model=ReceiptResponse,
    summary="Obtener recibo por ID",
)
async def get_receipt(
    receipt_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retorna un recibo específico con imágenes y resultados OCR.
    """
    receipt = await receipt_service.get_receipt(db, receipt_id)
    if not receipt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recibo no encontrado",
        )

    # Verificar permisos (afiliados solo ven sus propios recibos)
    if (
        current_user.role == "affiliate"
        and current_user.affiliate
        and receipt.affiliate_id != current_user.affiliate.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tiene permiso para ver este recibo",
        )

    return receipt


@router.put(
    "/{receipt_id}",
    response_model=ReceiptResponse,
    summary="Actualizar recibo",
)
async def update_receipt(
    receipt_id: uuid.UUID,
    receipt_data: ReceiptUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("operator", "admin")),
):
    """
    Actualiza un recibo existente.

    Requiere rol de operador o administrador.
    """
    receipt = await receipt_service.update_receipt(db, receipt_id, receipt_data)
    if not receipt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recibo no encontrado",
        )

    # Registrar auditoría
    await audit_service.log(
        db=db,
        user_id=current_user.id,
        action="UPDATE",
        entity_type="receipt",
        entity_id=receipt.id,
        new_values=receipt_data.model_dump(exclude_unset=True),
    )

    return receipt


@router.post(
    "/{receipt_id}/validate-ocr",
    response_model=ReceiptResponse,
    summary="Validar resultados OCR",
)
async def validate_ocr(
    receipt_id: uuid.UUID,
    validation: OCRValidationRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_role("operator", "admin")),
):
    """
    Valida y corrige resultados OCR de un recibo.

    Requiere rol de operador o administrador.

    - **fields**: Campos corregidos {campo: valor}
    - **approved**: Aprobar resultados
    - **reason**: Razón de las correcciones
    """
    # Obtener el último resultado OCR
    from sqlalchemy import select
    from app.models.receipt import OCRResult

    result = await db.execute(
        select(OCRResult)
        .where(OCRResult.receipt_id == receipt_id)
        .order_by(OCRResult.created_at.desc())
        .limit(1)
    )
    ocr_result = result.scalar_one_or_none()

    if not ocr_result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontraron resultados OCR para este recibo",
        )

    receipt = await receipt_service.validate_ocr(
        db, receipt_id, ocr_result.id, validation.fields, current_user.id
    )

    if not receipt:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Recibo no encontrado",
        )

    return receipt
