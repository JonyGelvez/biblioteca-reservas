import { Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { Reserva, ReservaRequest } from '../model/reserva';
import { GenericService } from './generic.service';

// Una reserva no se edita ni se elimina: solo se usan las consultas y registrar
@Service()
export class ReservaService extends GenericService<Reserva> {
    protected url = `${environment.HOST}/v1/reservas`;

    // Reservas de un cliente (lista vacia si no tiene)
    clienteUrl(idCliente: number) {
        return `${this.url}/cliente/${idCliente}`;
    }

    // El cuerpo del POST no es un Reserva sino un ReservaRequest
    registrar(request: ReservaRequest) {
        return this.http.post(this.url, request);
    }
}
