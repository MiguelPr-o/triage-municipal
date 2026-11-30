import type { Categoria, Prioridad } from '../dominio';

export interface ResultadoNLP {
  categoria: Categoria;
  confianza: number;
  prioridad: Prioridad;
}

export function clasificarTexto(texto: string): ResultadoNLP {
  const t = texto.toLowerCase();
  let categoria: Categoria = 'Bache';
  if (t.includes('fuga') || t.includes('agua')) categoria = 'Fuga de agua';
  else if (t.includes('drenaje') || t.includes('alcantarilla')) categoria = 'Drenaje colapsado';
  else if (t.includes('luz') || t.includes('alumbrado') || t.includes('lámpara')) categoria = 'Alumbrado público';
  else if (t.includes('basura')) categoria = 'Acumulación de basura';
  else if (t.includes('bache') || t.includes('hoyo')) categoria = 'Bache';
  const confianza = 60 + Math.floor(Math.random() * 35);
  const prioridad: Prioridad = (categoria === 'Fuga de agua' || categoria === 'Drenaje colapsado') ? 'Alta' : 'Media';
  return { categoria, confianza, prioridad };
}