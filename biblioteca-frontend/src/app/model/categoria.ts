// Igual a CategoriaDTO del backend
export interface Categoria {
    idCategoria?: number;
    nombre: string;
    descripcion: string;
    // true = activa
    estado: boolean;
}
