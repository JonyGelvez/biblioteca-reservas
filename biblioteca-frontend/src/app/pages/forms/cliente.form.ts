import { Service, signal } from '@angular/core';
import { email, form, maxLength, pattern, required } from '@angular/forms/signals';
import { Cliente } from '../../model/cliente';

const nuevoCliente = (): Cliente => ({ nombres: '', apellidos: '', cedula: '', email: '' });

@Service({ autoProvided: false })
export class ClienteForm {

    readonly $model = signal<Cliente>(nuevoCliente());

    readonly form = form(this.$model, (c) => {
        required(c.nombres, { message: 'Los nombres son obligatorios' });
        maxLength(c.nombres, 70, { message: 'Máximo 70 caracteres' });
        required(c.apellidos, { message: 'Los apellidos son obligatorios' });
        maxLength(c.apellidos, 70, { message: 'Máximo 70 caracteres' });
        // Solo se valida que tenga 10 digitos, no el digito verificador
        required(c.cedula, { message: 'La cédula es obligatoria' });
        pattern(c.cedula, /^\d{10}$/, { message: 'La cédula debe tener exactamente 10 dígitos' });
        required(c.email, { message: 'El correo es obligatorio' });
        email(c.email, { message: 'El correo no tiene un formato válido' });
        maxLength(c.email, 100, { message: 'Máximo 100 caracteres' });
    });

    reset(cliente?: Cliente) {
        this.$model.set(cliente ? { ...cliente } : nuevoCliente());
    }
}
