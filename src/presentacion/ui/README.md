# Catálogo de Componentes UI

Componentes reutilizables para pantallas de Triage Municipal. Importar desde `src/presentacion/ui`.

## Layout
- `AppShell` — barra lateral colapsable + cabecera usuario/rol. Props: `children`, `titulo`.

## Controles
- `Boton` — variante primario/secundario/peligro/fantasma.
- `CampoTexto`, `AreaTexto`, `Selector`, `Interruptor`.
- `Modal`, `PanelLateral` (Drawer).

## Datos
- `Tabla`, `Paginacion`, `TarjetaKPI`, `LineaTiempoBitacora`.

## Dominio visual
- `BadgePrioridad`, `BadgeCanal`, `IndicadorConfianzaIA` (alerta si <75%).

## Estados
- `EstadoCarga`, `EstadoVacio`, `EstadoError` (con reintento).

Todos responsive y en español. Cero elementos nativos sin estilizar.
