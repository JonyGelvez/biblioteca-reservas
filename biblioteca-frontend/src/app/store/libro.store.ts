import { httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Libro } from '../model/libro';
import { LibroService } from '../services/libro.service';

// Lista de libros. Se comparte con la pantalla de edicion para refrescarla sin recargar la pagina
@Service({ autoProvided: false })
export class LibroStore {

    private readonly service = inject(LibroService);

    readonly $libros = httpResource<Libro[]>(() => this.service.resourceUrl, { defaultValue: [] });

    reload() {
        this.$libros.reload();
    }
}
