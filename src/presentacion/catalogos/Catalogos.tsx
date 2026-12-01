import { useEffect, useState } from 'react';
import { contenedor } from '../../composicion';
import type { Cuadrilla, Colonia } from '../../dominio';
import * as UI from '../ui';

const ESPECIALIDADES = ['Bache', 'Fuga de agua', 'Alumbrado público', 'Acumulación de basura', 'Drenaje colapsado'] as const;
const ZONAS = ['Norte', 'Sur', 'Este', 'Oeste', 'Centro'];
const CONECTIVIDAD = ['Alto', 'Medio', 'Bajo'] as const;

export default function Catalogos({ rol = 'Admin' }: { rol?: 'Capturista' | 'Supervisor' | 'Admin' }) {
  const [tab, setTab] = useState<'cuadrillas' | 'colonias'>('cuadrillas');
  const [cuadrillas, setCuadrillas] = useState<Cuadrilla[]>([]);
  const [colonias, setColonias] = useState<Colonia[]>([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEsp, setFiltroEsp] = useState<string>('');
  const [filtroActiva, setFiltroActiva] = useState<string>('');
  const [modalC, setModalC] = useState<Partial<Cuadrilla> | null>(null);
  const [modalCol, setModalCol] = useState<Partial<Colonia> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true);
    try {
      const c = await contenedor.cuadrillas.listar({ busqueda });
      setCuadrillas(c.items);
      const col = await contenedor.colonias.listar({ busqueda });
      setColonias(col.items);
    } finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);
  // Inicializar estado del formulario con valor válido por defecto si catálogos cargan async
  useEffect(() => {
    if (modalC && !modalC.especialidad) setModalC({ ...modalC, especialidad: ESPECIALIDADES[0] });
  }, [modalC]);
  useEffect(() => {
    if (modalCol && !modalCol.zona) setModalCol({ ...modalCol, zona: ZONAS[0] });
    if (modalCol && !modalCol.indiceConectividad) setModalCol({ ...modalCol, indiceConectividad: 'Medio' });
  }, [modalCol]);

  const guardarCuadrilla = async () => {
    if (!modalC?.nombre || !modalC?.responsable || !modalC?.especialidad) { setError('Campos obligatorios'); return; }
    try {
      if (modalC.id) {
        await contenedor.cuadrillas.actualizar(modalC as Cuadrilla);
      } else {
        await contenedor.cuadrillas.crear({ id: crypto.randomUUID(), nombre: modalC.nombre!, especialidad: modalC.especialidad as any, responsable: modalC.responsable!, activa: modalC.activa ?? true, reportesActivos: 0 } as Cuadrilla);
      }
      setModalC(null); setMensaje('Guardado'); cargar();
    } catch (e: any) { setError(e.message ?? 'Error'); }
  };

  const toggleActiva = async (c: Cuadrilla) => {
    if (!confirm(`¿${c.activa ? 'Desactivar' : 'Activar'} cuadrilla ${c.nombre}?`)) return;
    await contenedor.cuadrillas.actualizar({ ...c, activa: !c.activa });
    cargar();
  };

  const guardarColonia = async () => {
    if (!modalCol?.nombre || !modalCol?.zona) { setError('Campos obligatorios'); return; }
    try {
      if (modalCol.id) {
        await contenedor.colonias.actualizar(modalCol as Colonia);
      } else {
        await contenedor.colonias.crear({ id: crypto.randomUUID(), nombre: modalCol.nombre!, poblacion: Number(modalCol.poblacion ?? 0), zona: modalCol.zona!, indiceConectividad: (modalCol.indiceConectividad as any) ?? 'Medio' } as Colonia);
      }
      setModalCol(null); setMensaje('Guardado'); cargar();
    } catch (e: any) { setError(e.message ?? 'Error'); }
  };

  const eliminarColonia = async (col: Colonia) => {
    if (!confirm(`¿Eliminar colonia ${col.nombre}?`)) return;
    try {
      // check reportes asociados via repositorio reportes
      const rep = await contenedor.reportes.listar({});
      if (rep.items.some((r: any) => r.coloniaId === col.id)) { setError('No se puede eliminar: tiene reportes asociados'); return; }
      await contenedor.colonias.eliminar?.(col.id);
      cargar();
    } catch (e: any) { setError(e.message ?? 'No se puede eliminar: tiene reportes asociados'); }
  };

  const cuadrillasFiltradas = cuadrillas.filter(c =>
    (filtroEsp ? c.especialidad === filtroEsp : true) &&
    (filtroActiva === '' ? true : String(c.activa) === filtroActiva) &&
    (busqueda ? (c.nombre + c.responsable).toLowerCase().includes(busqueda.toLowerCase()) : true)
  );

  return (
    <div>
      <div className="flex gap-4 mb-4">
        <button onClick={() => setTab('cuadrillas')} className={`px-4 py-2 rounded-lg ${tab === 'cuadrillas' ? 'bg-institucional-600 text-white' : 'bg-institucional-100'}`}>Cuadrillas</button>
        <button onClick={() => setTab('colonias')} className={`px-4 py-2 rounded-lg ${tab === 'colonias' ? 'bg-institucional-600 text-white' : 'bg-institucional-100'}`}>Colonias</button>
      </div>
      {mensaje && <div className="mb-2 text-exito-500">{mensaje}</div>}
      {error && <div className="mb-2 text-peligro-500">{error}</div>}
      {cargando && <UI.EstadoCarga />}

      {tab === 'cuadrillas' && (
        <div className="space-y-6">
          <div className="flex gap-4 flex-wrap">
            <UI.CampoTexto value={busqueda} onChange={setBusqueda} placeholder="Buscar nombre/responsable" />
            <UI.Selector value={filtroEsp as any} opciones={[{ valor: '' as any, etiqueta: 'Todas especialidades' }, ...ESPECIALIDADES.map(e => ({ valor: e as any, etiqueta: e }))]} onChange={setFiltroEsp as any} />
            <UI.Selector value={filtroActiva as any} opciones={[{ valor: '' as any, etiqueta: 'Todos estados' }, { valor: 'true' as any, etiqueta: 'Activas' }, { valor: 'false' as any, etiqueta: 'Inactivas' }]} onChange={setFiltroActiva as any} />
            <UI.Boton onClick={() => setModalC({ activa: true, especialidad: ESPECIALIDADES[0] })}>Nueva cuadrilla</UI.Boton>
          </div>
          {cuadrillasFiltradas.length === 0 ? <UI.EstadoVacio mensaje="Sin cuadrillas" /> : (
            <UI.Tabla datos={cuadrillasFiltradas} columnas={[
              { clave: 'nombre', titulo: 'Nombre' },
              { clave: 'especialidad', titulo: 'Especialidad' },
              { clave: 'responsable', titulo: 'Responsable' },
              { clave: 'activa', titulo: 'Activa', render: (r: Cuadrilla) => r.activa ? 'Sí' : 'No' },
              { clave: 'reportesActivos', titulo: 'Reportes activos' },
              { clave: 'acciones', titulo: 'Acciones', render: (r: Cuadrilla) => (
                <div className="flex gap-4" onClick={(e) => e.stopPropagation()}>
                  <UI.Boton variante="secundario" onClick={() => setModalC(r)}>Editar</UI.Boton>
                  <UI.Boton variante={r.activa ? 'peligro' : 'primario'} onClick={() => toggleActiva(r)}>{r.activa ? 'Desactivar' : 'Activar'}</UI.Boton>
                </div>
              ) },
            ]} />
          )}
        </div>
      )}

      {tab === 'colonias' && (
        <div className="space-y-6">
          {rol !== 'Admin' && <div className="text-alerta-500 text-sm">Solo Admin puede editar colonias.</div>}
          <UI.Boton onClick={() => { if (rol === 'Admin') setModalCol({ indiceConectividad: 'Medio', zona: ZONAS[0] }); }} disabled={rol !== 'Admin'}>Nueva colonia</UI.Boton>
          {colonias.length === 0 ? <UI.EstadoVacio mensaje="Sin colonias" /> : (
            <UI.Tabla datos={colonias} columnas={[
              { clave: 'nombre', titulo: 'Nombre' },
              { clave: 'zona', titulo: 'Zona' },
              { clave: 'poblacion', titulo: 'Población' },
              { clave: 'indiceConectividad', titulo: 'Conectividad' },
              { clave: 'acciones', titulo: 'Acciones', render: (r: Colonia) => rol === 'Admin' ? (
                <div className="flex gap-4" onClick={(e) => e.stopPropagation()}>
                  <UI.Boton variante="secundario" onClick={() => setModalCol(r)}>Editar</UI.Boton>
                  <UI.Boton variante="peligro" onClick={() => eliminarColonia(r)}>Eliminar</UI.Boton>
                </div>
              ) : null },
            ]} />
          )}
        </div>
      )}

      <UI.Modal abierto={!!modalC} titulo={modalC?.id ? 'Editar cuadrilla' : 'Nueva cuadrilla'} onCerrar={() => setModalC(null)}>
        <div className="space-y-6">
          <UI.CampoTexto etiqueta="Nombre" value={modalC?.nombre ?? ''} onChange={(v) => setModalC({ ...modalC, nombre: v })} />
          <UI.Selector etiqueta="Especialidad" value={(modalC?.especialidad as any) ?? ESPECIALIDADES[0]} opciones={ESPECIALIDADES.map(e => ({ valor: e as any, etiqueta: e }))} onChange={(v) => setModalC({ ...modalC, especialidad: v as any })} />
          <UI.CampoTexto etiqueta="Responsable" value={modalC?.responsable ?? ''} onChange={(v) => setModalC({ ...modalC, responsable: v })} />
          <UI.Interruptor etiqueta="Activa" checked={modalC?.activa ?? true} onChange={(v) => setModalC({ ...modalC, activa: v })} />
          <UI.Boton onClick={guardarCuadrilla}>Guardar</UI.Boton>
        </div>
      </UI.Modal>

      <UI.Modal abierto={!!modalCol} titulo={modalCol?.id ? 'Editar colonia' : 'Nueva colonia'} onCerrar={() => setModalCol(null)}>
        <div className="space-y-6">
          <UI.CampoTexto etiqueta="Nombre" value={modalCol?.nombre ?? ''} onChange={(v) => setModalCol({ ...modalCol, nombre: v })} />
          <UI.Selector etiqueta="Zona" value={(modalCol?.zona as any) ?? ZONAS[0]} opciones={ZONAS.map(z => ({ valor: z as any, etiqueta: z }))} onChange={(v) => setModalCol({ ...modalCol, zona: v as any })} />
          <UI.CampoTexto etiqueta="Población" type="number" value={String(modalCol?.poblacion ?? '')} onChange={(v) => setModalCol({ ...modalCol, poblacion: Number(v) })} />
          <UI.Selector etiqueta="Conectividad" value={(modalCol?.indiceConectividad as any) ?? 'Medio'} opciones={CONECTIVIDAD.map(c => ({ valor: c as any, etiqueta: c }))} onChange={(v) => setModalCol({ ...modalCol, indiceConectividad: v as any })} />
          <UI.Boton onClick={guardarColonia}>Guardar</UI.Boton>
        </div>
      </UI.Modal>
    </div>
  );
}