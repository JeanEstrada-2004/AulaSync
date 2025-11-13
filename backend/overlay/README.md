# Backend (Laravel API)

API REST stateless con Sanctum y Postgres para AulaSync.

## Instalación local (Composer)
1. `composer create-project laravel/laravel .`
2. `composer require laravel/sanctum fruitcake/laravel-cors ramsey/uuid`
3. `composer require --dev pestphp/pest laravel/pint`
4. `php artisan vendor:publish --provider="Laravel\\Sanctum\\SanctumServiceProvider" --force`
5. Copia el contenido de `overlay/` dentro del proyecto (`rsync -av overlay/ ./`)
6. Configura `.env` (usa `overlay/.env.example` como base)
7. `php artisan migrate --seed`
8. `php artisan serve`

## Despliegue en Render
- Usa `render.yaml` (servicio Docker). Variables: `DB_*`, `DB_SSLMODE=require`, `APP_KEY`, `APP_ENV=production`, `APP_URL`.
- Comando de inicio: migra (`php artisan migrate --force`) y sirve la app.

## Notas
- CORS abierto al dominio de frontend (`FRONTEND_URL`).
- En producción con Neon+Render usa `DB_SSLMODE=require`.

