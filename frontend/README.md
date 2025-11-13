# Frontend (React + Vite + TS + PWA)

PWA offline-first con Dexie/IndexedDB, React Query, Tailwind, y sincronización por lotes.

## Setup
1. `npm i`
2. Crea `.env` con `VITE_API_URL=http://localhost:8000`
3. `npm run dev`

## Build
`npm run build` (salida en `dist/`)

## PWA
`vite-plugin-pwa` genera el Service Worker y precarga recursos. Caché runtime para `/api/*` con NetworkFirst.

## Despliegue Netlify
- Build command: `vite build`
- Publish: `dist/`
- Env: `VITE_API_URL` apuntando a la API en Render.

