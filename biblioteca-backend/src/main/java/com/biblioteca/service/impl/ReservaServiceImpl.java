package com.biblioteca.service.impl;

import com.biblioteca.exception.BusinessRuleException;
import com.biblioteca.exception.ModelNotFoundException;
import com.biblioteca.model.Cliente;
import com.biblioteca.model.DetalleReserva;
import com.biblioteca.model.Libro;
import com.biblioteca.model.Reserva;
import com.biblioteca.repo.IClienteRepo;
import com.biblioteca.repo.ILibroRepo;
import com.biblioteca.repo.IReservaRepo;
import com.biblioteca.service.IReservaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

// No extiende CRUDImpl: una reserva no se edita ni se elimina
@Service
@RequiredArgsConstructor
public class ReservaServiceImpl implements IReservaService {

    private final IReservaRepo repo;
    private final IClienteRepo clienteRepo;
    private final ILibroRepo libroRepo;

    // Todo ocurre en una sola transaccion: si un paso falla no se guarda la reserva
    // ni cambia la disponibilidad de ningun libro.
    // El paso 1 (cliente y libros obligatorios, 400) lo hace @Valid en el controlador
    @Override
    @Transactional(rollbackFor = Exception.class)
    public Reserva registrar(Integer idCliente, List<Integer> idsLibros) {
        // Paso 2 de la spec. Libro repetido en la peticion (409). Se comprueba antes de consultar la base
        Set<Integer> idsUnicos = new LinkedHashSet<>();
        for (Integer idLibro : idsLibros) {
            if (!idsUnicos.add(idLibro)) {
                throw new BusinessRuleException("El libro con id " + idLibro + " aparece mas de una vez en la reserva");
            }
        }

        // Paso 3. Cliente y libros existentes (404). Los libros se leen bloqueados y ordenados por id
        Cliente cliente = clienteRepo.findById(idCliente)
                .orElseThrow(() -> new ModelNotFoundException("No existe un cliente con id: " + idCliente));

        List<Libro> libros = libroRepo.findAllByIdForUpdate(idsUnicos);
        if (libros.size() != idsUnicos.size()) {
            Set<Integer> encontrados = libros.stream().map(Libro::getIdLibro).collect(Collectors.toSet());
            String faltantes = idsUnicos.stream()
                    .filter(id -> !encontrados.contains(id))
                    .map(String::valueOf)
                    .collect(Collectors.joining(", "));
            throw new ModelNotFoundException("No existe un libro con id: " + faltantes);
        }

        // Paso 4. Libros no disponibles (409), con su titulo en el mensaje
        List<String> noDisponibles = libros.stream()
                .filter(l -> !Boolean.TRUE.equals(l.getDisponible()))
                .map(l -> "\"" + l.getTitulo() + "\" (id " + l.getIdLibro() + ")")
                .toList();
        if (!noDisponibles.isEmpty()) {
            throw new BusinessRuleException(noDisponibles.size() == 1
                    ? "El libro " + noDisponibles.getFirst() + " no esta disponible"
                    : "Los libros " + String.join(", ", noDisponibles) + " no estan disponibles");
        }

        // Paso 5. Fecha del servidor, detalles enlazados a la reserva (en el orden de la peticion)
        //    y cada libro pasa a no disponible
        Reserva reserva = new Reserva();
        reserva.setFechaReserva(LocalDateTime.now());
        reserva.setCliente(cliente);

        Map<Integer, Libro> librosPorId = libros.stream()
                .collect(Collectors.toMap(Libro::getIdLibro, Function.identity()));
        for (Integer idLibro : idsUnicos) {
            Libro libro = librosPorId.get(idLibro);
            libro.setDisponible(false);
            reserva.getDetalleReserva().add(new DetalleReserva(null, reserva, libro));
        }

        libroRepo.saveAll(libros);
        return repo.save(reserva);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Reserva> findAll() {
        return repo.findAllConDetalle();
    }

    @Override
    @Transactional(readOnly = true)
    public Reserva findById(Integer id) {
        return repo.findByIdConDetalle(id)
                .orElseThrow(() -> new ModelNotFoundException("No existe una reserva con id: " + id));
    }

    // Un cliente sin reservas (o inexistente) devuelve una lista vacia, no 404
    @Override
    @Transactional(readOnly = true)
    public List<Reserva> findByCliente(Integer idCliente) {
        return repo.findByClienteConDetalle(idCliente);
    }
}
