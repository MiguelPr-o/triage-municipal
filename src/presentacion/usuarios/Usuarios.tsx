import { useEffect, useState } from 'react';
import { contenedor } from '../../composicion';
import type { Rol, Usuario } from '../../dominio';
import { CampoTexto, Selector, Tabla, EstadoCarga, EstadoVacio, EstadoError, Icono } from '../ui';

type FiltroRol = 'Todos' | Rol;
type FiltroEstado = 'Todos' | 'Activos' | 'Inactivos';

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState<FiltroRol>('Todos');
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('Todos');

  const cargar = async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await contenedor.usuarios.listar({ tamano: 1000 });
      setUsuarios(res.items ?? []);
    } catch {
      setError('No se pudieron cargar los usuarios');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const filtrados = usuarios.filter((u) => {
    const q = busqueda.trim().toLowerCase();
    if (q && !u.nombre.toLowerCase().includes(q) && !u.correo.toLowerCase().includes(q)) return false;
    if (filtroRol !== 'Todos' && u.rol !== filtroRol) return false;
    if (filtroEstado === 'Activos' && !u.activo) return false;
    if (filtroEstado === 'Inactivos' && u.activo) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Icono nombre="manage_accounts" className="text-institucional-500 text-2xl" />
          <h2 className="text-xl font-bold text-institucional-900">Gestión de usuarios</h2>
        </div>
        <span className="text-sm text-institucional-500">{filtrados.length} de {usuarios.length} usuario(s)</span>
      </div>
      <p className="text-xs text-institucional-500 italic">Listado de solo lectura: el repositorio de usuarios no permite altas, cambios ni bajas desde esta pantalla.</p>

      <div className="bg-white rounded-2xl p-4 border border-institucional-100 shadow-sm flex flex-col md:flex-row gap-3">
        <CampoTexto etiqueta="Buscar" value={busqueda} onChange={setBusqueda} placeholder="Nombre o correo" />
        <Selector<FiltroRol> etiqueta="Rol" value={filtroRol} opciones={[
          { valor: 'Todos', etiqueta: 'Todos los roles' },
          { valor: 'Capturista', etiqueta: 'Capturista' },
          { valor: 'Supervisor', etiqueta: 'Supervisor' },
          { valor: 'Admin', etiqueta: 'Admin' },
        ]} onChange={setFiltroRol} />
        <Selector<FiltroEstado> etiqueta="Estado" value={filtroEstado} opciones={[
          { valor: 'Todos', etiqueta: 'Todos los estados' },
          { valor: 'Activos', etiqueta: 'Activos' },
          { valor: 'Inactivos', etiqueta: 'Inactivos' },
        ]} onChange={setFiltroEstado} />
      </div>

      {cargando && <EstadoCarga />}
      {error && <EstadoError mensaje={error} onReintentar={cargar} />}
      {!cargando && !error && filtrados.length === 0 && <EstadoVacio mensaje="Sin usuarios para el filtro seleccionado" />}
      {!cargando && !error && filtrados.length > 0 && (
        <Tabla datos={filtrados} columnas={[
          { clave: 'nombre', titulo: 'Nombre' },
          { clave: 'correo', titulo: 'Correo' },
          { clave: 'rol', titulo: 'Rol' },
          { clave: 'activo', titulo: 'Estado', render: (u: Usuario) => (
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${u.activo ? 'bg-exito-500 text-white' : 'bg-institucional-100 text-institucional-700'}`}>
              {u.activo ? 'Activo' : 'Inactivo'}
            </span>
          ) },
        ]} />
      )}
    </div>
  );
}
