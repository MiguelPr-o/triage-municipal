
import { Tabla, BadgePrioridad, BadgeCanal, IndicadorConfianzaIA } from '../ui';
import type { ReporteCiudadano } from '../../dominio';

export function TablaBandeja({ datos, onFila }: { datos: ReporteCiudadano[]; onFila: (r: ReporteCiudadano) => void }) {
  const columnas = [
    { clave: 'folio', titulo: 'Folio' },
    { clave: 'canal', titulo: 'Canal', render: (r: ReporteCiudadano) => <BadgeCanal canal={r.canalOrigen} /> },
    { clave: 'categoria', titulo: 'Categoría', render: (r: ReporteCiudadano) => r.categoriaFinal },
    { clave: 'prioridad', titulo: 'Prioridad', render: (r: ReporteCiudadano) => <BadgePrioridad prioridad={r.prioridadFinal} /> },
    { clave: 'confianza', titulo: 'Confianza IA', render: (r: ReporteCiudadano) => <IndicadorConfianzaIA valor={r.nivelConfianzaIA} /> },
    { clave: 'estatus', titulo: 'Estatus' },
    { clave: 'fecha', titulo: 'Recibido', render: (r: ReporteCiudadano) => new Date(r.fechaCreacion).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) },
  ];
  return <Tabla columnas={columnas} datos={datos} onFila={onFila} />;
}