package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// Datos del libro que se muestran dentro de una reserva
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LibroResumenDTO {

    private Integer idLibro;
    private String titulo;
    private String autor;
}
