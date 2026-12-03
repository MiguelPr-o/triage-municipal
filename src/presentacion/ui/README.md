# Catálogo de Componentes UI

Componentes reutilizables para pantallas de Triage Municipal. Importar desde `src/presentacion/ui`.

## Layout
- `AppShell` — barra lateral colapsable + cabecera usuario/rol. Props: `children`, `titulo`, `usuario`, `onCerrarSesion`, `kpis`.
  - El menú se filtra por permisos: los elementos con `roles` solo se muestran si `usuario.rol` está incluido. Sin `usuario`, esos elementos se ocultan.
  - El enlace activo se resalta y expone `aria-current="page"`.

## Navegación y permisos
- `ElementoNav` — tipo de entrada del menú: `{ ruta, etiqueta, icono, roles? }`. Si `roles` se omite, la entrada es visible para todos los roles.
- `NAV_ITEMS` — catálogo de entradas del menú lateral.
- `tienePermisoNav(item, rol)` — comprueba si el rol activo puede ver una entrada.
- «Gestión de usuarios» (`#/usuarios`, icono `manage_accounts`) lleva `roles: ['Admin']`: Capturista y Supervisor no la ven.

> Nota: la ruta `#/usuarios` debe registrarse en `App.tsx` con `<RutaProtegida roles={['Admin']}>`; la definición de rutas está fuera del territorio `ui`.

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
