"""
Servicio de gestión de recibos.
Maneja CRUD de recibos, procesamiento OCR y validación.
"""

import uuid
from datetime import datetime
from typing import Optional, Tuple

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.receipt import Receipt, ReceiptImage, OCRResult, OCRCorrection
from app.schemas.receipt import (
    ReceiptCreate,
    ReceiptUpdate,
    ReceiptResponse,
    ReceiptListResponse,
)


class ReceiptService:
    """
    Servicio de gestión de recibos sindicales.

    Proporciona métodos para:
    - Crear, leer, actualizar y eliminar recibos
    - Gestionar imágenes de recibos
    - Procesar y validar resultados OCR
    - Generar estadísticas de digitalización
    """

    async def create_receipt(
        self,
        db: AsyncSession,
        receipt_data: ReceiptCreate,
        captured_by: uuid.UUID,
    ) -> Receipt:
        """
        Crea un nuevo recibo en el sistema.

        Args:
            db: Sesión de base de datos.
            receipt_data: Datos del recibo a crear.
            captured_by: ID del usuario que captura el recibo.

        Returns:
            Recibo creado.
        """
        receipt = Receipt(
            folio=receipt_data.folio,
            affiliate_id=receipt_data.affiliate_id,
            captured_by=captured_by,
            status="pending",
            ocr_status="pending",
            amount=receipt_data.amount,
            amount_in_words=receipt_data.amount_in_words,
            concept=receipt_data.concept,
            dependency=receipt_data.dependency,
            delegation=receipt_data.delegation,
            received_by=receipt_data.received_by,
            signer_name=receipt_data.signer_name,
            receipt_date=receipt_data.receipt_date,
        )
        db.add(receipt)
        await db.flush()
        return receipt

    async def get_receipt(
        self, db: AsyncSession, receipt_id: uuid.UUID
    ) -> Optional[Receipt]:
        """
        Obtiene un recibo por su ID con imágenes y resultados OCR.

        Args:
            db: Sesión de base de datos.
            receipt_id: ID del recibo.

        Returns:
            Recibo encontrado o None.
        """
        result = await db.execute(
            select(Receipt)
            .options(
                selectinload(Receipt.images),
                selectinload(Receipt.ocr_results),
            )
            .where(Receipt.id == receipt_id)
        )
        return result.scalar_one_or_none()

    async def list_receipts(
        self,
        db: AsyncSession,
        page: int = 1,
        page_size: int = 20,
        status: Optional[str] = None,
        dependency: Optional[str] = None,
        receipt_date_from: Optional[datetime] = None,
        receipt_date_to: Optional[datetime] = None,
        search: Optional[str] = None,
    ) -> ReceiptListResponse:
        """
        Lista recibos con filtros y paginación.

        Args:
            db: Sesión de base de datos.
            page: Número de página.
            page_size: Tamaño de página.
            status: Filtrar por estado.
            dependency: Filtrar por dependencia.
            receipt_date_from: Fecha inicio del rango.
            receipt_date_to: Fecha fin del rango.
            search: Búsqueda por folio o concepto.

        Returns:
            Lista paginada de recibos.
        """
        query = select(Receipt)
        count_query = select(func.count(Receipt.id))

        # Aplicar filtros
        if status:
            query = query.where(Receipt.status == status)
            count_query = count_query.where(Receipt.status == status)
        if dependency:
            query = query.where(Receipt.dependency == dependency)
            count_query = count_query.where(Receipt.dependency == dependency)
        if receipt_date_from:
            query = query.where(Receipt.receipt_date >= receipt_date_from)
            count_query = count_query.where(Receipt.receipt_date >= receipt_date_from)
        if receipt_date_to:
            query = query.where(Receipt.receipt_date <= receipt_date_to)
            count_query = count_query.where(Receipt.receipt_date <= receipt_date_to)
        if search:
            search_filter = Receipt.folio.ilike(f"%{search}%") | Receipt.concept.ilike(
                f"%{search}%"
            )
            query = query.where(search_filter)
            count_query = count_query.where(search_filter)

        # Contar total
        total_result = await db.execute(count_query)
        total = total_result.scalar()

        # Aplicar paginación
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size).order_by(Receipt.created_at.desc())

        result = await db.execute(query)
        receipts = result.scalars().all()

        return ReceiptListResponse(
            items=receipts,
            total=total,
            page=page,
            page_size=page_size,
            pages=(total + page_size - 1) // page_size,
        )

    async def update_receipt(
        self,
        db: AsyncSession,
        receipt_id: uuid.UUID,
        receipt_data: ReceiptUpdate,
    ) -> Optional[Receipt]:
        """
        Actualiza un recibo existente.

        Args:
            db: Sesión de base de datos.
            receipt_id: ID del recibo a actualizar.
            receipt_data: Datos a actualizar.

        Returns:
            Recibo actualizado o None si no existe.
        """
        receipt = await self.get_receipt(db, receipt_id)
        if not receipt:
            return None

        update_data = receipt_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(receipt, field, value)

        receipt.updated_at = datetime.utcnow()
        await db.flush()
        return receipt

    async def validate_ocr(
        self,
        db: AsyncSession,
        receipt_id: uuid.UUID,
        ocr_result_id: uuid.UUID,
        corrected_fields: dict,
        user_id: uuid.UUID,
    ) -> Optional[Receipt]:
        """
        Valida y corrige resultados OCR de un recibo.

        Registra cada corrección para trazabilidad y actualiza
        el estado del recibo.

        Args:
            db: Sesión de base de datos.
            receipt_id: ID del recibo.
            ocr_result_id: ID del resultado OCR.
            corrected_fields: Campos corregidos {campo: valor}.
            user_id: ID del usuario que corrige.

        Returns:
            Recibo actualizado o None.
        """
        receipt = await self.get_receipt(db, receipt_id)
        if not receipt:
            return None

        # Obtener resultado OCR
        ocr_result = await db.execute(
            select(OCRResult).where(OCRResult.id == ocr_result_id)
        )
        ocr = ocr_result.scalar_one_or_none()
        if not ocr:
            return None

        # Registrar correcciones
        for field_name, new_value in corrected_fields.items():
            old_value = ocr.extracted_fields.get(field_name)
            if old_value != new_value:
                correction = OCRCorrection(
                    ocr_result_id=ocr.id,
                    corrected_by=user_id,
                    field_name=field_name,
                    old_value=str(old_value) if old_value else None,
                    new_value=str(new_value),
                )
                db.add(correction)

                # Actualizar el campo en el recibo
                if hasattr(receipt, field_name):
                    setattr(receipt, field_name, new_value)

        # Actualizar estado del recibo
        receipt.status = "validated"
        receipt.updated_at = datetime.utcnow()

        await db.flush()
        return receipt

    async def get_receipts_by_affiliate(
        self,
        db: AsyncSession,
        affiliate_id: uuid.UUID,
        page: int = 1,
        page_size: int = 20,
    ) -> ReceiptListResponse:
        """
        Obtiene todos los recibos de un afiliado específico.

        Args:
            db: Sesión de base de datos.
            affiliate_id: ID del afiliado.
            page: Número de página.
            page_size: Tamaño de página.

        Returns:
            Lista paginada de recibos del afiliado.
        """
        query = (
            select(Receipt)
            .where(Receipt.affiliate_id == affiliate_id)
            .order_by(Receipt.receipt_date.desc())
        )

        count_query = select(func.count(Receipt.id)).where(
            Receipt.affiliate_id == affiliate_id
        )

        total_result = await db.execute(count_query)
        total = total_result.scalar()

        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)

        result = await db.execute(query)
        receipts = result.scalars().all()

        return ReceiptListResponse(
            items=receipts,
            total=total,
            page=page,
            page_size=page_size,
            pages=(total + page_size - 1) // page_size,
        )
