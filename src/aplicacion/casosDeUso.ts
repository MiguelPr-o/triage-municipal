import { seedSiVacio } from '../infraestructura/seed';
import { clasificarTexto } from '../infraestructura/nlp';
import { RepositorioReportes, RepositorioColonias, RepositorioCuadrillas, RepositorioBitacora, RepositorioUsuarios } from '../infraestructura/repositorios';
import type { IRepositorioReportes, IRepositorioColonias, IRepositorioCuadrillas, IRepositorioBitacora, IRepositorioUsuarios } from '../dominio/repositorios';
import { normalizarReporte, calcularPrioridad } from '../dominio/entidades';
import type { ReporteCiudadano, RegistroBitacora, Usuario } from '../dominio/entidades';
import { ErrorAutenticacion, ErrorNoEncontrado, ErrorPermisos, ErrorValidacion } from '../dominio/errores';

export class Contenedor {
  reportes: IRepositorioReportes;
  colonias: IRepositorioColonias;
  cuadrillas: IRepositorioCuadrillas;
  bitacora: IRepositorioBitacora;
  usuarios: IRepositorioUsuarios;
  constructor() {
    this.reportes = new RepositorioReportes();
    this.colonias = new RepositorioColonias();
    this.cuadrillas = new RepositorioCuadrillas();
    this.bitacora = new RepositorioBitacora();
    this.usuarios = new RepositorioUsuarios();
  }
  async init() { await seedSiVacio(); }
}

export const contenedor = new Contenedor();

export async function login(correo: string, _password: string): Promise<Usuario> {
  const u = await contenedor.usuarios.obtenerPorCorreo(correo);
  if (!u || !u.activo) throw new ErrorAutenticacion();
  return u;
}

export async function clasificarYValidarReporte(texto: string, coloniaId: string, canalOrigen: ReporteCiudadano['canalOrigen'], usuarioNombre: string): Promise<ReporteCiudadano> {
  const colonia = await contenedor.colonias.obtener(coloniaId);
  if (!colonia) throw new ErrorNoEncontrado('Colonia no encontrada');
  const nlp = clasificarTexto(texto);
  const { prioridad, motivo } = calcularPrioridad(nlp.categoria, colonia.poblacion, colonia.indiceConectividad);
  const reporte = normalizarReporte({
    folio: `F-${Date.now()}`,
    canalOrigen,
    textoOriginal: texto,
    textoLimpio: texto.trim(),
    categoriaSugerida: nlp.categoria,
    categoriaFinal: nlp.categoria,
    nivelConfianzaIA: nlp.confianza,
    prioridadSugerida: prioridad,
    prioridadFinal: prioridad,
    motivoPrioridad: motivo,
    coloniaId,
    direccionReferencia: '',
    estatus: 'Recibido',
  });
  await contenedor.reportes.crear(reporte);
  const reg: RegistroBitacora = {
    id: crypto.randomUUID(),
    reporteId: reporte.id,
    folioReporte: reporte.folio,
    accion: 'Clasificación IA',
    valorAnterior: '',
    valorNuevo: nlp.categoria,
    motivo: 'Clasificación automática',
    usuarioNombre,
    timestamp: new Date().toISOString(),
  };
  await contenedor.bitacora.registrar(reg);
  return reporte;
}

export async function turnarReporte(reporteId: string, cuadrillaId: string, usuarioNombre: string): Promise<ReporteCiudadano> {
  const r = await contenedor.reportes.obtener(reporteId);
  if (!r) throw new ErrorNoEncontrado();
  if (r.estatus === 'Resuelto') throw new ErrorPermisos('El reporte resuelto no puede editarse');
  const anterior = r.estatus;
  r.cuadrillaAsignadaId = cuadrillaId;
  r.estatus = 'Turnado';
  r.fechaTurnado = new Date().toISOString();
  await contenedor.reportes.actualizar(r);
  await contenedor.bitacora.registrar({
    id: crypto.randomUUID(),
    reporteId: r.id,
    folioReporte: r.folio,
    accion: 'Turnado',
    valorAnterior: anterior,
    valorNuevo: 'Turnado',
    motivo: `Turnado a cuadrilla ${cuadrillaId}`,
    usuarioNombre,
    timestamp: new Date().toISOString(),
  });
  return r;
}

export async function registrarLlamada(datos: Partial<ReporteCiudadano>, usuarioNombre: string): Promise<ReporteCiudadano> {
  return clasificarYValidarReporte(datos.textoOriginal ?? '', datos.coloniaId ?? '', 'Llamada', usuarioNombre);
}

export async function consultarBitacora(reporteId?: string) {
  return contenedor.bitacora.listar(reporteId ? { reporteId } : {});
}

export async function cambiarEstatusReporte(reporteId: string, nuevoEstatus: ReporteCiudadano['estatus'], usuarioNombre: string, motivo?: string): Promise<ReporteCiudadano> {
  const r = await contenedor.reportes.obtener(reporteId);
  if (!r) throw new ErrorNoEncontrado();
  if (r.estatus === 'Resuelto') throw new ErrorPermisos('El reporte resuelto no puede editarse');
  if (nuevoEstatus === 'Resuelto') {
    if (!r.cuadrillaAsignadaId) throw new ErrorValidacion('Se requiere cuadrilla asignada para resolver');
  }
  const anterior = r.estatus;
  r.estatus = nuevoEstatus;
  if (nuevoEstatus === 'Resuelto') r.fechaResolucion = new Date().toISOString();
  await contenedor.reportes.actualizar(r);
  await contenedor.bitacora.registrar({
    id: crypto.randomUUID(),
    reporteId: r.id,
    folioReporte: r.folio,
    accion: 'Cambio de estatus',
    valorAnterior: anterior,
    valorNuevo: nuevoEstatus,
    motivo: motivo?.trim() || `Cambio de estatus a ${nuevoEstatus}`,
    usuarioNombre,
    timestamp: new Date().toISOString(),
  });
  return r;
}