import { Routes } from '@angular/router';
import { CategoriaEditComponent } from './categoria/categoria-edit/categoria-edit.component';
import { CategoriaComponent } from './categoria/categoria.component';
import { HomeComponent } from './home/home.component';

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
];
