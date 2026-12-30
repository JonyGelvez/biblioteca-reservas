package com.biblioteca.controller;

import com.biblioteca.dto.DetalleReservaRequestDTO;
import com.biblioteca.dto.ReservaDTO;
import com.biblioteca.dto.ReservaRequestDTO;
import com.biblioteca.model.Reserva;
import com.biblioteca.service.IReservaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

// Solo registrar y consultar: una reserva no se edita ni se elimina
@RestController
@RequestMapping("/v1/reservas")
@RequiredArgsConstructor
public class ReservaController {

    private final IReservaService service;
    // lombok.config copia @Qualifier al parametro del constructor generado
    @Qualifier("reservaMapper")
    private final ModelMapper reservaMapper;

    @GetMapping
    public ResponseEntity<List<ReservaDTO>> findAll() {
        return ResponseEntity.ok(service.findAll().stream().map(this::convertToDto).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReservaDTO> findById(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(convertToDto(service.findById(id)));
    }

    // Lista vacia si el cliente no tiene reservas
    @GetMapping("/cliente/{idCliente}")
    public ResponseEntity<List<ReservaDTO>> findByCliente(@PathVariable("idCliente") Integer idCliente) {
        return ResponseEntity.ok(service.findByCliente(idCliente).stream().map(this::convertToDto).toList());
    }

    // La peticion solo trae ids: el servicio arma la reserva con el cliente y los libros de la base
    @PostMapping
    public ResponseEntity<Void> save(@Valid @RequestBody ReservaRequestDTO dto) {
        List<Integer> idsLibros = dto.getDetalleReserva().stream().map(DetalleReservaRequestDTO::getIdLibro).toList();
        Reserva obj = service.registrar(dto.getIdCliente(), idsLibros);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(obj.getIdReserva()).toUri();
        return ResponseEntity.created(location).build();
    }

    private ReservaDTO convertToDto(Reserva obj) {
        return reservaMapper.map(obj, ReservaDTO.class);
    }
}
