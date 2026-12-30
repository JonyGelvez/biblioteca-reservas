import { Cliente } from './cliente';

// Igual a ReservaDTO del backend (solo lectura)
export interface Reserva {
    idReserva: number;
    // LocalDateTime del servidor, ej. "2026-12-31T10:15:00"
    fechaReserva: string;
    cliente: Cliente;
    detalleReserva: DetalleReserva[];
}

// Igual a DetalleReservaDTO
export interface DetalleReserva {
    idDetalleReserva: number;
    libro: LibroResumen;
}

// Igual a LibroResumenDTO
export interface LibroResumen {
    idLibro: number;
    titulo: string;
    autor: string;
}

// Igual a ReservaRequestDTO: cuerpo del POST. La fecha la asigna el servidor
export interface ReservaRequest {
    idCliente: number;
    detalleReserva: { idLibro: number }[];
}
