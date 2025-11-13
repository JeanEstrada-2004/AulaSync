#!/usr/bin/env bash
set -euo pipefail

if ! command -v composer >/dev/null 2>&1; then
  echo "Composer no encontrado. Instálalo para continuar." >&2
  exit 1
fi

composer create-project laravel/laravel . --no-interaction --prefer-dist
composer require laravel/sanctum fruitcake/laravel-cors ramsey/uuid
composer require --dev pestphp/pest laravel/pint
php artisan vendor:publish --provider="Laravel\\Sanctum\\SanctumServiceProvider" --force || true

rsync -av overlay/ ./

php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan key:generate
echo "Listo. Ejecuta: php artisan migrate --seed && php artisan serve"

