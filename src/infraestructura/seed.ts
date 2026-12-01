import { db } from './db';
import type { Colonia, Cuadrilla, Usuario, ReporteCiudadano, RegistroBitacora } from '../dominio';
import { normalizarReporte } from '../dominio/entidades';

export async function seedSiVacio() {
  const coloniasCount = await db.colonias.count();
  if (coloniasCount === 0) {
    const colonias: Colonia[] = [
      { id: 'c1', nombre: 'Centro', poblacion: 25000, zona: 'Centro', indiceConectividad: 'Alto' },
      { id: 'c2', nombre: 'San José', poblacion: 18000, zona: 'Norte', indiceConectividad: 'Medio' },
      { id: 'c3', nombre: 'La Joya', poblacion: 9000, zona: 'Sur', indiceConectividad: 'Bajo' },
      { id: 'c4', nombre: 'El Mirador', poblacion: 6500, zona: 'Oriente', indiceConectividad: 'Bajo' },
      { id: 'c5', nombre: 'Los Pinos', poblacion: 12000, zona: 'Poniente', indiceConectividad: 'Medio' },
    ];
    const cuadrillas: Cuadrilla[] = [
      { id: 'q1', nombre: 'Cuadrilla Baches 1', especialidad: 'Bache', responsable: 'Juan Pérez', activa: true, reportesActivos: 2 },
      { id: 'q2', nombre: 'Cuadrilla Agua 1', especialidad: 'Fuga de agua', responsable: 'María López', activa: true, reportesActivos: 1 },
      { id: 'q3', nombre: 'Cuadrilla Alumbrado 1', especialidad: 'Alumbrado público', responsable: 'Carlos Ruiz', activa: true, reportesActivos: 1 },
      { id: 'q4', nombre: 'Cuadrilla Drenaje 1', especialidad: 'Drenaje colapsado', responsable: 'Ana Torres', activa: true, reportesActivos: 1 },
      { id: 'q5', nombre: 'Cuadrilla Basura 1', especialidad: 'Acumulación de basura', responsable: 'Luis Gómez', activa: true, reportesActivos: 1 },
    ];
    await db.colonias.bulkAdd(colonias);
    await db.cuadrillas.bulkAdd(cuadrillas);
  }

  const usuarios: Usuario[] = [
    { id: 'u1', nombre: 'Capturista Demo', correo: 'capturista@municipio.gob', rol: 'Capturista', activo: true },
    { id: 'u2', nombre: 'Supervisor Demo', correo: 'supervisor@municipio.gob', rol: 'Supervisor', activo: true },
    { id: 'u3', nombre: 'Admin Demo', correo: 'admin@municipio.gob', rol: 'Admin', activo: true },
  ];
  await db.usuarios.bulkPut(usuarios);

  const reportesCount = await db.reportes.count();
  if (reportesCount === 0) {
    const base: Partial<ReporteCiudadano>[] = [
      { folio: 'F-1001', canalOrigen: 'WhatsApp', textoOriginal: 'Hay una fuga de agua en la calle principal de La Joya, el agua corre por la banqueta.', categoriaSugerida: 'Fuga de agua', categoriaFinal: 'Fuga de agua', nivelConfianzaIA: 88, prioridadSugerida: 'Alta', prioridadFinal: 'Alta', motivoPrioridad: 'Gravedad 3, conectividad Bajo, población 9000', coloniaId: 'c3', direccionReferencia: 'Calle Principal s/n', estatus: 'Turnado', cuadrillaAsignadaId: 'q2', fechaCreacion: '2026-11-20T10:00:00.000Z', fechaTurnado: '2026-11-20T11:00:00.000Z' },
      { folio: 'F-1002', canalOrigen: 'Facebook', textoOriginal: 'Bache enorme en avenida Insurgentes, casi provoca accidente.', categoriaSugerida: 'Bache', categoriaFinal: 'Bache', nivelConfianzaIA: 92, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 2, conectividad Alto, población 25000', coloniaId: 'c1', direccionReferencia: 'Av. Insurgentes 45', estatus: 'En atención', cuadrillaAsignadaId: 'q1', fechaCreacion: '2026-11-21T09:30:00.000Z', fechaTurnado: '2026-11-21T10:00:00.000Z' },
      { folio: 'F-1003', canalOrigen: 'Llamada', textoOriginal: 'El alumbrado público no funciona en varias cuadras de San José.', categoriaSugerida: 'Alumbrado público', categoriaFinal: 'Alumbrado público', nivelConfianzaIA: 60, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 2, conectividad Medio, población 18000', coloniaId: 'c2', direccionReferencia: 'Col. San José manzana 4', estatus: 'En revisión', fechaCreacion: '2026-11-21T14:00:00.000Z' },
      { folio: 'F-1004', canalOrigen: 'WhatsApp', textoOriginal: 'Drenaje colapsado en El Mirador, desborda aguas negras.', categoriaSugerida: 'Drenaje colapsado', categoriaFinal: 'Drenaje colapsado', nivelConfianzaIA: 95, prioridadSugerida: 'Alta', prioridadFinal: 'Alta', motivoPrioridad: 'Gravedad 3, conectividad Bajo, población 6500', coloniaId: 'c4', direccionReferencia: 'Calle 5 de Mayo', estatus: 'Recibido', fechaCreacion: '2026-11-22T08:15:00.000Z' },
      { folio: 'F-1005', canalOrigen: 'Facebook', textoOriginal: 'Acumulación de basura en el parque de Los Pinos, apesta.', categoriaSugerida: 'Acumulación de basura', categoriaFinal: 'Acumulación de basura', nivelConfianzaIA: 70, prioridadSugerida: 'Baja', prioridadFinal: 'Baja', motivoPrioridad: 'Gravedad 1, conectividad Medio, población 12000', coloniaId: 'c5', direccionReferencia: 'Parque Los Pinos', estatus: 'Recibido', fechaCreacion: '2026-11-22T11:45:00.000Z' },
      { folio: 'F-1006', canalOrigen: 'WhatsApp', textoOriginal: 'Bache en la esquina de mi casa, ya van varios.', categoriaSugerida: 'Bache', categoriaFinal: 'Bache', nivelConfianzaIA: 55, prioridadSugerida: 'Baja', prioridadFinal: 'Baja', motivoPrioridad: 'Gravedad 2, conectividad Alto, población 25000', coloniaId: 'c1', direccionReferencia: 'Esquina Reforma y Juárez', estatus: 'En revisión', fechaCreacion: '2026-11-23T09:00:00.000Z' },
      { folio: 'F-1007', canalOrigen: 'Llamada', textoOriginal: 'Fuga de agua en San José, la calle se inunda.', categoriaSugerida: 'Fuga de agua', categoriaFinal: 'Fuga de agua', nivelConfianzaIA: 82, prioridadSugerida: 'Alta', prioridadFinal: 'Alta', motivoPrioridad: 'Gravedad 3, conectividad Medio, población 18000', coloniaId: 'c2', direccionReferencia: 'Calle Hidalgo 12', estatus: 'Turnado', cuadrillaAsignadaId: 'q2', fechaCreacion: '2026-11-23T12:30:00.000Z', fechaTurnado: '2026-11-23T13:00:00.000Z' },
      { folio: 'F-1008', canalOrigen: 'Facebook', textoOriginal: 'No hay luz en el parque de La Joya desde hace días.', categoriaSugerida: 'Alumbrado público', categoriaFinal: 'Alumbrado público', nivelConfianzaIA: 78, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 2, conectividad Bajo, población 9000', coloniaId: 'c3', direccionReferencia: 'Parque La Joya', estatus: 'Recibido', fechaCreacion: '2026-11-24T10:20:00.000Z' },
      { folio: 'F-1009', canalOrigen: 'WhatsApp', textoOriginal: 'Drenaje tapado en Los Pinos, huele mal.', categoriaSugerida: 'Drenaje colapsado', categoriaFinal: 'Drenaje colapsado', nivelConfianzaIA: 65, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 3, conectividad Medio, población 12000', coloniaId: 'c5', direccionReferencia: 'Calle Cedros 8', estatus: 'En revisión', fechaCreacion: '2026-11-24T15:10:00.000Z' },
      { folio: 'F-1010', canalOrigen: 'Llamada', textoOriginal: 'Bache profundo en El Mirador, daña los autos.', categoriaSugerida: 'Bache', categoriaFinal: 'Bache', nivelConfianzaIA: 90, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 2, conectividad Bajo, población 6500', coloniaId: 'c4', direccionReferencia: 'Av. del Sol 3', estatus: 'Resuelto', cuadrillaAsignadaId: 'q1', fechaCreacion: '2026-11-18T09:00:00.000Z', fechaTurnado: '2026-11-18T10:00:00.000Z' },
      { folio: 'F-1011', canalOrigen: 'Facebook', textoOriginal: 'Basura acumulada en el mercado del Centro.', categoriaSugerida: 'Acumulación de basura', categoriaFinal: 'Acumulación de basura', nivelConfianzaIA: 85, prioridadSugerida: 'Baja', prioridadFinal: 'Baja', motivoPrioridad: 'Gravedad 1, conectividad Alto, población 25000', coloniaId: 'c1', direccionReferencia: 'Mercado Municipal', estatus: 'Turnado', cuadrillaAsignadaId: 'q5', fechaCreacion: '2026-11-25T08:40:00.000Z', fechaTurnado: '2026-11-25T09:10:00.000Z' },
      { folio: 'F-1012', canalOrigen: 'WhatsApp', textoOriginal: 'Alumbrado público fundido en San José.', categoriaSugerida: 'Alumbrado público', categoriaFinal: 'Alumbrado público', nivelConfianzaIA: 45, prioridadSugerida: 'Baja', prioridadFinal: 'Baja', motivoPrioridad: 'Gravedad 2, conectividad Medio, población 18000', coloniaId: 'c2', direccionReferencia: 'Calle Morelos 21', estatus: 'Recibido', fechaCreacion: '2026-11-25T13:25:00.000Z' },
      { folio: 'F-1013', canalOrigen: 'Llamada', textoOriginal: 'Fuga de agua en El Mirador, sin servicio.', categoriaSugerida: 'Fuga de agua', categoriaFinal: 'Fuga de agua', nivelConfianzaIA: 93, prioridadSugerida: 'Alta', prioridadFinal: 'Alta', motivoPrioridad: 'Gravedad 3, conectividad Bajo, población 6500', coloniaId: 'c4', direccionReferencia: 'Calle Lázaro Cárdenas', estatus: 'En atención', cuadrillaAsignadaId: 'q2', fechaCreacion: '2026-11-26T07:50:00.000Z', fechaTurnado: '2026-11-26T08:30:00.000Z' },
      { folio: 'F-1014', canalOrigen: 'Facebook', textoOriginal: 'Basura en la entrada de La Joya.', categoriaSugerida: 'Acumulación de basura', categoriaFinal: 'Acumulación de basura', nivelConfianzaIA: 72, prioridadSugerida: 'Baja', prioridadFinal: 'Baja', motivoPrioridad: 'Gravedad 1, conectividad Bajo, población 9000', coloniaId: 'c3', direccionReferencia: 'Entrada La Joya', estatus: 'Recibido', fechaCreacion: '2026-11-26T11:10:00.000Z' },
      { folio: 'F-1015', canalOrigen: 'WhatsApp', textoOriginal: 'Drenaje colapsado en Centro, calle inundada.', categoriaSugerida: 'Drenaje colapsado', categoriaFinal: 'Drenaje colapsado', nivelConfianzaIA: 89, prioridadSugerida: 'Alta', prioridadFinal: 'Alta', motivoPrioridad: 'Gravedad 3, conectividad Alto, población 25000', coloniaId: 'c1', direccionReferencia: 'Calle 5 de Mayo Centro', estatus: 'Turnado', cuadrillaAsignadaId: 'q4', fechaCreacion: '2026-11-27T09:00:00.000Z', fechaTurnado: '2026-11-27T09:45:00.000Z' },
      { folio: 'F-1016', canalOrigen: 'Llamada', textoOriginal: 'Bache en Los Pinos, mucha circulación.', categoriaSugerida: 'Bache', categoriaFinal: 'Bache', nivelConfianzaIA: 68, prioridadSugerida: 'Media', prioridadFinal: 'Media', motivoPrioridad: 'Gravedad 2, conectividad Medio, población 12000', coloniaId: 'c5', direccionReferencia: 'Av. de los Pinos', estatus: 'En revisión', fechaCreacion: '2026-11-27T14:30:00.000Z' },
    ];
    const reportes: ReporteCiudadano[] = base.map((b) => normalizarReporte(b));
    await db.reportes.bulkAdd(reportes);

    const bitacora: RegistroBitacora[] = reportes.map((r) => ({
      id: crypto.randomUUID(),
      reporteId: r.id,
      folioReporte: r.folio,
      accion: 'Clasificación IA',
      valorAnterior: '',
      valorNuevo: r.categoriaFinal,
      motivo: 'Clasificación automática (seed)',
      usuarioNombre: 'Sistema',
      timestamp: r.fechaCreacion,
    }));
    await db.bitacora.bulkAdd(bitacora);
  }
}