import { Service, signal } from '@angular/core';
import { form, maxLength, pattern, required } from '@angular/forms/signals';
import { Libro } from '../../model/libro';

// Todo libro nuevo queda disponible (el backend lo fuerza en POST)
const nuevoLibro = (): Libro => ({ titulo: '', autor: '', isbn: '', disponible: true, idCategoria: null });

@Service({ autoProvided: false })
export class LibroForm {

    readonly $model = signal<Libro>(nuevoLibro());

    readonly form = form(this.$model, (l) => {
        required(l.titulo, { message: 'El título es obligatorio' });
        maxLength(l.titulo, 150, { message: 'Máximo 150 caracteres' });
        required(l.autor, { message: 'El autor es obligatorio' });
        maxLength(l.autor, 100, { message: 'Máximo 100 caracteres' });
        // ISBN-10 (puede terminar en X) o ISBN-13, sin guiones. Solo se valida el formato
        required(l.isbn, { message: 'El ISBN es obligatorio' });
        pattern(l.isbn, /^(\d{9}[\dX]|\d{13})$/, { message: 'El ISBN debe tener 10 o 13 caracteres, sin guiones' });
        required(l.idCategoria, { message: 'La categoría es obligatoria' });
    });

    reset(libro?: Libro) {
        this.$model.set(libro ? { ...libro } : nuevoLibro());
    }
}
