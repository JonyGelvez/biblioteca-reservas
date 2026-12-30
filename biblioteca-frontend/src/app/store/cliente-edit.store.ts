import { httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Cliente } from '../model/cliente';
import { ClienteService } from '../services/cliente.service';

// Cliente que se esta editando. Sin id (pantalla "nuevo") no hace ninguna peticion
@Service({ autoProvided: false })
export class ClienteEditStore {

    private readonly service = inject(ClienteService);

    readonly $id = signal<number | undefined>(undefined);

    readonly $cliente = httpResource<Cliente>(() => {
        const id = this.$id();
        return id === undefined ? undefined : `${this.service.resourceUrl}/${id}`;
    });

    setId(id: number | undefined) {
        this.$id.set(id);
    }
}
