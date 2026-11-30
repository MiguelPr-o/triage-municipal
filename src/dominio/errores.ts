export class ErrorNegocio extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorNegocio';
  }
}
export class ErrorValidacion extends ErrorNegocio {
  constructor(mensaje: string, public campo?: string) {
    super(mensaje);
    this.name = 'ErrorValidacion';
  }
}
export class ErrorAutenticacion extends ErrorNegocio {
  constructor(mensaje = 'Credenciales inválidas') {
    super(mensaje);
    this.name = 'ErrorAutenticacion';
  }
}
export class ErrorNoEncontrado extends ErrorNegocio {
  constructor(mensaje = 'Recurso no encontrado') {
    super(mensaje);
    this.name = 'ErrorNoEncontrado';
  }
}
export class ErrorPermisos extends ErrorNegocio {
  constructor(mensaje = 'Sin permisos suficientes') {
    super(mensaje);
    this.name = 'ErrorPermisos';
  }
}