import { httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Cliente } from '../model/cliente';
import { ClienteService } from '../services/cliente.service';

// Lista de clientes. Se comparte con la pantalla de edicion para refrescarla sin recargar la pagina
@Service({ autoProvided: false })
export class ClienteStore {

    private readonly service = inject(ClienteService);

    readonly $clientes = httpResource<Cliente[]>(() => this.service.resourceUrl, { defaultValue: [] });

    reload() {
        this.$clientes.reload();
    }
}
