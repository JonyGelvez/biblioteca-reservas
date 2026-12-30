package com.biblioteca.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.LocalDateTime;
import java.util.stream.Collectors;

// Control global de excepciones: todos los errores salen con el mismo formato (CustomErrorTemplate)
@RestControllerAdvice
public class ResponseExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<CustomErrorTemplate> handleDefaultExceptions(Exception ex, WebRequest request) {
        return build(HttpStatus.INTERNAL_SERVER_ERROR, ex.getMessage(), request);
    }

    // El id solicitado no existe
    @ExceptionHandler(ModelNotFoundException.class)
    public ResponseEntity<CustomErrorTemplate> handleModelNotFoundException(ModelNotFoundException ex, WebRequest request) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    // La URL solicitada no existe
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<CustomErrorTemplate> handleNoResourceFoundException(NoResourceFoundException ex, WebRequest request) {
        return build(HttpStatus.NOT_FOUND, "Ruta no encontrada", request);
    }

    // Regla de negocio incumplida
    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<CustomErrorTemplate> handleBusinessRuleException(BusinessRuleException ex, WebRequest request) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    // Fallo de @Valid: se listan todos los campos con error
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<CustomErrorTemplate> handleMethodArgumentNotValidException(MethodArgumentNotValidException ex, WebRequest request) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .collect(Collectors.joining(", "));

        return build(HttpStatus.BAD_REQUEST, msg, request);
    }

    // JSON mal formado o id con un tipo incorrecto (ej. /v1/libros/abc)
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<CustomErrorTemplate> handleBadRequest(Exception ex, WebRequest request) {
        return build(HttpStatus.BAD_REQUEST, "La peticion tiene un formato incorrecto", request);
    }

    // Valor duplicado (ej. cedula repetida) o registro en uso (ej. eliminar una categoria con libros)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<CustomErrorTemplate> handleDataIntegrityViolationException(DataIntegrityViolationException ex, WebRequest request) {
        return build(HttpStatus.CONFLICT, "No se puede completar: el dato ya existe o el registro esta siendo usado por otro", request);
    }

    private ResponseEntity<CustomErrorTemplate> build(HttpStatus status, String message, WebRequest request) {
        CustomErrorTemplate error = new CustomErrorTemplate(LocalDateTime.now(), message, request.getDescription(false));
        return ResponseEntity.status(status).body(error);
    }
}
