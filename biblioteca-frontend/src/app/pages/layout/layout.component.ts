import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface MenuItem {
  name: string;
  icon: string;
  url: string;
  // true: solo se resalta con la URL exacta (ej. /pages/reserva y no /pages/reserva/new)
  exact?: boolean;
}

@Component({
  imports: [
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatSidenavModule,
    MatToolbarModule,
    RouterLinkActive,
    RouterLink,
    RouterOutlet
  ],
  selector: 'app-layout',
  styleUrl: './layout.component.css',
  templateUrl: './layout.component.html',
})
export class LayoutComponent {

  // Cada spec agrega aqui la entrada de su pantalla
  protected readonly menus: MenuItem[] = [
    { name: 'Inicio', icon: 'home', url: '/pages/home' },
    { name: 'Categorías', icon: 'category', url: '/pages/categoria' },
    { name: 'Clientes', icon: 'people', url: '/pages/cliente' },
    { name: 'Libros', icon: 'menu_book', url: '/pages/libro' },
    { name: 'Reservas', icon: 'event_note', url: '/pages/reserva', exact: true },
    { name: 'Nueva reserva', icon: 'bookmark_add', url: '/pages/reserva/new' },
  ];
}
