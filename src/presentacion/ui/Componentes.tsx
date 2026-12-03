import React, { useState } from 'react';
import type { Prioridad, CanalOrigen, RegistroBitacora, Usuario, Rol } from '../../dominio';

export function Icono({ nombre, className = '' }: { nombre: string; className?: string }) {
  return <span className={`material-symbols-outlined ${className}`}>{nombre}</span>;
}

export function Boton({ children, variante = 'primario', onClick, disabled, type = 'button' }: { children: React.ReactNode; variante?: 'primario' | 'secundario' | 'peligro' | 'fantasma'; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  const base = 'inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all disabled:opacity-50';
  const v = {
    primario: 'bg-institucional-600 text-white hover:bg-institucional-700',
    secundario: 'bg-institucional-100 text-institucional-700 hover:bg-institucional-200',
    peligro: 'bg-peligro-500 text-white hover:opacity-90',
    fantasma: 'text-institucional-600 hover:bg-institucional-50',
  }[variante];
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${v}`}>{children}</button>;
}

export function CampoTexto({ etiqueta, value, onChange, placeholder, type = 'text' }: { etiqueta?: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="flex flex-col gap-1">
      {etiqueta && <span className="text-sm font-medium text-institucional-900">{etiqueta}</span>}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="px-3 py-2 rounded-lg border border-institucional-200 focus:outline-none focus:ring-2 focus:ring-institucional-500" />
    </label>
  );
}

export function AreaTexto({ etiqueta, value, onChange, rows = 4 }: { etiqueta?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="flex flex-col gap-1">
      {etiqueta && <span className="text-sm font-medium text-institucional-900">{etiqueta}</span>}
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className="px-3 py-2 rounded-lg border border-institucional-200 focus:outline-none focus:ring-2 focus:ring-institucional-500 resize-y" />
    </label>
  );
}

export function Selector<T extends string>({ etiqueta, value, opciones, onChange }: { etiqueta?: string; value: T; opciones: { valor: T; etiqueta: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="flex flex-col gap-1">
      {etiqueta && <span className="text-sm font-medium text-institucional-900">{etiqueta}</span>}
      <select value={value} onChange={(e) => onChange(e.target.value as T)} className="px-3 py-2 rounded-lg border border-institucional-200 focus:outline-none focus:ring-2 focus:ring-institucional-500 bg-white">
        {opciones.map((o) => <option key={o.valor} value={o.valor}>{o.etiqueta}</option>)}
      </select>
    </label>
  );
}

export function Interruptor({ etiqueta, checked, onChange }: { etiqueta?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <button type="button" onClick={() => onChange(!checked)} className={`w-11 h-6 rounded-full transition-colors ${checked ? 'bg-institucional-600' : 'bg-institucional-200'}`}>
        <span className={`block w-5 h-5 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
      {etiqueta && <span className="text-sm">{etiqueta}</span>}
    </label>
  );
}

