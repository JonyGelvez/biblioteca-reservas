package com.biblioteca.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ClienteDTO {

    private Integer idCliente;

    @NotBlank(message = "es obligatorio")
    @Size(max = 70, message = "admite como maximo 70 caracteres")
    private String nombres;

    @NotBlank(message = "es obligatorio")
    @Size(max = 70, message = "admite como maximo 70 caracteres")
    private String apellidos;

    // Solo se valida que tenga 10 digitos, no el digito verificador
    @NotBlank(message = "es obligatoria")
    @Pattern(regexp = "^\\d{10}$", message = "debe tener exactamente 10 digitos")
    private String cedula;

    @NotBlank(message = "es obligatorio")
    @Email(message = "no tiene un formato de correo valido")
    @Size(max = 100, message = "admite como maximo 100 caracteres")
    private String email;
}
