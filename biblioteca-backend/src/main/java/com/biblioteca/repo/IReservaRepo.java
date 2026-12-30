package com.biblioteca.repo;

import com.biblioteca.model.Reserva;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

// Las consultas traen en una sola sentencia el cliente, los detalles y sus libros (JOIN FETCH):
// el mapeo a DTO no dispara cargas perezosas ni consultas por cada reserva
public interface IReservaRepo extends IGenericRepo<Reserva, Integer> {

    @Query("""
            SELECT r FROM Reserva r
            JOIN FETCH r.cliente
            JOIN FETCH r.detalleReserva d
            JOIN FETCH d.libro l
            JOIN FETCH l.categoria
            ORDER BY r.fechaReserva DESC, r.idReserva DESC, d.idDetalleReserva
            """)
    List<Reserva> findAllConDetalle();

    @Query("""
            SELECT r FROM Reserva r
            JOIN FETCH r.cliente c
            JOIN FETCH r.detalleReserva d
            JOIN FETCH d.libro l
            JOIN FETCH l.categoria
            WHERE c.idCliente = :idCliente
            ORDER BY r.fechaReserva DESC, r.idReserva DESC, d.idDetalleReserva
            """)
    List<Reserva> findByClienteConDetalle(@Param("idCliente") Integer idCliente);

    @Query("""
            SELECT r FROM Reserva r
            JOIN FETCH r.cliente
            JOIN FETCH r.detalleReserva d
            JOIN FETCH d.libro l
            JOIN FETCH l.categoria
            WHERE r.idReserva = :id
            ORDER BY d.idDetalleReserva
            """)
    Optional<Reserva> findByIdConDetalle(@Param("id") Integer id);
}
