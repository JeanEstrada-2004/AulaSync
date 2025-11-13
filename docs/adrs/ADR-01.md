# ADR-01: Monolito modular (MVP)

## Contexto
Necesitamos entregar un MVP rápidamente con bajo costo operativo y simplicidad de despliegue.

## Decisión
Usar un monolito modular en Laravel para el backend. Un solo servicio expone API REST y encapsula módulos (auth, sync, reportes).

## Alternativas
- Microservicios: complejidad alta para el alcance actual.
- Serverless: frío/latencia y coordinación de despliegue.

## Consecuencias
- Simplicidad de desarrollo y despliegue.
- Evolución hacia módulos/límites claros si se escala.

