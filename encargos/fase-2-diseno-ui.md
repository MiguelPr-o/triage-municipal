# Encargo — Fase 2: Agente Diseño UI

## Validación de Fase 1
- `npm run build` compila sin errores ni warnings de tipos.
- Entidades, reglas y contratos exportados en `src/dominio`.
- Persistencia local (Dexie) y bitácora operativa.
- Contenedor de composición conectado a BD local.

## Objetivo
Entregar identidad visual y catálogo de componentes reutilizables responsive, con estados de carga/vacío/error, para que los agentes de Fase 3 construyan pantallas sin lógica de negocio.

## Territorio asignado
`src/presentacion/ui/`, `src/styles/`, `index.html`, `tailwind.config.*`.

## Qué construir
1. Configurar `Plus Jakarta Sans` y `Material Symbols Outlined` en `index.html`.
2. Tokens de color institucionales de alto contraste y animaciones en Tailwind.
3. Aplicar skill `ui-ux-pro-max` para jerarquía tipográfica, espaciados y microinteracciones.
4. Catálogo de componentes en `src/presentacion/ui/`:
   - `AppShell` (barra lateral colapsable + cabecera usuario/rol).
   - Controles: `Boton`, `CampoTexto`, `AreaTexto`, `Selector`, `Interruptor`, `Modal`, `PanelLateral` (Drawer).
   - Datos: `Tabla`, `Paginacion`, `TarjetaKPI`, `LineaTiempoBitacora`.
   - Dominio visual: `BadgePrioridad`, `BadgeCanal`, `IndicadorConfianzaIA` (alerta visual cuando `< 75%`).
   - Estados: `EstadoCarga` (skeletons), `EstadoVacio`, `EstadoError` con reintento.
5. Documentar props y uso en `src/presentacion/ui/README.md`.

## Qué contrato consume
- Proyecto base compilando (Fase 1).
- Contratos/tipos de dominio para tipar variantes (prioridades, canales, estatus) desde `src/dominio`.

## Qué contrato/rutas publica
- Catálogo de componentes reutilizables exportados desde `src/presentacion/ui/`.
- Guía de uso (`README.md`) para los agentes de Fase 3.

## Cómo se verifica
- [ ] Proyecto compila sin errores de CSS/TypeScript.
- [ ] Componentes responsive con estados de carga, vacío y error.
- [ ] Documentación del catálogo entregada al Orquestador.
- [ ] Cero elementos nativos sin estilizar (`<select>`, `<button>`, `<input>`).

## Restricciones
- No lógica de negocio, casos de uso ni acceso a repositorios.
- No modificar archivos fuera del territorio asignado.