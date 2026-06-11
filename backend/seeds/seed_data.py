"""
Seed data - Datos iniciales de prueba para SUNTUAP.
Crea usuarios, afiliados, dependencias y conceptos de ejemplo.
"""

import asyncio
import uuid
from datetime import date, datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import async_session_factory, init_db
from app.models.user import User
from app.models.affiliate import Affiliate
from app.services.auth_service import AuthService

# Servicio de autenticación
auth_service = AuthService()

# =============================================
# CATÁLOGOS BASE
# =============================================

DEPENDENCIES = [
    "Rectoría",
    "Vicerrectoría Académica",
    "Vicerrectoría de Investigación",
    "Vicerrectoría Administrativa",
    "Facultad de Derecho",
    "Facultad de Medicina",
    "Facultad de Ingeniería",
    "Facultad de Ciencias Químicas",
    "Facultad de Ciencias Biológicas",
    "Facultad de Economía",
    "Facultad de Administración",
    "Facultad de Filosofía y Letras",
    "Facultad de Ciencias Políticas",
    "Facultad de Artes",
    "Facultad de Contaduría",
    "Facultad de Nutrición",
    "Facultad de Psicología",
    "Facultad de Trabajo Social",
    "Facultad de Ciencias Físico Matemáticas",
    "Centro de Investigación en Ciencias",
    "Centro de Idiomas",
    "Biblioteca Central",
    "Coordinación General de Deportes",
    "Dirección de Extensión Universitaria",
    "Departamento de Sistemas Computacionales",
]

DELEGATIONS = [
    "Delegación Centro",
    "Delegación Norte",
    "Delegación Sur",
    "Delegación Oriente",
    "Delegación Poniente",
    "Delegación Metropolitana",
    "Delegación Regional",
]

CONCEPTS = [
    "Cuota sindical mensual",
    "Aportación de beneficencia",
    "Cuota de jubilación",
    "Aportación educativa",
    "Cuota de solidaridad",
    "Aportación cultural",
    "Cuota deportiva",
    "Aportación para becas",
    "Cuota de seguridad social",
    "Aportación voluntaria",
]

USERS_DATA = [
    {
        "email": "admin@suntuap.org",
        "password": "Admin123!",
        "role": "admin",
        "first_name": "Juan",
        "last_name_paterno": "García",
        "last_name_materno": "López",
        "employee_number": "UAP-0001",
        "dependency": "Rectoría",
        "delegation": "Delegación Centro",
    },
    {
        "email": "operador@suntuap.org",
        "password": "Operador123!",
        "role": "operator",
        "first_name": "María",
        "last_name_paterno": "Hernández",
        "last_name_materno": "Sánchez",
        "employee_number": "UAP-0002",
        "dependency": "Departamento de Sistemas Computacionales",
        "delegation": "Delegación Centro",
    },
    {
        "email": "afiliado1@suntuap.org",
        "password": "Afiliado123!",
        "role": "affiliate",
        "first_name": "Carlos",
        "last_name_paterno": "Ramírez",
        "last_name_materno": "Torres",
        "employee_number": "UAP-0003",
        "dependency": "Facultad de Ingeniería",
        "delegation": "Delegación Norte",
    },
    {
        "email": "afiliado2@suntuap.org",
        "password": "Afiliado123!",
        "role": "affiliate",
        "first_name": "Ana",
        "last_name_paterno": "Martínez",
        "last_name_materno": "Díaz",
        "employee_number": "UAP-0004",
        "dependency": "Facultad de Medicina",
        "delegation": "Delegación Sur",
    },
    {
        "email": "auditor@suntuap.org",
        "password": "Auditor123!",
        "role": "auditor",
        "first_name": "Roberto",
        "last_name_paterno": "Sánchez",
        "last_name_materno": "Ruiz",
        "employee_number": "UAP-0005",
        "dependency": "Rectoría",
        "delegation": "Delegación Centro",
    },
]


async def seed_database():
    """
    Inserta datos iniciales de prueba en la base de datos.
    Crea usuarios, afiliados y catálogos base.
    """
    print("🌱 Iniciando seed de la base de datos...")

    # Inicializar tablas
    await init_db()

    async with async_session_factory() as db:
        # Verificar si ya existen datos
        result = await db.execute(select(User).limit(1))
        if result.scalar_one_or_none():
            print("⚠️  La base de datos ya tiene datos. Saltando seed.")
            return

        # Crear usuarios y afiliados
        for user_data in USERS_DATA:
            # Crear usuario
            user = User(
                email=user_data["email"],
                password_hash=auth_service.hash_password(user_data["password"]),
                role=user_data["role"],
                is_active=True,
            )
            db.add(user)
            await db.flush()

            # Crear afiliado asociado
            affiliate = Affiliate(
                user_id=user.id,
                employee_number=user_data["employee_number"],
                first_name=user_data["first_name"],
                last_name_paterno=user_data["last_name_paterno"],
                last_name_materno=user_data["last_name_materno"],
                dependency=user_data["dependency"],
                delegation=user_data["delegation"],
                position="Profesor",
                admission_date=date(2010, 8, 15),
                status="active",
            )
            db.add(affiliate)

            print(f"  ✅ Usuario creado: {user_data['email']} ({user_data['role']})")

        await db.commit()

    print("\n📊 Datos creados:")
    print(f"  - {len(USERS_DATA)} usuarios")
    print(f"  - {len(DEPENDENCIES)} dependencias (catálogo)")
    print(f"  - {len(DELEGATIONS)} delegaciones (catálogo)")
    print(f"  - {len(CONCEPTS)} conceptos (catálogo)")
    print("\n✨ Seed completado exitosamente!")


if __name__ == "__main__":
    asyncio.run(seed_database())
