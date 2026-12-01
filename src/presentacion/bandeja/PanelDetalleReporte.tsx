import { useEffect, useState } from 'react';
import { PanelLateral, Boton, Selector, AreaTexto, BadgePrioridad, BadgeCanal, IndicadorConfianzaIA, Modal } from '../ui';
import { contenedor, turnarReporte, cambiarEstatusReporte } from '../../composicion';
import type { ReporteCiudadano, Cuadrilla, Colonia } from '../../dominio';

const categorias = ['Bache','Fuga de agua','Alumbrado público','Acumulación de basura','Drenaje colapsado'] as const;
const prioridades = ['Alta','Media','Baja'] as const;
const estatuses = ['Recibido','En revisión','Turnado','En atención','Resuelto'] as const;

export function PanelDetalleReporte({ abierto, reporte, onCerrar, onTurnado }: { abierto: boolean; reporte: ReporteCiudadano | null; onCerrar: () => void; onTurnado: () => void }) {
  const [categoriaFinal, setCategoriaFinal] = useState<string>('');
  const [prioridadFinal, setPrioridadFinal] = useState<string>('');
  const [motivo, setMotivo] = useState('');
  const [estatusFinal, setEstatusFinal] = useState<string>('');
  const [cuadrillaId, setCuadrillaId] = useState('');
  const [cuadrillas, setCuadrillas] = useState<Cuadrilla[]>([]);
  const [colonia, setColonia] = useState<Colonia | null>(null);
  const [error, setError] = useState('');
  const [fotoAmpliada, setFotoAmpliada] = useState(false);
  useEffect(() => {
    if (reporte) {
      setCategoriaFinal(reporte.categoriaFinal);
      setPrioridadFinal(reporte.prioridadFinal);
      setEstatusFinal(reporte.estatus);
      setMotivo('');
      setCuadrillaId('');
      setColonia(null);
      contenedor.colonias.obtener(reporte.coloniaId).then(setColonia);
      contenedor.cuadrillas.listar().then((r) => setCuadrillas(r.items));
    }
  }, [reporte]);

  useEffect(() => {
    const compatibles = cuadrillas.filter((c) => c.activa && c.especialidad === categoriaFinal);
    if (compatibles.length > 0 && !compatibles.some((c) => c.id === cuadrillaId)) {
      setCuadrillaId(compatibles[0].id);
    }
    if (compatibles.length === 0) setCuadrillaId('');
  }, [cuadrillas, categoriaFinal]);

  if (!reporte) return null;
  const resuelto = reporte.estatus === 'Resuelto';
  const cambió = categoriaFinal !== reporte.categoriaSugerida || prioridadFinal !== reporte.prioridadSugerida;
  const compatibles = cuadrillas.filter((c) => c.activa && c.especialidad === categoriaFinal);

  const turnar = async () => {
    if (resuelto) { setError('Reporte resuelto: solo lectura'); return; }
    if (cambió && !motivo.trim()) { setError('Debe indicar motivo al corregir la IA'); return; }
    if (!cuadrillaId) { setError('Seleccione cuadrilla'); return; }
    setError('');
    if (cambió) {
      reporte.categoriaFinal = categoriaFinal as any;
      reporte.prioridadFinal = prioridadFinal as any;
      await contenedor.reportes.actualizar(reporte);
    }
    await turnarReporte(reporte.id, cuadrillaId, 'Capturista');
    onTurnado();
    onCerrar();
  };

  const cambiarEstatus = async () => {
    if (resuelto) { setError('Reporte resuelto: solo lectura'); return; }
    if (estatusFinal === 'Resuelto' && !motivo.trim()) { setError('Indique motivo para marcar como Resuelto'); return; }
    setError('');
    try {
      await cambiarEstatusReporte(reporte.id, estatusFinal as any, 'Capturista', motivo);
      onTurnado();
      onCerrar();
    } catch (e: any) { setError(e?.message ?? 'Error al cambiar estatus'); }
  };

  return (
    <>
    <PanelLateral abierto={abierto} titulo={`Detalle ${reporte.folio}`} onCerrar={onCerrar}>
      <div className="space-y-6 p-4">
        {resuelto && <div className="rounded-lg bg-institucional-100 border border-institucional-200 p-3 text-sm font-medium text-institucional-900">Reporte resuelto — solo lectura. No se permiten cambios de categoría, prioridad, estatus ni asignación de cuadrilla.</div>}
        <div><BadgeCanal canal={reporte.canalOrigen} /> <BadgePrioridad prioridad={reporte.prioridadFinal} /></div>
        <div><strong>Texto original:</strong><p className="text-sm mt-1">{reporte.textoOriginal}</p></div>
        <div><strong>Colonia:</strong> {colonia?.nombre ?? reporte.coloniaId}</div>
        <div><strong>Referencia:</strong> {reporte.direccionReferencia || '—'}</div>
        {reporte.fotoUrl && <img src={reporte.fotoUrl} alt="foto" className="rounded-lg max-h-48 cursor-pointer" onClick={() => setFotoAmpliada(true)} />}
        <div className="border-t pt-4 space-y-2">
          <p className="text-sm"><strong>Sugerido IA:</strong> {reporte.categoriaSugerida} · {reporte.prioridadSugerida}</p>
          <p className="text-sm"><strong>Motivo prioridad:</strong> {reporte.motivoPrioridad}</p>
          <IndicadorConfianzaIA valor={reporte.nivelConfianzaIA} />
        </div>
        {resuelto ? (
          <>
            <div><strong>Categoría final:</strong> {reporte.categoriaFinal}</div>
            <div><strong>Prioridad final:</strong> {reporte.prioridadFinal}</div>
            <div><strong>Cuadrilla asignada:</strong> {reporte.cuadrillaAsignadaId ?? '—'}</div>
          </>
        ) : (
          <>
            <Selector etiqueta="Categoría final" value={categoriaFinal} opciones={categorias.map((c) => ({ valor: c, etiqueta: c }))} onChange={setCategoriaFinal} />
            <Selector etiqueta="Prioridad final" value={prioridadFinal} opciones={prioridades.map((p) => ({ valor: p, etiqueta: p }))} onChange={setPrioridadFinal} />
            {cambió && <AreaTexto etiqueta="Motivo del cambio" value={motivo} onChange={setMotivo} />}
            <Selector etiqueta="Cuadrilla compatible" value={cuadrillaId} opciones={compatibles.map((c) => ({ valor: c.id, etiqueta: c.nombre }))} onChange={setCuadrillaId} />
            <Selector etiqueta="Estatus" value={estatusFinal} opciones={estatuses.map((e) => ({ valor: e, etiqueta: e }))} onChange={setEstatusFinal} />
            {estatusFinal === 'Resuelto' && <p className="text-sm text-amber-600">Marcar como Resuelto bloqueará el reporte (solo lectura). Indique motivo.</p>}
            <Boton onClick={cambiarEstatus}>Cambiar estatus</Boton>
          </>
        )}
        {error && <p className="text-peligro-500 text-sm">{error}</p>}
        {!resuelto && <Boton onClick={turnar}>Turnar a Cuadrilla</Boton>}
      </div>
    </PanelLateral>
    <Modal abierto={fotoAmpliada} titulo="Fotografía" onCerrar={() => setFotoAmpliada(false)}>
      {reporte.fotoUrl && <img src={reporte.fotoUrl} alt="foto" className="w-full" />}
    </Modal>
    </>
  );
}