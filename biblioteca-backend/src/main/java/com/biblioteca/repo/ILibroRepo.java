package com.biblioteca.repo;

import com.biblioteca.model.Libro;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface ILibroRepo extends IGenericRepo<Libro, Integer> {

    // Para reservar: bloquea los libros (SELECT ... FOR UPDATE) hasta que termine la transaccion,
    // asi dos reservas simultaneas no toman el mismo ejemplar. Ordenar por id evita interbloqueos
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM Libro l WHERE l.idLibro IN :ids ORDER BY l.idLibro")
    List<Libro> findAllByIdForUpdate(@Param("ids") Collection<Integer> ids);
}
