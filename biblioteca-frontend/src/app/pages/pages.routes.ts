import { Routes } from '@angular/router';
import { CategoriaEditComponent } from './categoria/categoria-edit/categoria-edit.component';
import { CategoriaComponent } from './categoria/categoria.component';
import { ClienteEditComponent } from './cliente/cliente-edit/cliente-edit.component';
import { ClienteComponent } from './cliente/cliente.component';
import { HomeComponent } from './home/home.component';
import { LibroEditComponent } from './libro/libro-edit/libro-edit.component';
import { LibroComponent } from './libro/libro.component';
import { ReservaNewComponent } from './reserva-new/reserva-new.component';
import { ReservaComponent } from './reserva/reserva.component';

// Cada spec agrega aqui su ruta (ej. categoria con sus hijas new y edit/:id)
export const pagesRoutes: Routes = [
    { path: 'home', component: HomeComponent },
    {
        path: 'categoria',
        component: CategoriaComponent,
        children: [
            { path: 'new', component: CategoriaEditComponent },
            { path: 'edit/:id', component: CategoriaEditComponent },
        ],
    },
    {
        path: 'cliente',
        component: ClienteComponent,
        children: [
            { path: 'new', component: ClienteEditComponent },
            { path: 'edit/:id', component: ClienteEditComponent },
        ],
    },
    {
        path: 'libro',
        component: LibroComponent,
        children: [
            { path: 'new', component: LibroEditComponent },
            { path: 'edit/:id', component: LibroEditComponent },
        ],
    },
    // Una reserva no se edita: sin edit/:id. "new" es una pantalla propia, no una hija del listado
    { path: 'reserva', component: ReservaComponent },
    { path: 'reserva/new', component: ReservaNewComponent },
];
