package com.biblioteca.exception;

// Peticion valida en formato pero que rompe una regla del negocio
// (ej. reservar un libro que no esta disponible). Se responde 409
public class BusinessRuleException extends RuntimeException {

    public BusinessRuleException(String message) {
        super(message);
    }
}
