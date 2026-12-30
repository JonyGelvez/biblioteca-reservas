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
import { Cliente } from '../../model/cliente';
import { ClienteService } from '../../services/cliente.service';
import { NotificationService } from '../../services/notification.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { ClienteStore } from '../../store/cliente.store';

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
  providers: [ClienteStore],
  selector: 'app-cliente',
  styleUrl: './cliente.component.css',
  templateUrl: './cliente.component.html',
})
export class ClienteComponent {

  protected readonly store = inject(ClienteStore);
  private readonly service = inject(ClienteService);
  private readonly notification = inject(NotificationService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly displayedColumns = ['idCliente', 'nombres', 'apellidos', 'cedula', 'email', 'acciones'];
  protected readonly dataSource = new MatTableDataSource<Cliente>([]);

  private readonly $paginator = viewChild.required(MatPaginator);
  private readonly $sort = viewChild.required(MatSort);

  constructor() {
    this.dataSource.filterPredicate = (c, filtro) =>
      `${c.idCliente} ${c.nombres} ${c.apellidos} ${c.cedula} ${c.email}`.toLowerCase().includes(filtro);

    effect(() => {
      // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
      const clientes = this.store.$clientes;
      this.dataSource.data = clientes.hasValue() ? clientes.value() : [];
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

  protected applyFilter(event: Event) {
    this.dataSource.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  // Un cliente con reservas no se puede eliminar: el backend responde 409 y lo muestra el interceptor
  protected delete(id: number) {
    this.dialog.open(ConfirmDialogComponent).afterClosed()
      .pipe(
        filter((confirmed: boolean | undefined) => confirmed === true),
        switchMap(() => this.service.delete(id))
      )
      .subscribe(() => {
        this.store.reload();
        this.notification.notify('Cliente eliminado');
      });
  }
}
