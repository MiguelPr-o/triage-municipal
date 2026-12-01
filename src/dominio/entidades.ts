export type CanalOrigen = 'WhatsApp' | 'Facebook' | 'Llamada';
export type Categoria = 'Bache' | 'Fuga de agua' | 'Alumbrado público' | 'Acumulación de basura' | 'Drenaje colapsado';
export type Prioridad = 'Alta' | 'Media' | 'Baja';
export type Estatus = 'Recibido' | 'En revisión' | 'Turnado' | 'En atención' | 'Resuelto';
export type Zona = string;
export type IndiceConectividad = 'Alto' | 'Medio' | 'Bajo';
export type Rol = 'Capturista' | 'Supervisor' | 'Admin';
export type AccionBitacora = 'Creación' | 'Clasificación IA' | 'Cambio de prioridad' | 'Corrección manual' | 'Turnado' | 'Cambio de estatus';

export interface ReporteCiudadano {
  id: string;
  folio: string;
  canalOrigen: CanalOrigen;
  textoOriginal: string;
  textoLimpio: string;
  categoriaSugerida: Categoria;
  categoriaFinal: Categoria;
  nivelConfianzaIA: number;
  requiereRevisionManual: boolean;
  prioridadSugerida: Prioridad;
  prioridadFinal: Prioridad;
  motivoPrioridad: string;
  coloniaId: string;
  direccionReferencia: string;
  fotoUrl?: string;
  estatus: Estatus;
  cuadrillaAsignadaId?: string;
  fechaCreacion: string;
  fechaTurnado?: string;
  fechaResolucion?: string;
}

export interface Colonia {
  id: string;
  nombre: string;
  poblacion: number;
  zona: string;
  indiceConectividad: IndiceConectividad;
}

export interface Cuadrilla {
  id: string;
  nombre: string;
  especialidad: Categoria;
  responsable: string;
  activa: boolean;
  reportesActivos: number;
}

export interface RegistroBitacora {
  id: string;
  reporteId: string;
  folioReporte: string;
  accion: AccionBitacora;
  valorAnterior: string;
  valorNuevo: string;
  motivo: string;
  usuarioNombre: string;
  timestamp: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
}

export function normalizarTexto(v: string): string {
  return v.trim();
}

export function normalizarReporte(r: Partial<ReporteCiudadano>): ReporteCiudadano {
  const nivel = r.nivelConfianzaIA ?? 0;
  return {
    id: r.id ?? crypto.randomUUID(),
    folio: (r.folio ?? '').trim(),
    canalOrigen: r.canalOrigen ?? 'WhatsApp',
    textoOriginal: (r.textoOriginal ?? '').trim(),
    textoLimpio: (r.textoLimpio ?? '').trim(),
    categoriaSugerida: r.categoriaSugerida ?? 'Bache',
    categoriaFinal: r.categoriaFinal ?? r.categoriaSugerida ?? 'Bache',
    nivelConfianzaIA: nivel,
    requiereRevisionManual: nivel < 75,
    prioridadSugerida: r.prioridadSugerida ?? 'Media',
    prioridadFinal: r.prioridadFinal ?? r.prioridadSugerida ?? 'Media',
    motivoPrioridad: (r.motivoPrioridad ?? '').trim(),
    coloniaId: (r.coloniaId ?? '').trim(),
    direccionReferencia: (r.direccionReferencia ?? '').trim(),
    fotoUrl: r.fotoUrl,
    estatus: r.estatus ?? 'Recibido',
    cuadrillaAsignadaId: r.cuadrillaAsignadaId,
    fechaCreacion: r.fechaCreacion ?? new Date().toISOString(),
    fechaTurnado: r.fechaTurnado,
    fechaResolucion: r.fechaResolucion,
  };
}

export function calcularPrioridad(categoria: Categoria, coloniaPoblacion: number, conectividad: IndiceConectividad): { prioridad: Prioridad; motivo: string } {
  let gravedad = 1;
  if (categoria === 'Fuga de agua' || categoria === 'Drenaje colapsado') gravedad = 3;
  else if (categoria === 'Bache' || categoria === 'Alumbrado público') gravedad = 2;
  const connFactor = conectividad === 'Bajo' ? 1.3 : conectividad === 'Medio' ? 1.1 : 1;
  const score = gravedad * connFactor + (coloniaPoblacion > 10000 ? 0.5 : 0);
  const prioridad: Prioridad = score >= 3.5 ? 'Alta' : score >= 2 ? 'Media' : 'Baja';
  return { prioridad, motivo: `Gravedad ${gravedad}, conectividad ${conectividad}, población ${coloniaPoblacion}` };
}