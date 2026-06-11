#!/bin/bash
# =============================================
# SUNTUAP - Iniciar App Móvil
# =============================================

cd "$(dirname "$0")/../mobile"

if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

echo "📱 Iniciando App SUNTUAP..."
npx expo start
