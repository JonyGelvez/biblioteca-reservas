import { httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Categoria } from '../model/categoria';
import { CategoriaService } from '../services/categoria.service';

// Lista de categorias. Se comparte con la pantalla de edicion para refrescarla sin recargar la pagina
@Service({ autoProvided: false })
export class CategoriaStore {

    private readonly service = inject(CategoriaService);

    readonly $categorias = httpResource<Categoria[]>(() => this.service.resourceUrl, { defaultValue: [] });

    reload() {
        this.$categorias.reload();
    }
}
