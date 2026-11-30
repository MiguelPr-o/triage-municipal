import Dexie, { type Table } from 'dexie';
import type { ReporteCiudadano, Colonia, Cuadrilla, RegistroBitacora, Usuario } from '../dominio';

export class AppDB extends Dexie {
  reportes!: Table<ReporteCiudadano, string>;
  colonias!: Table<Colonia, string>;
  cuadrillas!: Table<Cuadrilla, string>;
  bitacora!: Table<RegistroBitacora, string>;
  usuarios!: Table<Usuario, string>;
  constructor() {
    super('triage-municipal');
    this.version(1).stores({
      reportes: 'id, folio, coloniaId, estatus',
      colonias: 'id, nombre',
      cuadrillas: 'id, especialidad',
      bitacora: 'id, reporteId, timestamp',
      usuarios: 'id, correo',
    });
  }
}
export const db = new AppDB();