# ADR-04: API REST (Laravel)

## Contexto
El equipo domina PHP/Laravel; ecosistema maduro, Sanctum, CORS, seeds, tests.

## Decisión
Implementar API REST stateless en Laravel 11 con Sanctum y Postgres.

## Alternativas
- Node/NestJS: viable, pero menor inercia del equipo.
- Django: viable, curva distinta.

## Consecuencias
- Velocidad de entrega alta.
- Despliegue sencillo en Render + Neon.

