/**
 * Intención de filtro por folio compartida entre el alta telefónica y la bandeja.
 *
 * La navegación de la app es por hash (sin recarga), por lo que basta con un
 * valor en memoria: no se accede a repositorios ni a localStorage desde la UI.
 */
let folioBuscado = '';

export function fijarFolioBuscado(folio: string): void {
  folioBuscado = folio.trim();
}

/** Solo lee; no consume el valor (seguro con el doble render de StrictMode). */
export function leerFolioBuscado(): string {
  return folioBuscado;
}

export function limpiarFolioBuscado(): void {
  folioBuscado = '';
}
