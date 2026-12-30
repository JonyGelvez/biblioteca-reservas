package com.biblioteca.service.impl;

import com.biblioteca.model.Cliente;
import com.biblioteca.repo.IClienteRepo;
import com.biblioteca.repo.IGenericRepo;
import com.biblioteca.service.IClienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

// La cedula repetida (uk_cliente_cedula) y eliminar un cliente con reservas (fk_reserva_cliente)
// los rechaza la base de datos; ResponseExceptionHandler los convierte en 409
@Service
@RequiredArgsConstructor
public class ClienteServiceImpl extends CRUDImpl<Cliente, Integer> implements IClienteService {

    private final IClienteRepo repo;

    @Override
    protected IGenericRepo<Cliente, Integer> getRepo() {
        return repo;
    }
}
