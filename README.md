# AulaSync

Base del proyecto MVP offline-first para docentes con sincronización por lotes.

- Backend: Laravel 11 (API REST stateless + Sanctum) con Postgres
- Frontend: React + Vite + TypeScript (PWA + Dexie)
- Infra: Neon (Postgres), Render (API), Netlify (frontend)

## Requisitos
- Node 18+
- Docker (opcional para desarrollo)
- PHP 8.2+ y Composer (solo si quieres levantar backend sin Docker)

## Variables de entorno clave
- Frontend: `VITE_API_URL` (ej: `http://localhost:8000` o URL de Render)
- Backend: conexión Postgres (Neon/Render) vía `DB_*` y `DB_SSLMODE` (`require` en producción)

## Desarrollo local (con Docker recomendado)
1. Copia `backend/overlay/.env.example` como `.env` dentro del contenedor en el primer arranque (el Dockerfile lo soporta).
2. Levanta base de datos y pgAdmin (opcional):
   - `docker compose up -d` (usa Postgres 16 y pgAdmin)
3. Backend (Docker):
   - `cd backend`
   - `docker build -t aulasync-api .`
   - `docker run --name aulasync-api --env-file overlay/.env.example -p 8000:8000 --network host aulasync-api`
   - Esto construye Laravel dentro del contenedor, instala deps y aplica el overlay (rutas, migraciones, seed, etc.).
4. Frontend:
   - `cd frontend`
   - `npm i`
   - Crea `.env` con `VITE_API_URL=http://localhost:8000`
   - `npm run dev`

## Alternativa: Backend sin Docker (Composer local)
1. `cd backend`
2. `powershell ./setup.ps1` (Windows) o `bash ./setup.sh` (Linux/Mac)
   - Crea proyecto Laravel, instala dependencias y aplica overlay.
3. `php artisan migrate --seed`
4. `php artisan serve` (expone en `http://localhost:8000`)

## Despliegue
- Base de datos: Neon (Postgres). Copia cadena SSL y usa `DB_SSLMODE=require`.
- API: Render (PHP 8.2). Variables `DB_*`, `SANCTUM_*`, `APP_KEY`, `APP_ENV=production`, `APP_URL`.
- Frontend: Netlify. Variable `VITE_API_URL` apuntando a Render.

## Comandos útiles
- Frontend: `npm run build`, `npm test`
- Backend (en contenedor): `php artisan test` (Pest), `./vendor/bin/pint`

## Estructura
- `/backend` (Laravel API, overlay + Dockerfile)
- `/frontend` (Vite React TS PWA)
- `/docs` (ADRs, OpenAPI)
- `docker-compose.yml` (Postgres dev, pgAdmin opcional)

