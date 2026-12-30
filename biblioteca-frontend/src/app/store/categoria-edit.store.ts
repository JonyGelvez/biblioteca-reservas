import { httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Categoria } from '../model/categoria';
import { CategoriaService } from '../services/categoria.service';

// Categoria que se esta editando. Sin id (pantalla "nueva") no hace ninguna peticion
@Service({ autoProvided: false })
export class CategoriaEditStore {

    private readonly service = inject(CategoriaService);

    readonly $id = signal<number | undefined>(undefined);

    readonly $categoria = httpResource<Categoria>(() => {
        const id = this.$id();
        return id === undefined ? undefined : `${this.service.resourceUrl}/${id}`;
    });

    setId(id: number | undefined) {
        this.$id.set(id);
    }
}
