import { Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormField, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Categoria } from '../../../model/categoria';
import { LibroService } from '../../../services/libro.service';
import { NotificationService } from '../../../services/notification.service';
import { CategoriaStore } from '../../../store/categoria.store';
import { LibroEditStore } from '../../../store/libro-edit.store';
import { LibroStore } from '../../../store/libro.store';
import { LibroForm } from '../../forms/libro.form';

@Component({
  imports: [
    FormField,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    RouterLink
  ],
  // LibroStore no se declara aqui: se usa el de la pantalla padre para refrescar su tabla.
  // CategoriaStore (el mismo de la pantalla de categorias) da la lista para el select
  providers: [LibroEditStore, LibroForm, CategoriaStore],
  selector: 'app-libro-edit',
  styleUrl: './libro-edit.component.css',
  templateUrl: './libro-edit.component.html',
})
export class LibroEditComponent {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(LibroService);
  private readonly notification = inject(NotificationService);
  private readonly listStore = inject(LibroStore);
  private readonly editStore = inject(LibroEditStore);
  private readonly categoriaStore = inject(CategoriaStore);
  protected readonly libroForm = inject(LibroForm);
  protected readonly form = this.libroForm.form;

  private readonly $id = toSignal(
    this.route.paramMap.pipe(map((params) => (params.has('id') ? Number(params.get('id')) : undefined)))
  );

  protected readonly $isEdit = computed(() => this.$id() !== undefined);

  // Categorias activas y, al editar, tambien la actual del libro aunque este inactiva
  protected readonly $categorias = computed<Categoria[]>(() => {
    const categorias = this.categoriaStore.$categorias;
    const libro = this.editStore.$libro;
    const idActual = this.$isEdit() && libro.hasValue() ? libro.value().idCategoria : null;
    const lista = categorias.hasValue() ? categorias.value() : [];
    return lista.filter((c) => c.estado || c.idCategoria === idActual);
  });

  constructor() {
    // Al cambiar de ruta (new <-> edit/:id) se pide el libro y se reinicia el formulario
    effect(() => {
      this.editStore.setId(this.$id());
      this.libroForm.reset();
    });

    effect(() => {
      // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
      const recurso = this.editStore.$libro;
      if (recurso.hasValue() && this.$isEdit()) {
        this.libroForm.reset(recurso.value());
      }
    });
  }

  protected save() {
    submit(this.form, async () => {
      const id = this.$id();
      const libro = this.form().value();
      const request = id === undefined
        ? this.service.save(libro)
        : this.service.update(id, { ...libro, idLibro: id });

      // Si falla, el interceptor muestra el error y el formulario queda abierto
      request.subscribe(() => {
        this.listStore.reload();
        this.notification.notify(id === undefined ? 'Libro registrado' : 'Libro actualizado');
        this.router.navigate(['/pages/libro']);
      });
      return undefined;
    });
  }
}
