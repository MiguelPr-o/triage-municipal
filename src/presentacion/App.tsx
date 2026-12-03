import React, { useEffect, useState } from 'react';
import { ProveedorSesion, useSesion, RutaProtegida, Login } from './autenticacion';
import { AppShell } from './ui';
import { PaginaBandeja, FormularioTelefonico } from './bandeja';
import Catalogos from './catalogos/Catalogos';
import Bitacora from './bitacora';
import Metricas from './metricas';
import { Usuarios } from './usuarios';

function useHashPath() {
  const [path, setPath] = useState(window.location.hash.replace(/^#/, '') || '/');
  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace(/^#/, '') || '/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return path;
}

function navegar(ruta: string) {
  window.location.hash = ruta;
}

function Shell({ children }: { children: React.ReactNode }) {
  const { usuario, cerrarSesion } = useSesion();
  return <AppShell titulo="Triage Municipal Inteligente" usuario={usuario} onCerrarSesion={cerrarSesion}>{children}</AppShell>;
}

function Contenido() {
  const { usuario } = useSesion();
  const path = useHashPath();
  if (!usuario) return <Login />;
  if (path === '/login') { navegar('/bandeja'); return null; }
  if (path === '/bandeja') return <Shell><PaginaBandeja /></Shell>;
  if (path === '/bandeja/nuevo-telefonico') return <Shell><FormularioTelefonico /></Shell>;
  if (path === '/bitacora') return <Shell><Bitacora /></Shell>;
  if (path === '/metricas') return <Shell><Metricas /></Shell>;
  if (path === '/catalogos') return <Shell><RutaProtegida roles={['Admin']}><Catalogos /></RutaProtegida></Shell>;
  if (path === '/usuarios') return <Shell><RutaProtegida roles={['Admin']}><Usuarios /></RutaProtegida></Shell>;
  return <Shell><PaginaBandeja /></Shell>;
}

export default function App() {
  return (
    <ProveedorSesion>
      <Contenido />
    </ProveedorSesion>
  );
}