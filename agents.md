# Reglas Globales del Proyecto — Triage Municipal Inteligente

## Idioma y Contexto
- Toda la interfaz de usuario, mensajes de error, etiquetas, catálogos, explicaciones de confianza IA y reportes deben estar en **español**.
- El sistema atiende a la Dirección de Servicios Públicos de un municipio (~160,000 habitantes, ~400 reportes semanales provenientes de WhatsApp, Facebook y llamadas telefónicas).
- Principio rector: **Supervisión humana obligatoria (Human-in-the-loop)**. La IA sugiere categoría, prioridad y porcentaje de confianza, pero el personal operativo valida y conserva la decisión final.

## Stack Tecnológico Obligatorio
- React + Vite + Tailwind CSS
- Fuente tipográfica: **Plus Jakarta Sans**
- Iconografía: **Google Fonts Icons (Material Symbols Outlined)**
- Skill de diseño: **ui-ux-pro-max**
- Cualquier otra dependencia requiere aprobación explícita del Agente Orquestador.

## Reglas de Arquitectura, Territorio y Calidad
- Arquitectura limpia estricta: `dominio`, `aplicacion`, `infraestructura`, `presentacion`, `composicion`.
- Ningún agente debe modificar archivos fuera de su carpeta o territorio asignado.
- Un archivo tiene un solo rol.
- La bitácora de auditoría (`RegistroBitacora`) es **inalterable** (solo lectura; sin editar ni eliminar).
- Una vez que un reporte está en estatus `Resuelto`, **no puede editarse** ni reasignarse desde la interfaz ni desde los casos de uso.
- Todo selector con valor predeterminado debe mantener su estado sincronizado para que guardar sin cambiar el desplegable sea válido.