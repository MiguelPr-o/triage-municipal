import React, { useState } from 'react';
import { useSesion } from './ContextoSesion';
import { CampoTexto, Boton, EstadoCarga } from '../ui';
import { ErrorAutenticacion } from '../../dominio/errores';

export default function Login() {
  const { iniciarSesion, cargando } = useSesion();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!correo.trim()) {
      setError('El correo es obligatorio.');
      return;
    }
    setEnviando(true);
    try {
      await iniciarSesion(correo.trim(), password);
      window.location.hash = '#/bandeja';
    } catch (err) {
      if (err instanceof ErrorAutenticacion) setError('Credenciales inválidas. Verifica tu correo.');
      else setError('Ocurrió un error al iniciar sesión.');
    } finally {
      setEnviando(false);
    }
  };

  const demo = async (c: string) => {
    setCorreo(c);
    setPassword('demo');
    setError(null);
    setEnviando(true);
    try {
      await iniciarSesion(c, 'demo');
      window.location.hash = '#/bandeja';
    } catch (err) {
      if (err instanceof ErrorAutenticacion) setError('Credenciales inválidas.');
      else setError('Error al iniciar sesión.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-institucional-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-institucional-100 p-8">
        <h1 className="text-2xl font-bold text-institucional-900 mb-1">Triage Municipal</h1>
        <p className="text-institucional-500 mb-6">Inicio de sesión para personal operativo</p>
        {cargando && enviando ? <EstadoCarga /> : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <CampoTexto etiqueta="Correo electrónico" value={correo} onChange={setCorreo} placeholder="usuario@municipio.gob" type="email" />
          <CampoTexto etiqueta="Contraseña" value={password} onChange={setPassword} type="password" />
          {error && <p className="text-sm text-peligro-500">{error}</p>}
          <Boton type="submit" disabled={enviando}>Iniciar sesión</Boton>
        </form>
        <div className="mt-6 border-t border-institucional-100 pt-4">
          <p className="text-xs text-institucional-500 mb-2">Accesos rápidos de demostración</p>
          <div className="flex flex-wrap gap-2">
            <Boton variante="secundario" onClick={() => demo('capturista@municipio.gob')}>Capturista</Boton>
            <Boton variante="secundario" onClick={() => demo('supervisor@municipio.gob')}>Supervisor</Boton>
            <Boton variante="secundario" onClick={() => demo('admin@municipio.gob')}>Admin</Boton>
          </div>
        </div>
      </div>
    </div>
  );
}