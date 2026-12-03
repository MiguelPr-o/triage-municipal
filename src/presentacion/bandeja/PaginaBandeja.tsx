import { useEffect, useState } from 'react';
import { EstadoCarga, EstadoVacio, EstadoError } from '../ui';
import { contenedor } from '../../composicion';
import { FiltrosBandeja } from './FiltrosBandeja';
import { TablaBandeja } from './TablaBandeja';
import { PanelDetalleReporte } from './PanelDetalleReporte';
import type { FiltrosBandejaState } from './FiltrosBandeja';
import type { ReporteCiudadano as RC } from '../../dominio';
import { leerFolioBuscado, limpiarFolioBuscado } from './filtroFolio';

export default function PaginaBandeja() {
  const [reportes, setReportes] = useState<RC[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [seleccionado, setSeleccionado] = useState<RC | null>(null);
  // Si se llega desde el alta telefónica, el folio recién creado queda aplicado al instante.
  const [filtros, setFiltros] = useState<FiltrosBandejaState>(() => ({
    busqueda: leerFolioBuscado(),
    canalOrigen: '',
    estatus: '',
    categoriaFinal: '',
    prioridadFinal: '',
    coloniaId: '',
    soloRevisionManual: false,
  }));

  useEffect(() => { limpiarFolioBuscado(); }, []);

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
      {filtros.busqueda.trim() && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-institucional-600">
          <span>Mostrando resultados para <strong className="font-mono text-institucional-900">{filtros.busqueda.trim()}</strong> (coincidencia parcial, sin distinción de mayúsculas)</span>
          <button type="button" onClick={() => setFiltros((f) => ({ ...f, busqueda: '' }))} className="text-institucional-600 underline hover:text-institucional-900">Limpiar búsqueda</button>
        </div>
      )}
      {cargando && <EstadoCarga />}
      {error && <EstadoError mensaje={error} onReintentar={cargar} />}
      {!cargando && !error && reportes.length === 0 && <EstadoVacio mensaje="No hay reportes pendientes" />}
      {!cargando && !error && reportes.length > 0 && <TablaBandeja datos={reportes} onFila={setSeleccionado} />}
      <PanelDetalleReporte abierto={!!seleccionado} reporte={seleccionado} onCerrar={() => setSeleccionado(null)} onTurnado={cargar} />
    </div>
  );
}