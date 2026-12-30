import { Service, signal } from '@angular/core';
import { form, maxLength, required } from '@angular/forms/signals';
import { Categoria } from '../../model/categoria';

// En una categoria nueva se propone estado = true (activa)
const nuevaCategoria = (): Categoria => ({ nombre: '', descripcion: '', estado: true });

@Service({ autoProvided: false })
export class CategoriaForm {

    readonly $model = signal<Categoria>(nuevaCategoria());

    readonly form = form(this.$model, (c) => {
        required(c.nombre, { message: 'El nombre es obligatorio' });
        maxLength(c.nombre, 50, { message: 'Máximo 50 caracteres' });
        required(c.descripcion, { message: 'La descripción es obligatoria' });
        maxLength(c.descripcion, 150, { message: 'Máximo 150 caracteres' });
    });

    reset(categoria?: Categoria) {
        this.$model.set(categoria ? { ...categoria } : nuevaCategoria());
    }
}