export function Modal({ abierto, titulo, children, onCerrar }: { abierto: boolean; titulo?: string; children: React.ReactNode; onCerrar: () => void }) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{titulo}</h3>
          <button onClick={onCerrar} className="text-institucional-500 hover:text-institucional-900">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PanelLateral({ abierto, titulo, children, onCerrar }: { abierto: boolean; titulo?: string; children: React.ReactNode; onCerrar: () => void }) {
  return (
    <div className={`fixed inset-y-0 right-0 z-40 w-96 bg-white shadow-2xl transform transition-transform ${abierto ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="flex justify-between items-center p-4 border-b">
        <h3 className="font-semibold">{titulo}</h3>
        <button onClick={onCerrar}>✕</button>
      </div>
      <div className="p-4 overflow-y-auto h-full">{children}</div>
    </div>
  );
}

export function Tabla<T>({ columnas, datos, onFila }: { columnas: { clave: string; titulo: string; render?: (r: T) => React.ReactNode }[]; datos: T[]; onFila?: (r: T) => void }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-institucional-100">
      <table className="min-w-full text-sm">
        <thead className="bg-institucional-50">
          <tr>{columnas.map((c) => <th key={c.clave} className="text-left px-4 py-3 font-semibold text-institucional-700">{c.titulo}</th>)}</tr>
        </thead>
        <tbody>
          {datos.map((r, i) => (
            <tr key={i} className="border-t border-institucional-100 hover:bg-institucional-50 cursor-pointer" onClick={() => onFila?.(r)}>
              {columnas.map((c) => <td key={c.clave} className="px-4 py-3">{c.render ? c.render(r) : String((r as any)[c.clave])}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Paginacion({ pagina, total, onChange }: { pagina: number; total: number; onChange: (p: number) => void }) {
  return (
    <div className="flex items-center gap-2 justify-center mt-4">
      <Boton variante="secundario" onClick={() => onChange(Math.max(1, pagina - 1))} disabled={pagina <= 1}>Anterior</Boton>
      <span className="text-sm">Página {pagina} de {total}</span>
      <Boton variante="secundario" onClick={() => onChange(Math.min(total, pagina + 1))} disabled={pagina >= total}>Siguiente</Boton>
    </div>
  );
}

export function TarjetaKPI({ titulo, valor, icono }: { titulo: string; valor: string | number; icono?: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-institucional-100 p-5 flex items-center gap-4">
      {icono && <Icono nombre={icono} className="text-institucional-500" />}
      <div>
        <p className="text-sm text-institucional-500">{titulo}</p>
        <p className="text-2xl font-bold text-institucional-900">{valor}</p>
      </div>
    </div>
  );
}

export function LineaTiempoBitacora({ registros }: { registros: RegistroBitacora[] }) {
  return (
    <ol className="relative border-l border-institucional-200 ml-3">
      {registros.map((r) => (
        <li key={r.id} className="mb-6 ml-4">
          <div className="absolute w-3 h-3 bg-institucional-500 rounded-full -left-1.5 mt-1.5" />
          <time className="text-xs text-institucional-500">{new Date(r.timestamp).toLocaleString('es-MX')}</time>
          <h4 className="font-semibold">{r.accion}</h4>
          <p className="text-sm">{r.valorAnterior} → {r.valorNuevo}</p>
          <p className="text-xs text-institucional-500">{r.usuarioNombre} {r.motivo && `· ${r.motivo}`}</p>
        </li>
      ))}
    </ol>
  );
}

const prioridadColor: Record<Prioridad, string> = { Alta: 'bg-peligro-500', Media: 'bg-alerta-500', Baja: 'bg-exito-500' };
export function BadgePrioridad({ prioridad }: { prioridad: Prioridad }) {
  return <span className={`${prioridadColor[prioridad]} text-white text-xs font-semibold px-2 py-1 rounded-full`}>{prioridad}</span>;
}

const canalIcono: Record<CanalOrigen, string> = { WhatsApp: 'chat', Facebook: 'thumb_up', Llamada: 'call' };
export function BadgeCanal({ canal }: { canal: CanalOrigen }) {
  return <span className="inline-flex items-center gap-1 bg-institucional-100 text-institucional-700 text-xs font-semibold px-2 py-1 rounded-full"><Icono nombre={canalIcono[canal]} className="text-sm" />{canal}</span>;
}

export function IndicadorConfianzaIA({ valor }: { valor: number }) {
  const alerta = valor < 75;
  return (
    <div className="flex items-center gap-2">
      <div className="w-32 h-2 bg-institucional-100 rounded-full overflow-hidden">
        <div className={`h-full ${alerta ? 'bg-peligro-500' : 'bg-exito-500'}`} style={{ width: `${valor}%` }} />
      </div>
      <span className={`text-sm font-semibold ${alerta ? 'text-peligro-500' : 'text-exito-500'}`}>{valor}%</span>
      {alerta && <Icono nombre="warning" className="text-peligro-500 text-sm" />}
    </div>
  );
}

export function EstadoCarga() {
  return <div className="animate-pulse space-y-3"><div className="h-4 bg-institucional-100 rounded w-3/4" /><div className="h-4 bg-institucional-100 rounded w-1/2" /><div className="h-4 bg-institucional-100 rounded w-5/6" /></div>;
}

export function EstadoVacio({ mensaje = 'Sin datos' }: { mensaje?: string }) {
  return <div className="text-center py-10 text-institucional-500"><Icono nombre="inbox" className="text-4xl" /><p className="mt-2">{mensaje}</p></div>;
}

export function EstadoError({ mensaje = 'Ocurrió un error', onReintentar }: { mensaje?: string; onReintentar?: () => void }) {
  return (
    <div className="text-center py-10 text-peligro-500">
      <Icono nombre="error" className="text-4xl" />
      <p className="mt-2">{mensaje}</p>
      {onReintentar && <div className="mt-4"><Boton variante="secundario" onClick={onReintentar}>Reintentar</Boton></div>}
    </div>
  );
}

export type KpiResumen = { titulo: string; valor: string | number; icono?: string };

/** Elemento del menú lateral. `roles` enumera los roles con permiso; si se omite, es visible para todos. */
export type ElementoNav = {
  ruta: string;
  etiqueta: string;
  icono: string;
  roles?: Rol[];
};

export const NAV_ITEMS: ElementoNav[] = [
  { ruta: '#/bandeja', etiqueta: 'Bandeja de triage', icono: 'inbox' },
  { ruta: '#/bandeja/nuevo-telefonico', etiqueta: 'Nuevo reporte telefónico', icono: 'add_call' },
  { ruta: '#/bitacora', etiqueta: 'Bitácora de transparencia', icono: 'history' },
  { ruta: '#/metricas', etiqueta: 'Métricas y equidad', icono: 'analytics' },
  { ruta: '#/catalogos', etiqueta: 'Catálogos', icono: 'settings' },
  // Gestión de usuarios: acceso exclusivo para Admin.
  { ruta: '#/usuarios', etiqueta: 'Gestión de usuarios', icono: 'manage_accounts', roles: ['Admin'] },
];

/** True cuando el rol activo tiene permiso para ver el elemento del menú. */
export function tienePermisoNav(item: ElementoNav, rol?: Rol): boolean {
  return !item.roles || (rol !== undefined && item.roles.includes(rol));
}

export function AppShell({ children, titulo = 'Triage Municipal', usuario, onCerrarSesion, kpis }: { children: React.ReactNode; titulo?: string; usuario?: Usuario | null; onCerrarSesion?: () => void; kpis?: KpiResumen[] }) {
  const [colapsado, setColapsado] = useState(false);
  // Ocultar en el menú cualquier apartado para el que el rol activo no tiene permiso.
  const navVisibles = NAV_ITEMS.filter((item) => tienePermisoNav(item, usuario?.rol));
  const rutaActiva = window.location.hash;
  const iniciales = usuario ? usuario.nombre.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() : '?';
  return (
    <div className="flex min-h-screen bg-institucional-50">
      <aside className={`${colapsado ? 'w-16' : 'w-64'} bg-institucional-900 text-white transition-all flex flex-col`}>
        <div className="p-4 font-bold border-b border-white/10">{colapsado ? 'TM' : titulo}</div>
        <button onClick={() => setColapsado(!colapsado)} className="m-2 self-start text-white/70 hover:text-white rounded-lg p-1" aria-label="Colapsar barra lateral">
          <Icono nombre={colapsado ? 'chevron_right' : 'chevron_left'} />
        </button>
        <nav className="flex-1 px-2 space-y-1" aria-label="Navegación principal">
          {navVisibles.map((item) => {
            const activo = rutaActiva === item.ruta;
            return (
              <a key={item.ruta} href={item.ruta} aria-current={activo ? 'page' : undefined}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activo ? 'bg-institucional-700 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white'} ${colapsado ? 'justify-center' : ''}`}
                title={item.etiqueta}>
                <Icono nombre={item.icono} className="text-lg" />
                {!colapsado && <span>{item.etiqueta}</span>}
              </a>
            );
          })}
        </nav>
        {usuario && !colapsado && (
          <div className="p-4 border-t border-white/10 text-xs text-white/70">
            <p className="font-semibold text-white">{usuario.nombre}</p>
            <p>{usuario.rol}</p>
          </div>
        )}
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-institucional-100 px-6 py-3 flex justify-between items-center gap-4">
          <h1 className="font-semibold text-institucional-900 truncate">{titulo}</h1>
          <div className="flex items-center gap-3">
            {usuario && (
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-institucional-600 text-white flex items-center justify-center text-sm font-semibold">{iniciales}</div>
                <div className="hidden sm:block text-sm">
                  <p className="font-medium text-institucional-900 leading-tight">{usuario.nombre}</p>
                  <p className="text-institucional-500 leading-tight">{usuario.rol}</p>
                </div>
              </div>
            )}
            {onCerrarSesion && <Boton variante="fantasma" onClick={onCerrarSesion}>Salir</Boton>}
          </div>
        </header>
        <main className="p-6 flex-1 space-y-6">
          {kpis && kpis.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.map((k, i) => <TarjetaKPI key={i} titulo={k.titulo} valor={k.valor} icono={k.icono} />)}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
