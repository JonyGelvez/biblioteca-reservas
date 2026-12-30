import { SelectionModel } from '@angular/cdk/collections';
import { afterNextRender, Component, computed, effect, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormField, submit } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { Cliente } from '../../model/cliente';
import { Libro } from '../../model/libro';
import { NotificationService } from '../../services/notification.service';
import { ReservaService } from '../../services/reserva.service';
import { ClienteStore } from '../../store/cliente.store';
import { LibroStore } from '../../store/libro.store';
import { ReservaForm } from '../forms/reserva.form';

@Component({
  imports: [
    FormField,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    RouterLink
  ],
  // ClienteStore y LibroStore son los mismos de sus pantallas: dan la lista de clientes y de libros
  providers: [ReservaForm, ClienteStore, LibroStore],
  selector: 'app-reserva-new',
  styleUrl: './reserva-new.component.css',
  templateUrl: './reserva-new.component.html',
})
export class ReservaNewComponent {

  private readonly router = inject(Router);
  private readonly service = inject(ReservaService);
  private readonly notification = inject(NotificationService);
  private readonly clienteStore = inject(ClienteStore);
  private readonly libroStore = inject(LibroStore);
  protected readonly reservaForm = inject(ReservaForm);
  protected readonly form = this.reservaForm.form;

  protected readonly displayedColumns = ['seleccion', 'idLibro', 'titulo', 'autor', 'isbn', 'nombreCategoria'];
  protected readonly dataSource = new MatTableDataSource<Libro>([]);
  // Ids de los libros marcados
  protected readonly selection = new SelectionModel<number>(true, []);

  private readonly $paginator = viewChild.required(MatPaginator);
  private readonly $sort = viewChild.required(MatSort);

  // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
  protected readonly $clientes = computed<Cliente[]>(() => {
    const clientes = this.clienteStore.$clientes;
    return clientes.hasValue() ? clientes.value() : [];
  });

  // Solo se pueden reservar los libros disponibles
  private readonly $librosDisponibles = computed<Libro[]>(() => {
    const libros = this.libroStore.$libros;
    return (libros.hasValue() ? libros.value() : []).filter((l) => l.disponible);
  });

  constructor() {
    this.reservaForm.reset();

    this.dataSource.filterPredicate = (l, filtro) =>
      `${l.idLibro} ${l.titulo} ${l.autor} ${l.isbn} ${l.nombreCategoria ?? ''}`.toLowerCase().includes(filtro);

    effect(() => {
      const libros = this.$librosDisponibles();
      this.dataSource.data = libros;
      // Si la lista cambia, se desmarcan los libros que ya no estan disponibles
      const ids = new Set(libros.map((l) => l.idLibro));
      this.selection.deselect(...this.selection.selected.filter((id) => !ids.has(id)));
    });

    // Las casillas alimentan el formulario: el boton se habilita con cliente y al menos un libro
    this.selection.changed
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.reservaForm.setLibros([...this.selection.selected]));

    afterNextRender(() => {
      this.dataSource.paginator = this.$paginator();
      this.dataSource.sort = this.$sort();
    });
  }

  protected applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  // La casilla del encabezado trabaja sobre los libros que pasan el filtro
  protected isAllSelected() {
    const visibles = this.dataSource.filteredData;
    return visibles.length > 0 && visibles.every((l) => this.selection.isSelected(l.idLibro!));
  }

  protected isSomeSelected() {
    return !this.isAllSelected() && this.dataSource.filteredData.some((l) => this.selection.isSelected(l.idLibro!));
  }

  protected toggleAll() {
    const ids = this.dataSource.filteredData.map((l) => l.idLibro!);
    if (this.isAllSelected()) {
      this.selection.deselect(...ids);
    } else {
      this.selection.select(...ids);
    }
  }

  protected save() {
    submit(this.form, async () => {
      const request = this.reservaForm.toRequest(this.form().value());
      if (request === undefined) {
        return undefined;
      }
      // Si falla (ej. 409 libro no disponible), el interceptor muestra el mensaje del backend
      // y la pantalla queda abierta
      this.service.registrar(request).subscribe(() => {
        this.notification.notify('Reserva registrada');
        this.router.navigate(['/pages/reserva']);
      });
      return undefined;
    });
  }
}
