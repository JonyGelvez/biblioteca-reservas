import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <section class="home">
      <h1>Biblioteca</h1>
      <p>Sistema de reserva de libros. Elige una opción del menú para empezar.</p>
    </section>
  `,
  styles: `.home { padding: 24px; }`,
})
export class HomeComponent {}
