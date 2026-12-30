import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

// Cada spec agrega aqui su ruta (ej. categoria con sus hijas new y edit/:id)
export const pagesRoutes: Routes = [
    { path: 'home', component: HomeComponent },
];
