
import { useEffect, useState } from 'react';
import { CampoTexto, Interruptor } from '../ui';
import { contenedor } from '../../composicion';

export interface FiltrosBandejaState {
  busqueda: string;
  canalOrigen: string;
  estatus: string;
  categoriaFinal: string;
  prioridadFinal: string;
  coloniaId: string;
  soloRevisionManual: boolean;
}

export function FiltrosBandeja({ filtros, onChange }: { filtros: FiltrosBandejaState; onChange: (f: FiltrosBandejaState) => void }) {
  const [colonias, setColonias] = useState<{ id: string; nombre: string }[]>([]);
  useEffect(() => { contenedor.colonias.listar().then((r) => setColonias(r.items.map((c) => ({ id: c.id, nombre: c.nombre })))); }, []);
  const set = (patch: Partial<FiltrosBandejaState>) => onChange({ ...filtros, ...patch });
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4 mb-6">
      <CampoTexto etiqueta="Búsqueda" value={filtros.busqueda} onChange={(v) => set({ busqueda: v })} placeholder="Folio o texto (parcial, sin mayúsculas)" />
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-institucional-900">Canal</span>
        <select value={filtros.canalOrigen} onChange={(e) => set({ canalOrigen: e.target.value })} className="px-3 py-2 rounded-lg border border-institucional-200 bg-white">
          <option value="">Todos</option>
          <option value="WhatsApp">WhatsApp</option>
          <option value="Facebook">Facebook</option>
          <option value="Llamada">Llamada</option>
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-institucional-900">Estatus</span>
        <select value={filtros.estatus} onChange={(e) => set({ estatus: e.target.value })} className="px-3 py-2 rounded-lg border border-institucional-200 bg-white">
          <option value="">Todos</option>
          <option value="Recibido">Recibido</option>
          <option value="En revisión">En revisión</option>
          <option value="Turnado">Turnado</option>
          <option value="En atención">En atención</option>
          <option value="Resuelto">Resuelto</option>
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-institucional-900">Categoría</span>
        <select value={filtros.categoriaFinal} onChange={(e) => set({ categoriaFinal: e.target.value })} className="px-3 py-2 rounded-lg border border-institucional-200 bg-white">
          <option value="">Todas</option>
          <option value="Bache">Bache</option>
          <option value="Fuga de agua">Fuga de agua</option>
          <option value="Alumbrado público">Alumbrado público</option>
          <option value="Acumulación de basura">Acumulación de basura</option>
          <option value="Drenaje colapsado">Drenaje colapsado</option>
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-institucional-900">Prioridad</span>
        <select value={filtros.prioridadFinal} onChange={(e) => set({ prioridadFinal: e.target.value })} className="px-3 py-2 rounded-lg border border-institucional-200 bg-white">
          <option value="">Todas</option>
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
          <option value="Baja">Baja</option>
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="text-sm font-medium text-institucional-900">Colonia</span>
        <select value={filtros.coloniaId} onChange={(e) => set({ coloniaId: e.target.value })} className="px-3 py-2 rounded-lg border border-institucional-200 bg-white">
          <option value="">Todas</option>
          {colonias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
      </label>
      <div className="flex items-end">
        <Interruptor etiqueta="Requiere revisión manual (IA < 75%)" checked={filtros.soloRevisionManual} onChange={(v) => set({ soloRevisionManual: v })} />
      </div>
    </div>
  );
}