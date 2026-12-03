# Brief Maestro: Triage Municipal Inteligente

## 1. Propósito, Contexto y Arquitectura Local-First
Aplicación web **local-first** desarrollada con **React**, **Vite** y **Tailwind CSS** (fuente `Plus Jakarta Sans`, iconos `Material Symbols Outlined`, skill `ui-ux-pro-max`) para la Dirección de Servicios Públicos de un municipio (~160,000 habitantes, ~400 reportes semanales por WhatsApp, Facebook y llamadas telefónicas).
- **Supervisión humana obligatoria (Human-in-the-loop):** La IA clasifica, calcula prioridad y estima un porcentaje de confianza, pero el personal operativo valida y conserva la decisión final.
- **Persistencia local real:** Debe funcionar de forma autónoma con base de datos local en navegador (IndexedDB / Dexie o persistencia local equivalente con recarga real), cargando **datos semilla realistas al iniciar** (al menos 15 reportes variados con distintos estatus incluyendo `Resuelto`, prioridades, porcentajes de confianza IA, colonias, cuadrillas, usuarios y eventos de bitácora).

## 2. Entidades y Campos Exactos del Sistema

### 2.1 `ReporteCiudadano`
- `id`: `string` — Identificador único.
- `folio`: `string` — Código único legible (ej. `TM-2026-0001`), generado automáticamente al crear.
- `titulo`: `string` — Resumen breve o asunto del reporte (obligatorio).
- `textoOriginal`: `string` — Descripción detallada enviada por el ciudadano o dictada en llamada (obligatorio).
- `categoriaSugerida`: `string` — Categoría propuesta por la IA (`Bache`, `Fuga de agua`, `Alumbrado público`, `Acumulación de basura`, `Drenaje colapsado`).
- `categoriaFinal`: `string` — Categoría confirmada o corregida por el operador/supervisor (obligatorio).
- `prioridadSugerida`: `'Alta' | 'Media' | 'Baja'` — Prioridad propuesta por el motor de triage.
- `prioridadFinal`: `'Alta' | 'Media' | 'Baja'` — Prioridad vigente del reporte.
- `nivelConfianzaIA`: `number` — Porcentaje de `0` a `100` (ej. `74`) que indica la solidez de la clasificación automática.
- `requiereRevisionManual`: `boolean` — `true` automáticamente si `nivelConfianzaIA < 75`.
- `motivoPrioridad`: `string` — Explicación clara de los criterios ponderados (gravedad de falla, población e índice de conectividad de la colonia, palabras clave/completitud y evidencia).
- `factoresConfianza`: `string[]` — Lista de criterios evaluados para explicar por qué tiene ese porcentaje de confianza IA (ej. longitud y claridad de descripción, coincidencia con categoría, colonia definida, evidencia adjunta, canal de entrada).
- `canalOrigen`: `'WhatsApp' | 'Facebook' | 'Llamada'` — Canal de ingreso del reporte.
- `estatus`: `'Pendiente' | 'En atencion' | 'Resuelto'` — Estado actual del ciclo de vida.
- `coloniaId`: `string` — ID de la colonia asociada.
- `coloniaNombre`: `string` — Nombre de la colonia (obligatorio).
- `referenciaUbicacion`: `string` — Calle, cruce o referencia adicional.
- `ciudadanoNombre`: `string` — Nombre de quien reporta.
- `ciudadanoContacto`: `string` — Teléfono o identificador de contacto.
- `fotoUrl`: `string | null` — Imagen/evidencia adjunta (opcional).
- `cuadrillaId`: `string | null` — ID de la cuadrilla asignada.
- `cuadrillaNombre`: `string | null` — Nombre de la cuadrilla asignada.
- `motivoAjusteIA`: `string | null` — Justificación obligatoria si se modifica categoría o prioridad sugerida por la IA.
- `notasResolucion`: `string | null` — Observaciones o cierre al marcar como `Resuelto`.
- `bloqueadoEdicion`: `boolean` — `true` cuando `estatus === 'Resuelto'` (impide editar datos base, reasignar o alterar el reporte resuelto).
- `fechaCreacion`: `string` — Fecha/hora ISO de creación (para ordenar siempre los más recientes primero por defecto).
- `fechaActualizacion`: `string` — Fecha/hora ISO del último movimiento.

### 2.2 `Usuario`
- `id`: `string` — Identificador único.
- `nombre`: `string` — Nombre completo (obligatorio).
- `correo`: `string` — Correo o usuario de acceso (obligatorio).
- `rol`: `'Capturista' | 'Supervisor' | 'Admin'` — Rol asignado (obligatorio).
- `activo`: `boolean` — Estado de habilitación del usuario.
- `area`: `string` — Área o turno asignado.

### 2.3 `Cuadrilla`
- `id`: `string` — Identificador único.
- `nombre`: `string` — Nombre de la cuadrilla (obligatorio).
- `especialidad`: `'Bache' | 'Fuga de agua' | 'Alumbrado público' | 'Acumulación de basura' | 'Drenaje colapsado'` — Especialidad operativa (obligatorio).
- `responsable`: `string` — Nombre del encargado o jefe de cuadrilla (obligatorio).
- `zonaCobertura`: `string` — Zona o colonias cubiertas.
- `activa`: `boolean` — Disponibilidad operativa.

