# Encargo — Fase 1: Agente Arquitecto

## Objetivo
Crear el proyecto base React + Vite + Tailwind con arquitectura limpia, entidades y reglas de dominio, contratos de repositorio, casos de uso, base de datos local con latencia simulada y contenedor de composición, de modo que compile y permita a los agentes de Fase 3 trabajar en paralelo.

## Territorio asignado
`src/dominio/`, `src/aplicacion/`, `src/infraestructura/`, `src/composicion/`.

## Qué construir
1. Inicializar proyecto React (latest) + Vite (latest) + Tailwind (latest). Configurar fuente `Plus Jakarta Sans` y iconos Material Symbols.
2. Estructura por capas: `src/dominio`, `src/aplicacion`, `src/infraestructura`, `src/presentacion` (placeholder vacío), `src/composicion`.
3. Entidades: `ReporteCiudadano`, `Colonia`, `Cuadrilla`, `RegistroBitacora`, `Usuario` con funciones puras de normalización.
4. Reglas de negocio:
   - Validación por campo (obligatorio, formato, longitud min/max tras `trim()`).
   - Si `nivelConfianzaIA < 75`, `requiereRevisionManual = true`.
   - Prioridad sin sesgo: ponderar gravedad de falla + población de colonia (fugas y drenajes colapsados = Alta por defecto).
   - `RegistroBitacora` solo expone `listar` y `registrar` (prohibido `actualizar`/`eliminar`).
5. Errores de negocio: base + `ErrorValidacion`, `ErrorAutenticacion`, `ErrorNoEncontrado`, `ErrorPermisos`.
6. Contratos de repositorio con entradas/salidas `{ items, total }`, búsqueda, filtros y paginación.
7. Casos de uso: login, clasificar/validar reporte, turnar, registrar llamada telefónica, consultar bitácora, métricas, CRUD de catálogos; cada uno valida con dominio y registra en `RegistroBitacora`.
8. Base de datos local (IndexedDB/Dexie o equivalente) con persistencia real ante recargas, latencia artificial, datos iniciales realistas en español y motor NLP mock de clasificación/confianza.
9. Contenedor de composición que entrega casos de uso conectados a la base de datos local según `VITE_DATA_SOURCE`.

## Qué contrato consume
- `BRIEF.md`: entidades, roles y reglas de negocio.
- Endpoints REST propuestos para backend Python/PostgreSQL (referencia, no implementación remota en Fase 1).

## Qué contrato/rutas publica
- Interfaces de repositorio exportadas desde `src/dominio/` (contratos) consumidas por `src/aplicacion/`.
- Casos de uso exportados desde `src/aplicacion/` consumidos por capa de presentación (Fase 3).
- Contenedor de composición exportado desde `src/composicion/`.
- Tipos/entidades normalizadas compartidas.

## Cómo se verifica
- [ ] `npm run build` compila sin errores ni warnings de tipos.
- [ ] Todas las entidades, reglas de campo y contratos documentados y exportados.
- [ ] La simulación persiste cambios tras recargar el navegador y genera registros en bitácora.
- [ ] Ningún agente de Fase 3 puede iniciar hasta cumplir estos criterios.

## Restricciones
- No modificar archivos fuera de territorio asignado.
- Un archivo, un solo rol.
- Dependencias gratuitas/open-source solo con aprobación del Orquestador.