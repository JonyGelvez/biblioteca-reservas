import { httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Libro } from '../model/libro';
import { LibroService } from '../services/libro.service';

// Libro que se esta editando. Sin id (pantalla "nuevo") no hace ninguna peticion
@Service({ autoProvided: false })
export class LibroEditStore {

    private readonly service = inject(LibroService);

    readonly $id = signal<number | undefined>(undefined);

    readonly $libro = httpResource<Libro>(() => {
        const id = this.$id();
        return id === undefined ? undefined : `${this.service.resourceUrl}/${id}`;
    });

    setId(id: number | undefined) {
        this.$id.set(id);
    }
}
