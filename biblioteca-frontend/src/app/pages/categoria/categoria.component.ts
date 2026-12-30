import { afterNextRender, Component, effect, inject, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink, RouterOutlet } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { Categoria } from '../../model/categoria';
import { CategoriaService } from '../../services/categoria.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { CategoriaStore } from '../../store/categoria.store';

@Component({
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSortModule,
    MatTableModule,
    RouterLink,
    RouterOutlet
  ],
  providers: [CategoriaStore],
  selector: 'app-categoria',
  styleUrl: './categoria.component.css',
  templateUrl: './categoria.component.html',
})
export class CategoriaComponent {

  protected readonly store = inject(CategoriaStore);
  private readonly service = inject(CategoriaService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly displayedColumns = ['idCategoria', 'nombre', 'descripcion', 'estado', 'acciones'];
  protected readonly dataSource = new MatTableDataSource<Categoria>([]);

  private readonly $paginator = viewChild.required(MatPaginator);
  private readonly $sort = viewChild.required(MatSort);

  constructor() {
    // El filtro tambien busca por el texto que se muestra del estado
    this.dataSource.filterPredicate = (c, filtro) =>
      `${c.idCategoria} ${c.nombre} ${c.descripcion} ${this.estadoTexto(c.estado)}`.toLowerCase().includes(filtro);

    effect(() => {
      // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
      const categorias = this.store.$categorias;
      this.dataSource.data = categorias.hasValue() ? categorias.value() : [];
    });

    // Muestra los mensajes de exito que dejan crear, editar y eliminar
    effect(() => {
      const message = this.notification.$message();
      if (message) {
        this.snackBar.open(message, 'INFO', { duration: 2000 });
        this.notification.clear();
      }
    });

    afterNextRender(() => {
      this.dataSource.paginator = this.$paginator();
      this.dataSource.sort = this.$sort();
    });
  }

  protected estadoTexto(estado: boolean) {
    return estado ? 'Activa' : 'Inactiva';
  }

  protected applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  protected delete(id: number) {
    this.dialog.open(ConfirmDialogComponent).afterClosed()
      .pipe(
        filter((confirmed: boolean | undefined) => confirmed === true),
        switchMap(() => this.service.delete(id))
      )
      .subscribe(() => {
        this.store.reload();
        this.notification.notify('Categoría eliminada');
      });
  }
}
