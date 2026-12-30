// Igual a ClienteDTO del backend
export interface Cliente {
    idCliente?: number;
    nombres: string;
    apellidos: string;
    // Texto para no perder el cero inicial
    cedula: string;
    email: string;
}
