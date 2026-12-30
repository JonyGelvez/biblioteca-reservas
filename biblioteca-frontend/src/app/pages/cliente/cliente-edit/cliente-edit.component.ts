import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';
import { ClienteService } from '../../../services/cliente.service';
import { ClienteEditStore } from '../../../store/cliente-edit.store';
import { ClienteStore } from '../../../store/cliente.store';
import { ClienteForm } from '../../forms/cliente.form';

@Component({
  imports: [
    FormField,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink
  ],
  // ClienteStore no se declara aqui: se usa el de la pantalla padre para refrescar su tabla
  providers: [ClienteEditStore, ClienteForm],
  selector: 'app-cliente-edit',
  styleUrl: './cliente-edit.component.css',
  templateUrl: './cliente-edit.component.html',
})
export class ClienteEditComponent {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(ClienteService);
  private readonly notification = inject(NotificationService);
  private readonly listStore = inject(ClienteStore);
  private readonly editStore = inject(ClienteEditStore);
  protected readonly clienteForm = inject(ClienteForm);
  protected readonly form = this.clienteForm.form;

  private readonly $id = toSignal(
    this.route.paramMap.pipe(map((params) => (params.has('id') ? Number(params.get('id')) : undefined)))
  );

  protected readonly $isEdit = computed(() => this.$id() !== undefined);

  constructor() {
    // Al cambiar de ruta (new <-> edit/:id) se pide el cliente y se reinicia el formulario
    effect(() => {
      this.editStore.setId(this.$id());
      this.clienteForm.reset();
    });

    effect(() => {
      // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
      const recurso = this.editStore.$cliente;
      if (recurso.hasValue() && this.$isEdit()) {
        this.clienteForm.reset(recurso.value());
      }
    });
  }

  protected save() {
    submit(this.form, async () => {
      const id = this.$id();
      const cliente = this.form().value();
      const request = id === undefined
        ? this.service.save(cliente)
        : this.service.update(id, { ...cliente, idCliente: id });

      // Si falla (ej. cedula repetida -> 409), el interceptor muestra el error y el formulario queda abierto
      request.subscribe(() => {
        this.listStore.reload();
        this.notification.notify(id === undefined ? 'Cliente registrado' : 'Cliente actualizado');
        this.router.navigate(['/pages/cliente']);
      });
      return undefined;
    });
  }
}
