package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

// Peticion del POST /v1/reservas. La fecha no se recibe: la asigna el servidor
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ReservaRequestDTO {

    @NotNull(message = "es obligatorio")
    private Integer idCliente;

    // @Valid en el tipo del elemento: valida el idLibro de cada detalle
    @NotEmpty(message = "debe incluir al menos un libro")
    private List<@NotNull(message = "no puede ser nulo") @Valid DetalleReservaRequestDTO> detalleReserva;
}
