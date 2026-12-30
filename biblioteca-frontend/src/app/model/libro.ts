// Igual a LibroDTO del backend. Cada libro es un ejemplar fisico: el isbn se puede repetir
export interface Libro {
    idLibro?: number;
    titulo: string;
    autor: string;
    // 10 o 13 caracteres, sin guiones
    isbn: string;
    // false = reservado
    disponible: boolean;
    // null solo mientras no se elige en el formulario
    idCategoria: number | null;
    // Solo lectura: lo envia el backend para la tabla
    nombreCategoria?: string;
}