### 2.4 `Colonia`
- `id`: `string` — Identificador único.
- `nombre`: `string` — Nombre de la colonia (obligatorio).
- `zona`: `string` — Sector o zona municipal (obligatorio).
- `poblacion`: `number` — Número de habitantes (obligatorio, `> 0`).
- `indiceConectividad`: `number` — Valor de `0` a `100` (obligatorio; ayuda a detectar zonas con menor acceso digital para evitar sesgo).
- `nivelMarginacion`: `'Baja' | 'Media' | 'Alta'` — Factor territorial complementario.

### 2.5 `RegistroBitacora`
- `id`: `string` — Identificador único.
- `fechaHora`: `string` — Marca de tiempo ISO.
- `folioReporte`: `string` — Folio del reporte afectado (o identificador de catálogo/usuario si aplica).
- `tipoAccion`: `'Clasificacion IA' | 'Correccion manual' | 'Turnado' | 'Cambio estatus' | 'Resolucion' | 'Alta reporte' | 'Catalogo' | 'Usuario'` — Tipo de evento.
- `actor`: `string` — Nombre del funcionario o `'Sistema IA'`.
- `rolActor`: `string` — Rol del actor o `'Motor IA'`.
- `valorAnterior`: `string` — Estado/valor previo.
- `valorNuevo`: `string` — Estado/valor resultante.
- `motivo`: `string` — Motivo o justificación registrada.

## 3. Roles y Matriz de Permisos
- **`Capturista`**: Consulta bandeja de triage, busca folios, registra nuevos reportes (incluyendo alta telefónica), valida/corrige sugerencias IA y turna a cuadrilla. **No** gestiona usuarios, **no** ve el apartado de Gestión de usuarios en el menú y **no** administra catálogos críticos.
- **`Supervisor`**: Todo lo del `Capturista` + puede cambiar estatus / marcar como `Resuelto`, consultar bitácora completa, ver métricas de equidad territorial y gestionar cuadrillas. **No** gestiona usuarios ni ve el apartado de Gestión de usuarios en el menú.
- **`Admin`**: Acceso completo a todo el sistema, incluyendo gestión de colonias, cuadrillas, métricas, bitácora y **Gestión de usuarios**.

**Regla estricta de visibilidad:** Si el rol activo **no** tiene permiso de gestión de usuarios (`Capturista` o `Supervisor`), el enlace/apartado **Gestión de usuarios** **no debe aparecer** en el menú de navegación y su ruta debe denegar el acceso directo.

## 4. Reglas de Negocio Obligatorias
1. **Sincronización de selectores (`<select>` / `Selector`):** Todo selector con opción predeterminada (como asignar cuadrilla en bandeja o elegir especialidad/rol en catálogos, por ejemplo `Bache` o `Baches`) debe sincronizar su estado en React con el valor/ID real desde el inicio o cuando carguen las opciones. Guardar sin abrir o tocar el desplegable debe considerarse válido.
2. **Cambio a `Resuelto` y bloqueo posterior:** Debe existir una acción o estado claro para pasar un reporte a `Resuelto`. Una vez que un reporte está en estatus `Resuelto`, `bloqueadoEdicion` es `true`: se muestra en modo solo lectura con aviso claro y queda **prohibido editar** sus campos, reasignar cuadrilla o modificarlo desde la interfaz o los casos de uso.
3. **Búsqueda y orden de folios:** Los reportes se ordenan por defecto de más recientes a más antiguos (`fechaCreacion` descendente). La búsqueda por folio admite coincidencias parciales, ignora mayúsculas/minúsculas y tolera guiones/espacios. Al crear un reporte, se muestra claramente su folio generado con opción de copiar o filtrar rápido.
4. **Confianza IA explicable:** Cada reporte muestra su `nivelConfianzaIA` (ej. `74%`) y el detalle de `factoresConfianza` + `motivoPrioridad` para justificar por qué recibió ese porcentaje y prioridad.
5. **Layout único y espaciado:** Debe existir un solo menú de navegación en el layout principal. Prohibido duplicar menús en Bitácora de Transparencia (`/bitacora`) u otras vistas. Usar espaciado consistente (`space-y-6`, `gap-4` / `gap-6`, `p-4` / `p-6`) para evitar elementos pegados o encimados.
6. **Bitácora inalterable:** `RegistroBitacora` es estrictamente de solo lectura (`listar` y `registrar`; prohibido editar o eliminar registros).

## 5. Criterios de Aceptación
- [ ] Todos los campos de la sección 2 existen y son coherentes entre dominio, persistencia, formularios y vistas.
- [ ] Base local con datos semilla realistas y persistencia real tras recargar.
- [ ] Crear reporte telefónico genera folio, aparece arriba en la bandeja y se registra en bitácora.
- [ ] Asignar cuadrilla o guardar en catálogos dejando la opción predeterminada funciona sin marcar error.
- [ ] Cambiar a `Resuelto` funciona y bloquea la edición posterior del reporte.
- [ ] El apartado de Gestión de usuarios se oculta en el menú cuando el rol no tiene permiso.
- [ ] Sin menús duplicados en Bitácora y con espaciado limpio en todas las vistas.
- [ ] `npm run build` finaliza sin errores.