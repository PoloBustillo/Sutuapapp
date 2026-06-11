#!/bin/bash
# =============================================
# SUNTUAP - Ejecutar Seed Data
# =============================================

cd "$(dirname "$0")/../backend"

# Activar entorno virtual
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "❌ Entorno virtual no encontrado. Ejecuta: ./scripts/setup-local.sh"
    exit 1
fi

echo "🌱 Ejecutando seed data..."
python -m seeds.seed_data
