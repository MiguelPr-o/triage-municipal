# Brief del Sistema: Triage Municipal Inteligente

## 1. Objetivo y Alcance
Aplicación web local-first desarrollada con TypeScript, Vite y base de datos local en navegador (IndexedDB / Dexie) para recibir, priorizar, asignar y dar seguimiento a reportes ciudadanos de servicios públicos municipales, manteniendo un registro auditable en la bitácora de transparencia.

## 2. Roles de Usuario y Control de Acceso
El sistema debe contar con gestión explícita de roles de usuario y validación de permisos tanto en la interfaz como en los casos de uso:
- **Administrador:** Acceso total a bandeja, captura de reportes, asignación de cuadrillas, cierre/resolución, gestión de catálogos, bitácora y métricas.
- **Operador / Capturista:** Puede registrar nuevos reportes (incluyendo captura telefónica), consultar la bandeja y apoyar en el seguimiento según reglas definidas.
- **Coordinador / Cuadrilla:** Puede consultar reportes asignados, actualizar avance o marcar como resuelto con evidencia/observaciones, sin modificar catálogos maestros.
- *(Nota: Si un rol no tiene permiso para una acción, el control debe mostrarse deshabilitado o restringido con mensaje claro, y el caso de uso debe rechazar la operación no autorizada).*

## 3. Reglas de Negocio Críticas
1. **Sincronización de selectores (`<select>`):** Todo selector con opción predeterminada (como asignación de cuadrillas o especialidad/rol en catálogos) debe mantener su estado en React sincronizado con el valor real (`id` o clave) de la opción seleccionada desde el primer render o carga de datos, para que guardar sin cambiar manualmente la opción predeterminada sea válido.
2. **Ciclo de vida y estado `Resuelto`:**
   - Debe existir una vía clara y funcional para cambiar el estado de un reporte a `Resuelto` (verificando prerequisitos definidos por el dominio, como cuadrilla asignada si aplica).
   - Una vez que un reporte queda en estado `Resuelto`, su edición, reasignación de cuadrilla o modificación de datos base debe quedar bloqueada tanto en la UI (modo solo lectura / controles deshabilitados o bloqueados) como en la capa de dominio/casos de uso.
3. **Bitácora de transparencia:** Cada alta de reporte, asignación de cuadrilla, cambio de estado o acción relevante debe quedar asentada con fecha, actor/rol y detalle.
4. **Datos semilla:** Al iniciar con la base local vacía, el sistema debe cargar datos de prueba realistas (reportes de distintas categorías y prioridades, colonias, cuadrillas y eventos de bitácora) para que las vistas sean útiles desde el primer acceso.

## 4. Pantallas y Estándares de Interfaz
- **Layout único:** Debe existir un solo menú de navegación principal. Ninguna vista secundaria (como Bitácora de Transparencia) debe duplicar el menú ni el encabezado global.
- **Espaciado y legibilidad:** Aplicar separación consistente (`gap`, `padding`, `space-y`) entre tarjetas, filtros, formularios y tablas para evitar elementos encimados o pegados.
- **Módulos esperados:**
  - Acceso / Selección de rol o sesión local.
  - Bandeja de reportes con filtros, detalle, asignación de cuadrilla y cambio de estado.
  - Nuevo reporte (incluyendo flujo de reporte telefónico).
  - Catálogos (colonias, cuadrillas, categorías/roles) con formularios validados.
  - Bitácora de transparencia filtrable.
  - Métricas / resumen operativo.

## 5. Criterios de Aceptación
- Crear un reporte desde el formulario funciona y aparece en la bandeja y bitácora.
- Asignar la primera cuadrilla predeterminada sin tocar el desplegable guarda correctamente.
- Guardar en Catálogos dejando el valor predeterminado (ej. "Baches") guarda sin error de campo obligatorio.
- Cambiar un reporte a `Resuelto` funciona y, tras ello, el reporte no permite editarse.
- Cada rol respeta sus permisos en la interfaz y en la lógica.
- `npm run build` finaliza con 0 errores de TypeScript ni de compilación.
