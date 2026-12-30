import { DatePipe } from '@angular/common';
import { afterNextRender, Component, computed, effect, inject, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { Cliente } from '../../model/cliente';
import { Reserva } from '../../model/reserva';
import { NotificationService } from '../../services/notification.service';
import { ClienteStore } from '../../store/cliente.store';
import { ReservaStore } from '../../store/reserva.store';

// Solo consulta: una reserva no se edita ni se elimina
@Component({
  imports: [
    DatePipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    RouterLink
  ],
  // ClienteStore (el mismo de la pantalla de clientes) da la lista para el filtro
  providers: [ReservaStore, ClienteStore],
  selector: 'app-reserva',
  styleUrl: './reserva.component.css',
  templateUrl: './reserva.component.html',
})
export class ReservaComponent {

  protected readonly store = inject(ReservaStore);
  private readonly clienteStore = inject(ClienteStore);
  private readonly notification = inject(NotificationService);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly displayedColumns = ['idReserva', 'fechaReserva', 'cliente', 'libros'];
  protected readonly dataSource = new MatTableDataSource<Reserva>([]);

  private readonly $paginator = viewChild.required(MatPaginator);
  private readonly $sort = viewChild.required(MatSort);

  // value() lanza NG0991 si la peticion fallo: se comprueba hasValue() antes
  protected readonly $clientes = computed<Cliente[]>(() => {
    const clientes = this.clienteStore.$clientes;
    return clientes.hasValue() ? clientes.value() : [];
  });

  constructor() {
    // Orden por la columna mostrada (fecha, nombre del cliente o titulos)
    this.dataSource.sortingDataAccessor = (r, columna) => {
      switch (columna) {
        case 'fechaReserva': return r.fechaReserva;
        case 'cliente': return this.nombreCliente(r).toLowerCase();
        case 'libros': return this.titulos(r).toLowerCase();
        default: return r.idReserva;
      }
    };

    effect(() => {
      // El backend ya las envia de la mas reciente a la mas antigua
      const reservas = this.store.$reservas;
      this.dataSource.data = reservas.hasValue() ? reservas.value() : [];
      this.dataSource.paginator?.firstPage();
    });

    // Muestra el aviso que deja la pantalla "Nueva reserva"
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

  protected nombreCliente(r: Reserva) {
    return `${r.cliente.nombres} ${r.cliente.apellidos}`;
  }

  protected titulos(r: Reserva) {
    return r.detalleReserva.map((d) => d.libro.titulo).join(', ');
  }
}
