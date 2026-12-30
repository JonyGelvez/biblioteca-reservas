import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatButtonModule, RouterLink],
  selector: 'app-not-404',
  template: `
    <section class="not-404">
      <h1>404 - Página no encontrada</h1>
      <p>No se encontró lo que estabas buscando.</p>
      <a mat-flat-button routerLink="/pages/home">Ir al inicio</a>
    </section>
  `,
  styles: `.not-404 { padding: 16px; }`,
})
export class Not404Component {}
