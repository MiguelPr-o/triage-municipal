# Brief del Proyecto: Sistema de Triage Inteligente de Reportes Ciudadanos

## 1. Objetivo Medible
Reducir el tiempo de envío del 90% de los reportes ciudadanos de 3 días a un máximo de 4 horas mediante una plataforma web local que recibe reportes multicanal (WhatsApp, Facebook y llamadas telefónicas), los clasifica automáticamente por tipo de servicio, sugiere un nivel de prioridad con equidad territorial y los canaliza a la cuadrilla responsable bajo validación humana.

## 2. Roles de Usuario
1. **Capturista / Operador**: Revisa reportes entrantes, valida o corrige la clasificación y prioridad sugeridas por la IA (especialmente cuando `nivelConfianzaIA < 75%`), registra reportes telefónicos y turna a cuadrilla.
2. **Supervisor de Servicios Públicos**: Audita reportes urgentes, consulta métricas por colonia y tipo de falla, revisa la bitácora de transparencia y administra cuadrillas.
3. **Administrador del Sistema**: Gestiona usuarios, roles, catálogo de colonias (con dato de población) y reglas de prioridad.

## 3. Entidades Principales y Campos
- **ReporteCiudadano**: `id`, `folio`, `canalOrigen` (`WhatsApp` | `Facebook` | `Llamada`), `textoOriginal`, `textoLimpio`, `categoriaSugerida` (`Bache` | `Fuga de agua` | `Alumbrado público` | `Acumulación de basura` | `Drenaje colapsado`), `categoriaFinal`, `nivelConfianzaIA` (0-100), `requiereRevisionManual` (boolean), `prioridadSugerida` (`Alta` | `Media` | `Baja`), `prioridadFinal`, `motivoPrioridad`, `coloniaId`, `direccionReferencia`, `fotoUrl` (opcional, solo consulta en Fase 1), `estatus` (`Recibido` | `En revisión` | `Turnado` | `En atención` | `Resuelto`), `cuadrillaAsignadaId`, `fechaCreacion`, `fechaTurnado`.
- **Colonia**: `id`, `nombre`, `poblacion`, `zona`, `indiceConectividad` (`Alto` | `Medio` | `Bajo`).
- **Cuadrilla**: `id`, `nombre`, `especialidad` (las 5 categorías), `responsable`, `activa` (boolean), `reportesActivos`.
- **RegistroBitacora (Inalterable)**: `id`, `reporteId`, `folioReporte`, `accion` (`Creación` | `Clasificación IA` | `Cambio de prioridad` | `Corrección manual` | `Turnado` | `Cambio de estatus`), `valorAnterior`, `valorNuevo`, `motivo`, `usuarioNombre`, `timestamp`.
- **Usuario**: `id`, `nombre`, `correo`, `rol` (`Capturista` | `Supervisor` | `Admin`), `activo`.

## 4. Reglas de Negocio Clave
1. **Supervisión humana obligatoria (Human-in-the-loop)**: La IA sugiere categoría y prioridad, pero el personal operativo valida y conserva la decisión final antes de turnar.
2. **Umbral de baja confianza IA**: Si `nivelConfianzaIA < 75`, `requiereRevisionManual = true` y se alerta visualmente en la bandeja del capturista.
3. **Equidad territorial (anti-sesgo por brecha digital)**: La prioridad no depende solo del volumen de reportes por colonia; pondera la gravedad de la falla (fugas de agua y drenajes colapsados tienen prioridad Alta por defecto) junto con la población e índice de conectividad de la colonia.
4. **Bitácora inalterable (Transparencia)**: Cada acción sobre un reporte genera un registro automático en `RegistroBitacora` con fecha/hora, usuario y motivo. No existen métodos ni botones para editar o eliminar registros históricos.
5. **Fotografías adjuntas (Alcance Fase 1)**: Se almacenan y visualizan localmente como referencia visual; no se procesan con visión artificial en esta versión.
6. **Base de datos local y dependencias gratuitas**: Todo el sistema opera de forma 100% local utilizando una base de datos local (como `IndexedDB` / `Dexie` en el navegador o motor local equivalente) para almacenar reportes, catálogos y la bitácora inalterable con persistencia ante recargas y latencia simulada para apreciar estados de carga. Se permiten dependencias gratuitas y de código abierto cuando sean necesarias (previa aprobación del Orquestador), sin requerir servidor remoto ni API externa.

## 5. Pantallas Requeridas
1. **Inicio de Sesión** (`/login`)
2. **Bandeja Unificada de Triage y Detalle de Reporte** (`/bandeja`)
3. **Registro Manual de Llamada Telefónica** (`/bandeja/nuevo-telefonico`)
4. **Bitácora de Transparencia e Historial** (`/bitacora`)
5. **Tablero de Métricas y Equidad Territorial** (`/metricas`)
6. **Gestión de Cuadrillas y Colonias** (`/catalogos`)