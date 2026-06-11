# =============================================
# SUNTUAP - Desarrollo Local (sin Docker)
# =============================================

## Prerrequisitos

Instalar con Homebrew:

```bash
# Python 3.12
brew install python@3.12

# PostgreSQL 16
brew install postgresql@16
brew services start postgresql@16

# Redis
brew install redis
brew services start redis

# Node.js 20
brew install node@20
```

## Instalación Rápida

```bash
cd /Users/dou1013/Desktop/SUNTUAP
./scripts/setup-local.sh
```

## Instalación Paso a Paso

### 1. Configurar Base de Datos

```bash
# Crear usuario y base de datos
psql postgres << EOF
CREATE USER suntuap WITH PASSWORD 'suntuap_secret';
CREATE DATABASE suntuap_db OWNER suntuap;
GRANT ALL PRIVILEGES ON DATABASE suntuap_db TO suntuap;
ALTER USER suntuap CREATEDB;
EOF
```

### 2. Configurar Backend

```bash
cd backend

# Crear entorno virtual
python3 -m venv venv
source venv/bin/activate

# Instalar dependencias
pip install --upgrade pip
pip install -r requirements.txt

# Ejecutar seed data (datos de prueba)
python -m seeds.seed_data

# Iniciar servidor
uvicorn app.main:app --reload --port 8000
```

### 3. Configurar App Móvil

```bash
cd mobile

# Instalar dependencias
npm install

# Iniciar app
npx expo start
```

## Usuarios de Prueba

| Email | Contraseña | Rol |
|-------|-----------|-----|
| admin@suntuap.org | Admin123! | Administrador |
| operador@suntuap.org | Operador123! | Operador |
| afiliado1@suntuap.org | Afiliado123! | Afiliado |
| auditor@suntuap.org | Auditor123! | Auditor |

## Endpoints Principales

| Método | URL | Descripción |
|--------|-----|-------------|
| GET | http://localhost:8000 | Health check |
| POST | http://localhost:8000/api/auth/login | Login |
| POST | http://localhost:8000/api/auth/register | Registro |
| GET | http://localhost:8000/docs | Swagger UI |

## Comandos Útiles

```bash
# Backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload          # Servidor con hot-reload
python -m seeds.seed_data              # Seed data
python -m pytest                       # Ejecutar pruebas

# Mobile
cd mobile
npx expo start                         # Iniciar app
npx expo start --clear                 # Limpiar caché
npx tsc --noEmit                       # Type check
```

## Solución de Problemas

### PostgreSQL no inicia
```bash
brew services restart postgresql@16
```

### Redis no inicia
```bash
brew services restart redis
```

### Error de conexión a BD
```bash
# Verificar que PostgreSQL esté corriendo
pg_isready

# Reiniciar servicio
brew services restart postgresql@16
```

### Puerto 8000 en uso
```bash
# Matar proceso en puerto 8000
lsof -ti:8000 | xargs kill -9
```
