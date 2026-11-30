import type { ReporteCiudadano, Colonia, Cuadrilla, RegistroBitacora, Usuario } from './entidades';

export interface Paginacion { pagina?: number; tamano?: number; }
export interface ResultadoLista<T> { items: T[]; total: number; }

export interface IRepositorioReportes {
  listar(filtros?: { estatus?: string; coloniaId?: string; busqueda?: string } & Paginacion): Promise<ResultadoLista<ReporteCiudadano>>;
  obtener(id: string): Promise<ReporteCiudadano | null>;
  crear(r: ReporteCiudadano): Promise<ReporteCiudadano>;
  actualizar(r: ReporteCiudadano): Promise<ReporteCiudadano>;
}
export interface IRepositorioColonias {
  listar(filtros?: { busqueda?: string } & Paginacion): Promise<ResultadoLista<Colonia>>;
  obtener(id: string): Promise<Colonia | null>;
  crear(c: Colonia): Promise<Colonia>;
  actualizar(c: Colonia): Promise<Colonia>;
  eliminar(id: string): Promise<void>;
}
export interface IRepositorioCuadrillas {
  listar(filtros?: { busqueda?: string } & Paginacion): Promise<ResultadoLista<Cuadrilla>>;
  obtener(id: string): Promise<Cuadrilla | null>;
  crear(c: Cuadrilla): Promise<Cuadrilla>;
  actualizar(c: Cuadrilla): Promise<Cuadrilla>;
  eliminar(id: string): Promise<void>;
}
export interface IRepositorioBitacora {
  listar(filtros?: { reporteId?: string } & Paginacion): Promise<ResultadoLista<RegistroBitacora>>;
  registrar(b: RegistroBitacora): Promise<RegistroBitacora>;
}
export interface IRepositorioUsuarios {
  listar(filtros?: { busqueda?: string } & Paginacion): Promise<ResultadoLista<Usuario>>;
  obtener(id: string): Promise<Usuario | null>;
  obtenerPorCorreo(correo: string): Promise<Usuario | null>;
}