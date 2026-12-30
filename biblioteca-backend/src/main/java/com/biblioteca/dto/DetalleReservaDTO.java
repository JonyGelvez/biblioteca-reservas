package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// No incluye la reserva: evita el ciclo al serializar
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DetalleReservaDTO {

    private Integer idDetalleReserva;
    private LibroResumenDTO libro;
}
