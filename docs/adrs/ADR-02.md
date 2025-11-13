# ADR-02: PWA + IndexedDB (offline)

## Contexto
Los docentes requieren operar sin conexión y sincronizar cuando sea posible.

## Decisión
Frontend como PWA con almacenamiento local Dexie/IndexedDB para datos y outbox de operaciones.

## Alternativas
- Solo online: inutilizable en campo.
- Cache-only: no permite escritura/desincronizada.

## Consecuencias
- Complejidad de colas y resolución de conflictos en sync.
- Experiencia robusta offline-first.

