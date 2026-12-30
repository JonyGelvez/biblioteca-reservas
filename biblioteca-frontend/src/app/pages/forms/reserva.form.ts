import { Service, signal } from '@angular/core';
import { form, minLength, required } from '@angular/forms/signals';
import { ReservaRequest } from '../../model/reserva';

// Datos de la pantalla: el cliente elegido y los ids de los libros marcados
export interface ReservaModel {
    // null solo mientras no se elige en el formulario
    idCliente: number | null;
    idsLibros: number[];
}

const nuevaReserva = (): ReservaModel => ({ idCliente: null, idsLibros: [] });

@Service({ autoProvided: false })
export class ReservaForm {

    readonly $model = signal<ReservaModel>(nuevaReserva());

    readonly form = form(this.$model, (r) => {
        required(r.idCliente, { message: 'El cliente es obligatorio' });
        minLength(r.idsLibros, 1, { message: 'Marca al menos un libro' });
    });

    // Los libros se marcan con casillas en la tabla, no con un control del formulario
    setLibros(idsLibros: number[]) {
        this.$model.update((m) => ({ ...m, idsLibros }));
    }

    toRequest(model: ReservaModel): ReservaRequest | undefined {
        return model.idCliente === null
            ? undefined
            : { idCliente: model.idCliente, detalleReserva: model.idsLibros.map((idLibro) => ({ idLibro })) };
    }

    reset() {
        this.$model.set(nuevaReserva());
    }
}
