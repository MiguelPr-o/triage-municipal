import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Usuario } from '../../dominio/entidades';
import { login as loginUC } from '../../composicion';
import { ErrorAutenticacion } from '../../dominio/errores';

interface ValorSesion {
  usuario: Usuario | null;
  cargando: boolean;
  iniciarSesion: (correo: string, password: string) => Promise<void>;
  cerrarSesion: () => void;
}

const ClaveSesion = 'sesion_activa';
const Contexto = createContext<ValorSesion | undefined>(undefined);

export function ProveedorSesion({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ClaveSesion);
      if (raw) setUsuario(JSON.parse(raw) as Usuario);
    } catch {
      localStorage.removeItem(ClaveSesion);
    }
    setCargando(false);
  }, []);

  const iniciarSesion = async (correo: string, password: string) => {
    setCargando(true);
    try {
      const u = await loginUC(correo, password);
      setUsuario(u);
      localStorage.setItem(ClaveSesion, JSON.stringify(u));
    } finally {
      setCargando(false);
    }
  };

  const cerrarSesion = () => {
    setUsuario(null);
    localStorage.removeItem(ClaveSesion);
  };

  return (
    <Contexto.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion }}>
      {children}
    </Contexto.Provider>
  );
}

export function useSesion() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useSesion debe usarse dentro de ProveedorSesion');
  return ctx;
}

export { ErrorAutenticacion };