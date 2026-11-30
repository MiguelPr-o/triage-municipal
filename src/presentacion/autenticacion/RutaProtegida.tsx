import React from 'react';
import { useSesion } from './ContextoSesion';
import type { Rol } from '../../dominio/entidades';
import { Icono } from '../ui';

export function RutaProtegida({ children, roles }: { children: React.ReactNode; roles?: Rol[] }) {
  const { usuario, cargando } = useSesion();
  if (cargando) {
    return <div className="p-6"><div className="animate-pulse h-4 bg-institucional-100 rounded w-1/2" /></div>;
  }
  if (!usuario) {
    window.location.hash = '#/login';
    return null;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Icono nombre="lock" className="text-5xl text-peligro-500" />
        <h2 className="mt-4 text-xl font-semibold text-institucional-900">Acceso denegado</h2>
        <p className="mt-2 text-institucional-500">Tu rol ({usuario.rol}) no tiene permiso para esta sección.</p>
      </div>
    );
  }
  return <>{children}</>;
}