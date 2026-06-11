# SUNTUAP - Sistema de Digitalización de Recibos Sindicale

**Sindicato Unitario de Trabajadores de la Universidad Autónoma de Puebla**

## Descripción

Aplicación móvil para digitalizar recibos físicos históricos del sindicato, construir historial de aportaciones por afiliado y habilitar funcionalidades de comunicación y participación sindical.

## Arquitectura

```
suntuap/
├── mobile/          # React Native / Expo (App móvil)
├── backend/         # FastAPI (API REST)
├── admin/           # Panel de administración (futuro)
├── docs/            # Documentación
└── docker-compose.yml
```

## Stack Tecnológico

### Frontend (Mobile)
- React Native 0.74
- Expo SDK 51
- Expo Router (navegación)
- TypeScript
- NativeWind (estilos)
- Zustand (state management)
- TanStack Query (server state)

### Backend
- Python 3.12
- FastAPI
- SQLAlchemy (ORM)
- PostgreSQL 16
- Redis
- MinIO (almacenamiento de objetos)
- Celery (tareas asíncronas)

### Infraestructura
- Docker & Docker Compose
- GitHub Actions (CI/CD)

## Inicio Rápido

### Prerrequisitos
- Docker y Docker Compose
- Node.js 20+
- Python 3.12+

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd SUNTUAP
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
# Editar .env con tus configuraciones
```

### 3. Iniciar servicios con Docker
```bash
docker-compose up -d
```

Esto iniciará:
- PostgreSQL (puerto 5432)
- Redis (puerto 6379)
- MinIO (puerto 9000)
- Backend API (puerto 8000)

### 4. Ejecutar migraciones y seed data
```bash
# Ejecutar seed data (datos de prueba)
docker-compose exec backend python -m seeds.seed_data
```

### 5. Iniciar la app móvil
```bash
cd mobile
npm install
npx expo start
```

### 6. Acceder a la documentación API
- Swagger UI: http://localhost:8080/docs
- ReDoc: http://localhost:8080/redoc

## Usuarios de Prueba

| Email | Contraseña | Rol |
|-------|-----------|-----|
| admin@suntuap.org | Admin123! | Administrador |
| operador@suntuap.org | Operador123! | Operador |
| afiliado1@suntuap.org | Afiliado123! | Afiliado |
| auditor@suntuap.org | Auditor123! | Auditor |

## Estructura del Proyecto

### Backend (`backend/`)

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py          # Punto de entrada FastAPI
│   ├── config.py        # Configuración
│   ├── database.py      # Conexión a BD
│   ├── models/          # Modelos SQLAlchemy
│   ├── schemas/         # Schemas Pydantic
│   ├── api/             # Rutas de la API
│   ├── services/        # Lógica de negocio
│   └── utils/           # Utilidades
├── alembic/             # Migraciones
├── seeds/               # Datos iniciales
├── tests/               # Pruebas
├── Dockerfile
└── requirements.txt
```

### Mobile (`mobile/`)

```
mobile/
├── app/                 # Pantallas (Expo Router)
│   ├── (auth)/          # Login, Registro
│   ├── (tabs)/          # Tabs principales
│   └── voting/          # Votaciones
├── components/          # Componentes reutilizables
├── stores/              # Zustand stores
├── services/            # Servicios API
├── hooks/               # Custom hooks
├── types/               # TypeScript types
├── constants/           # Constantes
└── assets/              # Recursos estáticos
```

## Funcionalidades

### Fase 1: Digitalización Histórica
- Captura de recibos con cámara
- Corrección automática de perspectiva
- OCR local con ML Kit
- Extracción de campos estructurados
- Validación y corrección humana
- Procesamiento por lotes

### Fase 2: Portal de Afiliados
- Historial de aportaciones
- Búsqueda por fecha y concepto
- Descarga de comprobantes PDF
- Resumen estadístico personal

### Fase 3: Comunicación Sindical
- Noticias y comunicados
- Notificaciones push
- Calendario de eventos
- Convocatorias a asambleas

### Fase 4: Votaciones Digitales
- Votaciones anónimas y seguras
- Verificación de voto
- Resultados en tiempo real
- Auditoría completa

## Comandos Útiles

```bash
# Backend
docker-compose exec backend python -m seeds.seed_data  # Seed data
docker-compose exec backend alembic upgrade head       # Migraciones
docker-compose exec backend pytest                     # Pruebas

# Mobile
npx expo start              # Iniciar app
npx expo start --clear      # Limpiar caché
npx tsc --noEmit            # Type check

# Docker
docker-compose up -d        # Iniciar servicios
docker-compose down         # Detener servicios
docker-compose logs -f      # Ver logs
```

## Licencia

Uso interno - SUNTUAP
