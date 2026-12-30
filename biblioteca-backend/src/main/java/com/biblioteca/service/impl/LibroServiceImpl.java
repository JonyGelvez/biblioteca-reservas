package com.biblioteca.service.impl;

import com.biblioteca.exception.ModelNotFoundException;
import com.biblioteca.model.Categoria;
import com.biblioteca.model.Libro;
import com.biblioteca.repo.ICategoriaRepo;
import com.biblioteca.repo.IGenericRepo;
import com.biblioteca.repo.ILibroRepo;
import com.biblioteca.service.ILibroService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

// Eliminar un libro que aparece en una reserva (fk_detalle_reserva_libro) lo rechaza la base de datos;
// ResponseExceptionHandler lo convierte en 409. El isbn no es unico: cada registro es un ejemplar
@Service
@RequiredArgsConstructor
public class LibroServiceImpl extends CRUDImpl<Libro, Integer> implements ILibroService {

    private final ILibroRepo repo;
    private final ICategoriaRepo categoriaRepo;

    @Override
    protected IGenericRepo<Libro, Integer> getRepo() {
        return repo;
    }

    @Override
    public Libro save(Libro libro) throws Exception {
        libro.setCategoria(buscarCategoria(libro));
        return super.save(libro);
    }

    @Override
    public Libro update(Integer id, Libro libro) throws Exception {
        libro.setCategoria(buscarCategoria(libro));
        return super.update(id, libro);
    }

    // Se asigna la categoria guardada en la base: nunca se modifica su nombre desde un libro.
    // idCategoria llega siempre: el DTO lo valida con @NotNull
    private Categoria buscarCategoria(Libro libro) {
        Integer idCategoria = libro.getCategoria().getIdCategoria();
        return categoriaRepo.findById(idCategoria)
                .orElseThrow(() -> new ModelNotFoundException("No existe una categoria con id: " + idCategoria));
    }
}
