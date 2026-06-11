.PHONY: setup start-backend start-mobile seed test lint clean help

# Variables
BACKEND_DIR = backend
MOBILE_DIR = mobile

help: ## Mostrar esta ayuda
	@echo "SUNTUAP - Comandos disponibles:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Configurar entorno local completo
	./scripts/setup-local.sh

start-backend: ## Iniciar servidor backend
	./scripts/start-backend.sh

start-mobile: ## Iniciar app móvil
	./scripts/start-mobile.sh

seed: ## Ejecutar seed data (datos de prueba)
	./scripts/seed.sh

test: ## Ejecutar pruebas del backend
	cd $(BACKEND_DIR) && source venv/bin/activate && python -m pytest

lint: ## Verificar código con linter
	cd $(BACKEND_DIR) && source venv/bin/activate && ruff check .

clean: ## Limpiar archivos temporales
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	rm -rf $(BACKEND_DIR)/.pytest_cache
