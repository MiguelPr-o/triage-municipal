# Reglas Globales del Proyecto — Triage Municipal Inteligente

## Idioma y Contexto
- Toda la interfaz de usuario, mensajes de error, etiquetas, catálogos y reportes deben estar en **español**.
- El sistema atiende a la Dirección de Servicios Públicos de un municipio (160,000 habitantes) con ~400 reportes semanales provenientes de WhatsApp, Facebook y llamadas telefónicas.
- Principio rector: **Supervisión humana obligatoria (Human-in-the-loop)**. La IA clasifica y sugiere prioridad, pero el personal operativo valida y conserva la decisión final.

## Stack Tecnológico Obligatorio
- React (latest) + Vite (latest) + Tailwind CSS (latest)
- Fuente tipográfica: **Plus Jakarta Sans**
- Iconografía: **Google Fonts Icons (Material Symbols)**
- Skill de diseño: **ui-ux-pro-max**
- Cualquier otra dependencia requiere aprobación explícita del Agente Orquestador.

## Reglas de Arquitectura y Territorio
- Arquitectura limpia estricta: `dominio`, `aplicacion`, `infraestructura`, `presentacion`, `composicion`.
- Ningún agente debe modificar archivos fuera de su carpeta o territorio asignado.
- Un archivo tiene un solo rol.
- La bitácora de auditoría (`RegistroBitacora`) es **inalterable** (solo lectura; sin editar ni eliminar).