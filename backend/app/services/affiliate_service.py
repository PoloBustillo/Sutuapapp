"""
Servicio de afiliación del sindicato.
Maneja el workflow de estados, CRUD de documentos y validaciones.
"""

import uuid
from datetime import datetime
from typing import Optional
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.affiliate import Affiliate, AffiliateDocument, AffiliateStatusHistory
from app.models.user import User


class AffiliateService:
    """Servicio de afiliación con lógica de negocio y workflow."""

    def __init__(self, db: AsyncSession):
        self.db = db

    # ============ CREACIÓN DE SOLICITUD ============

    async def create_solicitud(
        self,
        user_id: uuid.UUID,
        datos_personales: dict,
        datos_laborales: dict,
        clasificacion: str,
        declaracion: dict,
    ) -> Affiliate:
        """
        Crea una nueva solicitud de afiliación.

        Args:
            user_id: ID del usuario que solicita.
            datos_personales: Datos personales del solicitante.
            datos_laborales: Datos laborales del solicitante.
            clasificacion: Tipo de afiliado (activo, jubilado, pasivo).
            declaracion: Declaración sindical.

        Returns:
            Affiliate: Afiliado creado con estado 'pendiente'.

        Raises:
            ValueError: Si el usuario ya tiene solicitud o el número de empleado ya existe.
        """
        existing = await self.db.execute(
            select(Affiliate).where(Affiliate.user_id == user_id)
        )
        if existing.scalar_one_or_none():
            raise ValueError("El usuario ya tiene una solicitud de afiliación")

        numero_empleado = datos_laborales.get("numero_empleado")
        if numero_empleado:
            emp_exists = await self.db.execute(
                select(Affiliate).where(Affiliate.employee_number == numero_empleado)
            )
            if emp_exists.scalar_one_or_none():
                raise ValueError(f"El número de empleado {numero_empleado} ya está registrado")

        dp = datos_personales
        dl = datos_laborales
        domicilio = dp.get("domicilio") or {}

        affiliate = Affiliate(
            user_id=user_id,
            employee_number=numero_empleado,
            first_name=dp.get("nombre", ""),
            last_name_paterno=dp.get("apellido_paterno", ""),
            last_name_materno=dp.get("apellido_materno"),
            dependency=dl.get("unidad_academica", "Sin asignar"),
            position=dl.get("actividad_desempenada"),
            admission_date=dl.get("fecha_ingreso_buap"),
            status="pending",

            # Datos personales
            fecha_nacimiento=dp.get("fecha_nacimiento"),
            sexo=dp.get("sexo"),
            lugar_nacimiento=dp.get("lugar_nacimiento"),
            curp=dp.get("curp"),
            rfc=dp.get("rfc"),
            domicilio_calle=domicilio.get("calle"),
            domicilio_numero=domicilio.get("numero"),
            domicilio_colonia=domicilio.get("colonia"),
            codigo_postal=domicilio.get("codigo_postal"),
            municipio=domicilio.get("municipio"),
            estado=domicilio.get("estado"),
            telefono=dp.get("telefono"),
            telefono_alt=dp.get("telefono_alt"),
            facebook=dp.get("facebook"),

            # Datos laborales
            categoria=dl.get("categoria"),
            fecha_ingreso_buap=dl.get("fecha_ingreso_buap"),
            definitividad=dl.get("definitividad", False),
            jubilacion=dl.get("jubilacion", False),
            tipo_contratacion=dl.get("tipo_contratacion"),
            actividad_desempenada=dl.get("actividad_desempenada"),
            unidad_academica=dl.get("unidad_academica"),
            complejo_regional=dl.get("complejo_regional"),
            adscripcion=dl.get("adscripcion"),
            turno=dl.get("turno"),

            # Clasificación y solicitud
            clasificacion=clasificacion,
            estado_solicitud="pendiente",
            fecha_solicitud=datetime.utcnow(),
        )

        self.db.add(affiliate)
        await self.db.flush()

        # Registrar en historial
        history = AffiliateStatusHistory(
            affiliate_id=affiliate.id,
            previous_status="",
            new_status="pendiente",
            changed_by=user_id,
            changed_at=datetime.utcnow(),
            reason="Solicitud creada por el afiliado",
        )
        self.db.add(history)
        await self.db.commit()
        await self.db.refresh(affiliate)

        return affiliate

    # ============ CONSULTA DE SOLICITUD ============

    async def get_solicitud(self, affiliate_id: uuid.UUID) -> Optional[Affiliate]:
        """Obtiene una solicitud de afiliación por ID."""
        result = await self.db.execute(
            select(Affiliate)
            .options(selectinload(Affiliate.documents), selectinload(Affiliate.status_history))
            .where(Affiliate.id == affiliate_id)
        )
        return result.scalar_one_or_none()

    async def get_solicitud_by_user(self, user_id: uuid.UUID) -> Optional[Affiliate]:
        """Obtiene la solicitud de afiliación de un usuario."""
        result = await self.db.execute(
            select(Affiliate)
            .options(selectinload(Affiliate.documents), selectinload(Affiliate.status_history))
            .where(Affiliate.user_id == user_id)
        )
        return result.scalar_one_or_none()

    # ============ LISTA DE SOLICITUDES ============

    async def list_solicitudes(
        self,
        page: int = 1,
        limit: int = 20,
        status: Optional[str] = None,
        clasificacion: Optional[str] = None,
        search: Optional[str] = None,
    ) -> dict:
        """
        Lista solicitudes de afiliación con filtros y paginación.

        Returns:
            dict con items, total, page, limit, pages.
        """
        query = select(Affiliate)

        if status:
            query = query.where(Affiliate.estado_solicitud == status)
        if clasificacion:
            query = query.where(Affiliate.clasificacion == clasificacion)
        if search:
            search_filter = f"%{search}%"
            query = query.where(
                Affiliate.first_name.ilike(search_filter)
                | Affiliate.last_name_paterno.ilike(search_filter)
                | Affiliate.employee_number.ilike(search_filter)
            )

        count_query = select(func.count()).select_from(query.subquery())
        total = (await self.db.execute(count_query)).scalar() or 0

        query = query.order_by(Affiliate.created_at.desc())
        query = query.offset((page - 1) * limit).limit(limit)

        result = await self.db.execute(query)
        items = result.scalars().all()

        return {
            "items": items,
            "total": total,
            "page": page,
            "limit": limit,
            "pages": (total + limit - 1) // limit,
        }

    # ============ WORKFLOW DE ESTADOS ============

    VALID_TRANSITIONS = {
        "pendiente": ["en_revision", "rechazado"],
        "en_revision": ["observaciones", "validado", "rechazado"],
        "observaciones": ["pendiente"],
        "validado": ["aprobado", "rechazado"],
    }

    async def update_status(
        self,
        affiliate_id: uuid.UUID,
        new_status: str,
        changed_by: uuid.UUID,
        reason: Optional[str] = None,
        observaciones: Optional[str] = None,
    ) -> Affiliate:
        """
        Actualiza el estado de una solicitud de afiliación.

        Args:
            affiliate_id: ID del afiliado.
            new_status: Nuevo estado.
            changed_by: ID del usuario que realiza el cambio.
            reason: Motivo del cambio.
            observaciones: Observaciones para el afiliado.

        Returns:
            Affiliate: Afiliado actualizado.

        Raises:
            ValueError: Si la transición no es válida.
        """
        affiliate = await self.get_solicitud(affiliate_id)
        if not affiliate:
            raise ValueError("Afiliado no encontrado")

        current_status = affiliate.estado_solicitud
        valid_next = self.VALID_TRANSITIONS.get(current_status, [])

        if new_status not in valid_next:
            raise ValueError(
                f"Transición no válida: {current_status} → {new_status}. "
                f"Estados válidos: {valid_next}"
            )

        affiliate.estado_solicitud = new_status
        affiliate.fecha_revision = datetime.utcnow()
        affiliate.revisado_por = changed_by
        if observaciones:
            affiliate.observaciones = observaciones

        history = AffiliateStatusHistory(
            affiliate_id=affiliate_id,
            previous_status=current_status,
            new_status=new_status,
            changed_by=changed_by,
            changed_at=datetime.utcnow(),
            reason=reason,
        )
        self.db.add(history)

        if new_status == "aprobado":
            affiliate.status = "active"

        await self.db.commit()
        await self.db.refresh(affiliate)

        return affiliate

    # ============ DOCUMENTOS ============

    async def add_document(
        self,
        affiliate_id: uuid.UUID,
        document_type: str,
        filename: str,
        url_original: str,
        hash_sha256: Optional[str] = None,
    ) -> AffiliateDocument:
        """Agrega un documento a la solicitud de afiliación."""
        valid_types = ["ine", "curp", "nomina", "fotografia", "carta_renuncia"]
        if document_type not in valid_types:
            raise ValueError(f"Tipo de documento inválido. Válidos: {valid_types}")

        doc = AffiliateDocument(
            affiliate_id=affiliate_id,
            document_type=document_type,
            filename=filename,
            url_original=url_original,
            hash_sha256=hash_sha256,
            uploaded_at=datetime.utcnow(),
        )
        self.db.add(doc)
        await self.db.commit()
        await self.db.refresh(doc)

        return doc

    async def get_documents(self, affiliate_id: uuid.UUID) -> list[AffiliateDocument]:
        """Obtiene todos los documentos de un afiliado."""
        result = await self.db.execute(
            select(AffiliateDocument)
            .where(AffiliateDocument.affiliate_id == affiliate_id)
            .order_by(AffiliateDocument.uploaded_at.desc())
        )
        return list(result.scalars().all())

    # ============ ESTADÍSTICAS ============

    async def get_stats(self) -> dict:
        """Obtiene estadísticas de afiliaciones."""
        total = (await self.db.execute(select(func.count(Affiliate.id)))).scalar() or 0
        pending = (await self.db.execute(
            select(func.count(Affiliate.id)).where(Affiliate.estado_solicitud == "pendiente")
        )).scalar() or 0
        approved = (await self.db.execute(
            select(func.count(Affiliate.id)).where(Affiliate.estado_solicitud == "aprobado")
        )).scalar() or 0
        active = (await self.db.execute(
            select(func.count(Affiliate.id)).where(Affiliate.status == "active")
        )).scalar() or 0

        return {
            "total_solicitudes": total,
            "pendientes": pending,
            "aprobadas": approved,
            "activos": active,
        }
