package com.biblioteca.service;

import com.biblioteca.model.Reserva;

import java.util.List;

// No extiende ICRUD: una reserva no se edita ni se elimina
public interface IReservaService {

    Reserva registrar(Integer idCliente, List<Integer> idsLibros);

    List<Reserva> findAll();

    Reserva findById(Integer id);

    List<Reserva> findByCliente(Integer idCliente);
}
