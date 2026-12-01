import { useEffect, useState } from 'react';
import { consultarBitacora } from '../../aplicacion/casosDeUso';
import { CampoTexto, Selector, LineaTiempoBitacora, EstadoCarga, EstadoVacio, EstadoError } from '../ui';

type Accion = 'Todas' | 'Clasificación IA' | 'Corrección manual' | 'Turnado' | 'Cambio de estatus' | 'Creación' | 'Cambio de prioridad';

export default function BitacoraPage() {
  const [folio, setFolio] = useState('');
  const [accion, setAccion] = useState<Accion>('Todas');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [registros, setRegistros] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true); setError(null);
    try {
      const res: any = await consultarBitacora();
      setRegistros(Array.isArray(res) ? res : (res.items ?? []));
    } catch (e) { setError('No se pudo cargar la bitácora'); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const filtrados = registros.filter((r) => {
    if (folio && !r.folioReporte?.toLowerCase().includes(folio.toLowerCase())) return false;
    if (accion !== 'Todas' && r.accion !== accion) return false;
    if (fechaDesde && r.timestamp < fechaDesde) return false;
    if (fechaHasta && r.timestamp > fechaHasta + 'T23:59:59.999Z') return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-institucional-900">Bitácora de Transparencia</h2>
        <span className="text-sm text-institucional-500">{filtrados.length} registro(s)</span>
      </div>
      <div className="bg-white rounded-2xl p-4 border border-institucional-100 shadow-sm flex flex-col md:flex-row gap-3">
        <CampoTexto etiqueta="Folio de reporte" value={folio} onChange={setFolio} placeholder="F-..." />
        <Selector<Accion> etiqueta="Tipo de acción" value={accion} opciones={[
          { valor: 'Todas', etiqueta: 'Todas' },
          { valor: 'Clasificación IA', etiqueta: 'Clasificación IA' },
          { valor: 'Corrección manual', etiqueta: 'Corrección manual' },
          { valor: 'Turnado', etiqueta: 'Turnado' },
          { valor: 'Cambio de estatus', etiqueta: 'Cambio de estatus' },
          { valor: 'Creación', etiqueta: 'Creación' },
          { valor: 'Cambio de prioridad', etiqueta: 'Cambio de prioridad' },
        ]} onChange={setAccion} />
        <CampoTexto etiqueta="Desde" value={fechaDesde} onChange={setFechaDesde} type="date" />
        <CampoTexto etiqueta="Hasta" value={fechaHasta} onChange={setFechaHasta} type="date" />
      </div>
      <p className="text-xs text-institucional-500 italic">Registro inalterable de auditoría. No se permite editar ni eliminar información histórica (cumplimiento de transparencia).</p>
      {cargando && <EstadoCarga />}
      {error && <EstadoError mensaje={error} onReintentar={cargar} />}
      {!cargando && !error && filtrados.length === 0 && <EstadoVacio mensaje="Sin movimientos para el filtro seleccionado" />}
      {!cargando && !error && filtrados.length > 0 && <LineaTiempoBitacora registros={filtrados} />}
    </div>
  );
}