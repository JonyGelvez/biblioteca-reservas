package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

// Respuesta de las consultas de reservas (solo lectura)
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ReservaDTO {

    private Integer idReserva;
    private LocalDateTime fechaReserva;
    private ClienteDTO cliente;
    private List<DetalleReservaDTO> detalleReserva;
}
