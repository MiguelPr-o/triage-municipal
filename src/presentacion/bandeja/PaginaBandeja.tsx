import { useEffect, useState } from 'react';
import { EstadoCarga, EstadoVacio, EstadoError } from '../ui';
import { contenedor } from '../../composicion';
import { FiltrosBandeja } from './FiltrosBandeja';
import { TablaBandeja } from './TablaBandeja';
import { PanelDetalleReporte } from './PanelDetalleReporte';
import type { FiltrosBandejaState } from './FiltrosBandeja';
import type { ReporteCiudadano as RC } from '../../dominio';

export default function PaginaBandeja() {
  const [reportes, setReportes] = useState<RC[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState<RC | null>(null);
  const [filtros, setFiltros] = useState<FiltrosBandejaState>({ busqueda: '', canalOrigen: '', estatus: '', categoriaFinal: '', prioridadFinal: '', coloniaId: '', soloRevisionManual: false });

  const cargar = async () => {
    setCargando(true); setError('');
    try {
      const r = await contenedor.reportes.listar({ busqueda: filtros.busqueda || undefined, estatus: filtros.estatus || undefined });
      let items = r.items;
      if (filtros.canalOrigen) items = items.filter((x) => x.canalOrigen === filtros.canalOrigen);
      if (filtros.categoriaFinal) items = items.filter((x) => x.categoriaFinal === filtros.categoriaFinal);
      if (filtros.prioridadFinal) items = items.filter((x) => x.prioridadFinal === filtros.prioridadFinal);
      if (filtros.coloniaId) items = items.filter((x) => x.coloniaId === filtros.coloniaId);
      if (filtros.soloRevisionManual) items = items.filter((x) => x.nivelConfianzaIA < 75);
      setReportes(items);
    } catch (e) { setError('Error al cargar reportes'); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [filtros]);

  return (
    <div className="space-y-6 p-4 md:p-6">
      <h2 className="text-xl font-bold">Bandeja Unificada de Triage</h2>
      <FiltrosBandeja filtros={filtros} onChange={setFiltros} />
      {cargando && <EstadoCarga />}
      {error && <EstadoError mensaje={error} onReintentar={cargar} />}
      {!cargando && !error && reportes.length === 0 && <EstadoVacio mensaje="No hay reportes pendientes" />}
      {!cargando && !error && reportes.length > 0 && <TablaBandeja datos={reportes} onFila={setSeleccionado} />}
      <PanelDetalleReporte abierto={!!seleccionado} reporte={seleccionado} onCerrar={() => setSeleccionado(null)} onTurnado={cargar} />
    </div>
  );
}