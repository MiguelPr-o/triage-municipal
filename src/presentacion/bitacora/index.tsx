import { useEffect, useState } from 'react';
import { consultarBitacora } from '../../aplicacion/casosDeUso';
import { CampoTexto, Selector, LineaTiempoBitacora, EstadoCarga, EstadoVacio, EstadoError, AppShell } from '../ui';

type Accion = 'Todas' | 'Clasificación IA' | 'Corrección manual' | 'Turnado' | 'Cambio de estatus' | 'Creación' | 'Cambio de prioridad';

export default function BitacoraPage() {
  const [folio, setFolio] = useState('');
  const [accion, setAccion] = useState<Accion>('Todas');
  const [registros, setRegistros] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    setCargando(true); setError(null);
    try {
      const res = await consultarBitacora();
      setRegistros(res.items ?? res);
    } catch (e) { setError('No se pudo cargar la bitácora'); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  const filtrados = registros.filter((r) => {
    if (folio && !r.folioReporte?.toLowerCase().includes(folio.toLowerCase())) return false;
    if (accion !== 'Todas' && r.accion !== accion) return false;
    return true;
  });

  return (
    <AppShell titulo="Bitácora de Transparencia">
      <div className="space-y-4">
        <div className="bg-white rounded-2xl p-4 border border-institucional-100 flex flex-col md:flex-row gap-3">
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
        </div>
        <p className="text-xs text-institucional-500 italic">Registro inalterable de auditoría. No se permite editar ni eliminar información histórica (cumplimiento de transparencia).</p>
        {cargando && <EstadoCarga />}
        {error && <EstadoError mensaje={error} onReintentar={cargar} />}
        {!cargando && !error && filtrados.length === 0 && <EstadoVacio mensaje="Sin movimientos para el filtro seleccionado" />}
        {!cargando && !error && filtrados.length > 0 && <LineaTiempoBitacora registros={filtrados} />}
      </div>
    </AppShell>
  );
}