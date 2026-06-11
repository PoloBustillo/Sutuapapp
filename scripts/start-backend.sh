#!/bin/bash
# =============================================
# SUNTUAP - Iniciar Backend
# =============================================

cd "$(dirname "$0")/../backend"

# Activar entorno virtual
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "❌ Entorno virtual no encontrado. Ejecuta: ./scripts/setup-local.sh"
    exit 1
fi

echo "🚀 Iniciando Backend SUNTUAP..."
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
