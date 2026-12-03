import React, { useState, useEffect } from 'react';
import { Boton, CampoTexto, AreaTexto, Selector, Icono } from '../ui';
import { contenedor, registrarLlamada } from '../../composicion';
import type { ReporteCiudadano } from '../../dominio';
import { fijarFolioBuscado } from './filtroFolio';

async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch { /* el navegador puede denegar el acceso; se usa el respaldo */ }
  try {
    const temporal = document.createElement('textarea');
    temporal.value = texto;
    temporal.style.position = 'fixed';
    temporal.style.opacity = '0';
    document.body.appendChild(temporal);
    temporal.select();
    const copiado = document.execCommand('copy');
    document.body.removeChild(temporal);
    return copiado;
  } catch { return false; }
}

export default function FormularioTelefonico() {
  const [colonias, setColonias] = useState<{ id: string; nombre: string }[]>([]);
  const [texto, setTexto] = useState('');
  const [coloniaId, setColoniaId] = useState('');
  const [referencia, setReferencia] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [creado, setCreado] = useState<ReporteCiudadano | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [errorCopia, setErrorCopia] = useState('');

  useEffect(() => {
    contenedor.colonias.listar().then((r) => {
      const items = r.items.map((c) => ({ id: c.id, nombre: c.nombre }));
      setColonias(items);
      if (items.length > 0) setColoniaId(items[0].id);
    });
  }, []);

  useEffect(() => {
    if (colonias.length > 0 && !colonias.some((c) => c.id === coloniaId)) {
      setColoniaId(colonias[0].id);
    }
  }, [colonias]);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim() || !coloniaId) { setError('Texto y colonia son obligatorios'); return; }
    setGuardando(true); setError('');
    try {
      const reporte = await registrarLlamada({ textoOriginal: texto, coloniaId, direccionReferencia: referencia }, 'Capturista');
      setCreado(reporte);
    } catch { setError('Error al registrar llamada'); }
    finally { setGuardando(false); }
  };

  const copiar = async () => {
    if (!creado) return;
    const ok = await copiarAlPortapapeles(creado.folio);
    setCopiado(ok);
    setErrorCopia(ok ? '' : 'No se pudo copiar automáticamente: seleccione el folio manualmente.');
  };

  const filtrarAlInstante = () => {
    if (!creado) return;
    fijarFolioBuscado(creado.folio);
    window.location.hash = '/bandeja';
  };

  const reiniciar = () => {
    setCreado(null); setTexto(''); setReferencia(''); setError('');
    setCopiado(false); setErrorCopia('');
  };

  return (
    <div className="max-w-xl space-y-6 p-4">
      {creado ? (
        <section className="bg-white rounded-2xl border border-institucional-200 shadow-sm p-6 space-y-5 animate-fade-in">
          <div className="flex items-center gap-2">
            <Icono nombre="check_circle" className="text-exito-500" />
            <h2 className="text-xl font-bold text-institucional-900">Llamada registrada y clasificada</h2>
          </div>
          <p className="text-sm text-institucional-500">El reporte quedó guardado con la clasificación automática simulada. Utilice el folio para darle seguimiento.</p>

          <div className="rounded-xl bg-institucional-50 border border-institucional-100 p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-institucional-500">Folio generado</span>
            <div className="flex items-stretch gap-2 mt-2">
              <input
                readOnly
                value={creado.folio}
                aria-label="Folio generado"
                onFocus={(e) => e.target.select()}
                className="font-mono text-lg font-bold text-institucional-900 bg-white border border-institucional-200 rounded-lg px-3 py-2 flex-1 min-w-0"
              />
              <Boton variante="secundario" onClick={copiar}>
                <Icono nombre={copiado ? 'check' : 'content_copy'} className="text-base" />{copiado ? 'Copiado' : 'Copiar'}
              </Boton>
            </div>
            {errorCopia && <p className="text-xs text-peligro-500 mt-2">{errorCopia}</p>}
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><dt className="text-institucional-500">Categoría asignada</dt><dd className="font-medium text-institucional-900">{creado.categoriaFinal}</dd></div>
            <div><dt className="text-institucional-500">Prioridad asignada</dt><dd className="font-medium text-institucional-900">{creado.prioridadFinal}</dd></div>
            <div><dt className="text-institucional-500">Colonia</dt><dd className="font-medium text-institucional-900">{colonias.find((c) => c.id === creado.coloniaId)?.nombre ?? creado.coloniaId}</dd></div>
            <div><dt className="text-institucional-500">Confianza IA</dt><dd className="font-medium text-institucional-900">{creado.nivelConfianzaIA}%</dd></div>
          </dl>

          {creado.requiereRevisionManual && (
            <p className="flex items-start gap-2 rounded-lg border border-alerta-500 bg-institucional-50 p-3 text-sm text-alerta-500">
              <Icono nombre="warning" className="text-base" /> Confianza menor a 75%: este reporte requiere revisión manual en la bandeja.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Boton onClick={filtrarAlInstante}><Icono nombre="filter_list" className="text-base" />Ver en la bandeja (filtrar por folio)</Boton>
            <Boton variante="secundario" onClick={reiniciar}><Icono nombre="add_call" className="text-base" />Registrar otra llamada</Boton>
          </div>
        </section>
      ) : (
        <form onSubmit={guardar} className="max-w-xl space-y-6 p-4">
          <h2 className="text-xl font-bold mb-2">Registro Manual de Llamada Telefónica</h2>
          <AreaTexto etiqueta="Texto reportado" value={texto} onChange={setTexto} />
          <Selector etiqueta="Colonia" value={coloniaId} opciones={colonias.map((c) => ({ valor: c.id, etiqueta: c.nombre }))} onChange={setColoniaId} />
          <CampoTexto etiqueta="Dirección de referencia" value={referencia} onChange={setReferencia} />
          {error && <p className="text-peligro-500 text-sm">{error}</p>}
          <Boton type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar y clasificar'}</Boton>
        </form>
      )}
    </div>
  );
}
