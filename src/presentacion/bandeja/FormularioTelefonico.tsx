import React, { useState, useEffect } from 'react';
import { Boton, CampoTexto, AreaTexto, Selector } from '../ui';
import { contenedor, registrarLlamada } from '../../composicion';


export default function FormularioTelefonico() {

  const [colonias, setColonias] = useState<{ id: string; nombre: string }[]>([]);
  const [texto, setTexto] = useState('');
  const [coloniaId, setColoniaId] = useState('');
  const [referencia, setReferencia] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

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
      await registrarLlamada({ textoOriginal: texto, coloniaId, direccionReferencia: referencia }, 'Capturista');
      window.location.assign('/bandeja');
    } catch (err) { setError('Error al registrar llamada'); }
    finally { setGuardando(false); }
  };

  return (
    <form onSubmit={guardar} className="max-w-xl space-y-6 p-4">
      <h2 className="text-xl font-bold mb-2">Registro Manual de Llamada Telefónica</h2>
      <AreaTexto etiqueta="Texto reportado" value={texto} onChange={setTexto} />
      <Selector etiqueta="Colonia" value={coloniaId} opciones={colonias.map((c) => ({ valor: c.id, etiqueta: c.nombre }))} onChange={setColoniaId} />
      <CampoTexto etiqueta="Dirección de referencia" value={referencia} onChange={setReferencia} />
      {error && <p className="text-peligro-500 text-sm">{error}</p>}
      <Boton type="submit" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar y clasificar'}</Boton>
    </form>
  );
}