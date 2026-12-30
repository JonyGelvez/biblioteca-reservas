import { httpResource } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Reserva } from '../model/reserva';
import { ReservaService } from '../services/reserva.service';

// Lista de reservas. Sin cliente elegido ("Todos") usa /v1/reservas; con cliente, /v1/reservas/cliente/{id}
@Service({ autoProvided: false })
export class ReservaStore {

    private readonly service = inject(ReservaService);

    readonly $idCliente = signal<number | null>(null);

    readonly $reservas = httpResource<Reserva[]>(() => {
        const idCliente = this.$idCliente();
        return idCliente === null ? this.service.resourceUrl : this.service.clienteUrl(idCliente);
    }, { defaultValue: [] });

    setCliente(idCliente: number | null) {
        this.$idCliente.set(idCliente);
    }

    reload() {
        this.$reservas.reload();
    }
}
