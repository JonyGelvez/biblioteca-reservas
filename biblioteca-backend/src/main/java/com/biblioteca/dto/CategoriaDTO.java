package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CategoriaDTO {

    private Integer idCategoria;

    @NotBlank(message = "es obligatorio")
    @Size(max = 50, message = "admite como maximo 50 caracteres")
    private String nombre;

    @NotBlank(message = "es obligatorio")
    @Size(max = 150, message = "admite como maximo 150 caracteres")
    private String descripcion;

    @NotNull(message = "es obligatorio")
    private Boolean estado;
}
