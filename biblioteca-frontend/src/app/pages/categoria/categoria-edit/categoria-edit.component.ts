import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';
import { CategoriaService } from '../../../services/categoria.service';
import { CategoriaEditStore } from '../../../store/categoria-edit.store';
import { CategoriaStore } from '../../../store/categoria.store';
import { CategoriaForm } from '../../forms/categoria.form';

@Component({
  imports: [
    FormField,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSlideToggleModule,
    RouterLink
  ],
  // CategoriaStore no se declara aqui: se usa el de la pantalla padre para refrescar su tabla
  providers: [CategoriaEditStore, CategoriaForm],
  selector: 'app-categoria-edit',
  styleUrl: './categoria-edit.component.css',
  templateUrl: './categoria-edit.component.html',
})
export class CategoriaEditComponent {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(CategoriaService);
  private readonly notification = inject(NotificationService);
  private readonly listStore = inject(CategoriaStore);
  private readonly editStore = inject(CategoriaEditStore);
  protected readonly categoriaForm = inject(CategoriaForm);
  protected readonly form = this.categoriaForm.form;

  private readonly $id = toSignal(
    this.route.paramMap.pipe(map((params) => (params.has('id') ? Number(params.get('id')) : undefined)))
  );

  protected readonly $isEdit = computed(() => this.$id() !== undefined);

  constructor() {
    // Al cambiar de ruta (new <-> edit/:id) se pide la categoria y se reinicia el formulario
    effect(() => {
      this.editStore.setId(this.$id());
      this.categoriaForm.reset();
    });

    effect(() => {
      // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
      const recurso = this.editStore.$categoria;
      if (recurso.hasValue() && this.$isEdit()) {
        this.categoriaForm.reset(recurso.value());
      }
    });
  }

  protected save() {
    submit(this.form, async () => {
      const id = this.$id();
      const categoria = this.form().value();
      const request = id === undefined
        ? this.service.save(categoria)
        : this.service.update(id, { ...categoria, idCategoria: id });

      // Si falla, el interceptor muestra el error y el formulario queda abierto
      request.subscribe(() => {
        this.listStore.reload();
        this.notification.notify(id === undefined ? 'Categoría registrada' : 'Categoría actualizada');
        this.router.navigate(['/pages/categoria']);
      });
      return undefined;
    });
  }
}
