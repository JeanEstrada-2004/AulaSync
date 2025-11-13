# ADR-03: Sync por lotes prioritaria

## Contexto
Necesitamos sincronizar cambios acumulados desde múltiples dispositivos de forma eficiente.

## Decisión
Diseñar un endpoint `/sync/batch` que reciba una lista de operaciones con idempotencia por `(device_id, op_id)` y políticas de resolución de conflictos (docente gana / timestamp más reciente para Grade).

## Alternativas
- Sync item a item: más roundtrips, más lento.
- CRDTs: potencia, pero complejidad innecesaria para MVP.

## Consecuencias
- Implementación de outbox y consolidación en backend.
- Métricas y resúmenes derivados por lote.

