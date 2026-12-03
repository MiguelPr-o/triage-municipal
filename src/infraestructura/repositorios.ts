import { db } from './db';
import type { IRepositorioReportes, IRepositorioColonias, IRepositorioCuadrillas, IRepositorioBitacora, IRepositorioUsuarios, Paginacion } from '../dominio/repositorios';
import type { ReporteCiudadano, Colonia, Cuadrilla, RegistroBitacora } from '../dominio';
import { ErrorPermisos } from '../dominio/errores';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

function paginar<T>(items: T[], p?: Paginacion): T[] {
  const pagina = p?.pagina ?? 1;
  const tamano = p?.tamano ?? 50;
  const start = (pagina - 1) * tamano;
  return items.slice(start, start + tamano);
}

export class RepositorioReportes implements IRepositorioReportes {
  async listar(filtros?: { estatus?: string; coloniaId?: string; busqueda?: string } & Paginacion) {
    await delay();
    let items = await db.reportes.toArray();
    if (filtros?.estatus) items = items.filter((r) => r.estatus === filtros.estatus);
    if (filtros?.coloniaId) items = items.filter((r) => r.coloniaId === filtros.coloniaId);
    if (filtros?.busqueda) {
      // Búsqueda por folio (y texto) insensible a mayúsculas/minúsculas y por coincidencia parcial.
      const q = filtros.busqueda.trim().toLowerCase();
      if (q) {
        items = items.filter((r) =>
          (r.folio ?? '').toLowerCase().includes(q) ||
          (r.textoOriginal ?? '').toLowerCase().includes(q),
        );
      }
    }
    // Por defecto, los reportes más recientes primero.
    items.sort((a, b) => (b.fechaCreacion ?? '').localeCompare(a.fechaCreacion ?? ''));
    const total = items.length;
    return { items: paginar(items, filtros), total };
  }
  async obtener(id: string) { await delay(100); return (await db.reportes.get(id)) ?? null; }
  async crear(r: ReporteCiudadano) { await delay(); await db.reportes.add(r); return r; }
  async actualizar(r: ReporteCiudadano) {
    await delay();
    const actual = await db.reportes.get(r.id);
    if (actual?.estatus === 'Resuelto') {
      throw new ErrorPermisos('El reporte resuelto no puede editarse');
    }
    await db.reportes.put(r);
    return r;
  }
}
export class RepositorioColonias implements IRepositorioColonias {
  async listar(filtros?: { busqueda?: string } & Paginacion) {
    await delay();
    let items = await db.colonias.toArray();
    if (filtros?.busqueda) {
      const q = filtros.busqueda.toLowerCase();
      items = items.filter((c) => c.nombre.toLowerCase().includes(q));
    }
    const total = items.length;
    return { items: paginar(items, filtros), total };
  }
  async obtener(id: string) { await delay(100); return (await db.colonias.get(id)) ?? null; }
  async crear(c: Colonia) { await delay(); await db.colonias.add(c); return c; }
  async actualizar(c: Colonia) { await delay(); await db.colonias.put(c); return c; }
  async eliminar(id: string) { await delay(); await db.colonias.delete(id); }
}

export class RepositorioCuadrillas implements IRepositorioCuadrillas {
  async listar(filtros?: { busqueda?: string } & Paginacion) {
    await delay();
    let items = await db.cuadrillas.toArray();
    if (filtros?.busqueda) {
      const q = filtros.busqueda.toLowerCase();
      items = items.filter((c) => c.nombre.toLowerCase().includes(q));
    }
    const total = items.length;
    return { items: paginar(items, filtros), total };
  }
  async obtener(id: string) { await delay(100); return (await db.cuadrillas.get(id)) ?? null; }
  async crear(c: Cuadrilla) { await delay(); await db.cuadrillas.add(c); return c; }
  async actualizar(c: Cuadrilla) { await delay(); await db.cuadrillas.put(c); return c; }
  async eliminar(id: string) { await delay(); await db.cuadrillas.delete(id); }
}

export class RepositorioBitacora implements IRepositorioBitacora {
  async listar(filtros?: { reporteId?: string } & Paginacion) {
    await delay();
    let items = await db.bitacora.toArray();
    if (filtros?.reporteId) items = items.filter((b) => b.reporteId === filtros.reporteId);
    items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    const total = items.length;
    return { items: paginar(items, filtros), total };
  }
  async registrar(b: RegistroBitacora) { await delay(); await db.bitacora.add(b); return b; }
}

export class RepositorioUsuarios implements IRepositorioUsuarios {
  async listar(filtros?: { busqueda?: string } & Paginacion) {
    await delay();
    let items = await db.usuarios.toArray();
    if (filtros?.busqueda) {
      const q = filtros.busqueda.toLowerCase();
      items = items.filter((u) => u.nombre.toLowerCase().includes(q));
    }
    const total = items.length;
    return { items: paginar(items, filtros), total };
  }
  async obtener(id: string) { await delay(100); return (await db.usuarios.get(id)) ?? null; }
  async obtenerPorCorreo(correo: string) { await delay(100); return (await db.usuarios.where('correo').equals(correo).first()) ?? null; }
}