package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// No anida la categoria: idCategoria para escribir y nombreCategoria (solo lectura) para la tabla
@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class LibroDTO {

    private Integer idLibro;

    @NotBlank(message = "es obligatorio")
    @Size(max = 150, message = "admite como maximo 150 caracteres")
    private String titulo;

    @NotBlank(message = "es obligatorio")
    @Size(max = 100, message = "admite como maximo 100 caracteres")
    private String autor;

    // ISBN-10 (el ultimo puede ser X) o ISBN-13, sin guiones. Solo se valida el formato
    @NotBlank(message = "es obligatorio")
    @Pattern(regexp = "^(\\d{9}[\\dX]|\\d{13})$", message = "debe tener 10 o 13 caracteres sin guiones (ISBN-10 puede terminar en X)")
    private String isbn;

    // En POST se ignora: todo libro nuevo queda disponible
    @NotNull(message = "es obligatorio")
    private Boolean disponible;

    @NotNull(message = "es obligatorio")
    private Integer idCategoria;

    // Solo lectura: se ignora si viene en el cuerpo y nunca se escribe en la categoria
    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    private String nombreCategoria;
}
