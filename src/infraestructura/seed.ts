import { db } from './db';
import type { Colonia, Cuadrilla, Usuario } from '../dominio';

export async function seedSiVacio() {
  const coloniasCount = await db.colonias.count();
  if (coloniasCount === 0) {
    const colonias: Colonia[] = [
      { id: 'c1', nombre: 'Centro', poblacion: 25000, zona: 'Centro', indiceConectividad: 'Alto' },
      { id: 'c2', nombre: 'San José', poblacion: 18000, zona: 'Norte', indiceConectividad: 'Medio' },
      { id: 'c3', nombre: 'La Joya', poblacion: 9000, zona: 'Sur', indiceConectividad: 'Bajo' },
    ];
    const cuadrillas: Cuadrilla[] = [
      { id: 'q1', nombre: 'Cuadrilla Baches 1', especialidad: 'Bache', responsable: 'Juan Pérez', activa: true, reportesActivos: 0 },
      { id: 'q2', nombre: 'Cuadrilla Agua 1', especialidad: 'Fuga de agua', responsable: 'María López', activa: true, reportesActivos: 0 },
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
}