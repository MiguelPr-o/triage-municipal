import { useEffect, useState } from 'react';
import { contenedor } from '../../composicion';
import { TarjetaKPI, Tabla, EstadoCarga, EstadoVacio, EstadoError } from '../ui';

export default function MetricasPage() {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reportes, setReportes] = useState<any[]>([]);
  const [colonias, setColonias] = useState<any[]>([]);

  const cargar = async () => {
    setCargando(true); setError(null);
    try {
      const r = await contenedor.reportes.listar({ tamano: 1000 });
      const c = await contenedor.colonias.listar({ tamano: 1000 });
      setReportes(r.items ?? []);
      setColonias(c.items ?? []);
    } catch (e) { setError('No se pudieron cargar las métricas'); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, []);

  if (cargando) return <EstadoCarga />;
  if (error) return <EstadoError mensaje={error} onReintentar={cargar} />;

  const META_MS = 4 * 60 * 60 * 1000;
  const conTurnado = reportes.filter((r) => r.fechaTurnado);
  const tiempos = conTurnado.map((r) => new Date(r.fechaTurnado).getTime() - new Date(r.fechaCreacion).getTime()).filter((t) => t >= 0);
  const promedioH = tiempos.length ? (tiempos.reduce((a,b)=>a+b,0)/tiempos.length/3600000) : 0;
  const enMeta = tiempos.filter((t) => t <= META_MS).length;
  const pctMeta = tiempos.length ? Math.round((enMeta / tiempos.length) * 100) : 0;
  const precision = reportes.length ? Math.round((reportes.filter((r) => r.categoriaFinal === r.categoriaSugerida).length / reportes.length) * 100) : 0;

  const porServicio: Record<string, number> = {};
  reportes.forEach((r) => { const k = r.categoriaFinal || 'Sin categoría'; porServicio[k] = (porServicio[k] || 0) + 1; });
  const porCanal: Record<string, number> = {};
  reportes.forEach((r) => { const k = r.canalOrigen || 'Desconocido'; porCanal[k] = (porCanal[k] || 0) + 1; });

  const volPorColonia: Record<string, number> = {};
  reportes.forEach((r) => { volPorColonia[r.coloniaId] = (volPorColonia[r.coloniaId] || 0) + 1; });
  const comparativa = colonias.map((c) => ({
    colonia: c.nombre,
    volumen: volPorColonia[c.id] || 0,
    poblacion: c.poblacion,
    conectividad: c.indiceConectividad,
    ratio: c.poblacion ? ((volPorColonia[c.id] || 0) / c.poblacion * 1000).toFixed(2) : '0',
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <TarjetaKPI titulo="Tiempo promedio de envío (h)" valor={promedioH.toFixed(2)} icono="schedule" />
        <TarjetaKPI titulo="% en meta (≤4h)" valor={`${pctMeta}%`} icono="check_circle" />
        <TarjetaKPI titulo="Reportes semanales" valor={reportes.length} icono="assignment" />
        <TarjetaKPI titulo="Precisión IA" valor={`${precision}%`} icono="psychology" />
      </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-6 border border-institucional-100">
            <h3 className="font-semibold mb-3">Distribución por tipo de servicio</h3>
            <div className="space-y-2">
              {Object.entries(porServicio).map(([k,v]) => {
                const max = Math.max(1, ...Object.values(porServicio));
                const pct = Math.round((v / max) * 100);
                return (
                  <div key={k}>
                    <div className="flex justify-between text-sm mb-1"><span>{k}</span><span className="font-semibold">{v}</span></div>
                    <div className="w-full bg-institucional-100 rounded-full h-2.5"><div className="bg-institucional-600 h-2.5 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-institucional-100">
            <h3 className="font-semibold mb-3">Distribución por canal de origen</h3>
            <div className="space-y-2">
              {Object.entries(porCanal).map(([k,v]) => {
                const max = Math.max(1, ...Object.values(porCanal));
                const pct = Math.round((v / max) * 100);
                return (
                  <div key={k}>
                    <div className="flex justify-between text-sm mb-1"><span>{k}</span><span className="font-semibold">{v}</span></div>
                    <div className="w-full bg-institucional-100 rounded-full h-2.5"><div className="bg-exito-500 h-2.5 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-institucional-100">
          <h3 className="font-semibold mb-2">Equidad territorial: volumen vs. población y conectividad</h3>
          {comparativa.length === 0 ? <EstadoVacio mensaje="Sin colonias" /> : (
            <Tabla datos={comparativa} columnas={[
              { clave: 'colonia', titulo: 'Colonia' },
              { clave: 'volumen', titulo: 'Reportes' },
              { clave: 'poblacion', titulo: 'Población' },
              { clave: 'conectividad', titulo: 'Conectividad' },
              { clave: 'ratio', titulo: 'Reportes por 1000 hab.' },
            ]} />
          )}
        </div>
      </div>
  );
}