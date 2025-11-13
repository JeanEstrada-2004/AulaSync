Param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Assert-Command($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
    Write-Error "No se encontró $name. Instálalo para continuar."; exit 1
  }
}

Assert-Command composer

composer create-project laravel/laravel . --no-interaction --prefer-dist
composer require laravel/sanctum fruitcake/laravel-cors ramsey/uuid
composer require --dev pestphp/pest laravel/pint
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force | Out-Null

# Copiar overlay
robocopy overlay . /E /NFL /NDL /NJH /NJS | Out-Null

if (-not (Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
Write-Host "Listo. Ejecuta: php artisan migrate --seed; php artisan serve"

