#!/bin/bash
# =============================================
# SUNTUAP - Script de Instalación Local
# =============================================
# Ejecutar desde la raíz del proyecto: ./scripts/setup-local.sh

set -e

echo "🚀 SUNTUAP - Configuración Local"
echo "================================"

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Verificar prerrequisitos
check_command() {
    if ! command -v $1 &> /dev/null; then
        echo -e "${RED}❌ $1 no está instalado${NC}"
        return 1
    fi
    echo -e "${GREEN}✅ $1 instalado${NC}"
    return 0
}

echo ""
echo "📋 Verificando prerrequisitos..."
echo "--------------------------------"

check_command "python3"
check_command "pip3"
check_command "node"
check_command "npm"
check_command "brew"

# Verificar PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL no detectado${NC}"
    echo "Instalando con Homebrew..."
    brew install postgresql@16
    brew services start postgresql@16
else
    echo -e "${GREEN}✅ PostgreSQL instalado${NC}"
fi

# Verificar Redis
if ! command -v redis-cli &> /dev/null; then
    echo -e "${YELLOW}⚠️  Redis no detectado${NC}"
    echo "Instalando con Homebrew..."
    brew install redis
    brew services start redis
else
    echo -e "${GREEN}✅ Redis instalado${NC}"
fi

echo ""
echo "📦 Configurando Backend..."
echo "--------------------------"

cd backend

# Crear entorno virtual
if [ ! -d "venv" ]; then
    echo "Creando entorno virtual..."
    python3 -m venv venv
fi

# Activar entorno virtual
source venv/bin/activate

# Instalar dependencias
echo "Instalando dependencias Python..."
pip install --upgrade pip
pip install -r requirements.txt

# Crear base de datos
echo "Creando base de datos..."
psql postgres -c "CREATE DATABASE suntuap_db;" 2>/dev/null || echo "Base de datos ya existe"
psql postgres -c "CREATE USER suntuap WITH PASSWORD 'suntuap_secret';" 2>/dev/null || echo "Usuario ya existe"
psql postgres -c "GRANT ALL PRIVILEGES ON DATABASE suntuap_db TO suntuap;" 2>/dev/null || true
psql postgres -c "ALTER USER suntuap CREATEDB;" 2>/dev/null || true

cd ..

echo ""
echo "📱 Configurando Mobile..."
echo "-------------------------"

cd mobile

# Instalar dependencias
echo "Instalando dependencias npm..."
npm install

cd ..

echo ""
echo "✅ ¡Configuración completada!"
echo ""
echo "Para iniciar el proyecto:"
echo ""
echo "  # Terminal 1 - Backend"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  uvicorn app.main:app --reload --port 8000"
echo ""
echo "  # Terminal 2 - Seed Data (opcional)"
echo "  cd backend"
echo "  source venv/bin/activate"
echo "  python -m seeds.seed_data"
echo ""
echo "  # Terminal 3 - App Móvil"
echo "  cd mobile"
echo "  npx expo start"
echo ""
echo "📚 Documentación API: http://localhost:8000/docs"
