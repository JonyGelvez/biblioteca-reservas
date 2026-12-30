package com.biblioteca.model;

import jakarta.persistence.Entity;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

// Un libro (ejemplar) de una reserva. Coincide con la tabla "detalle_reserva" de 01_schema.sql
@Data
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@Entity
@Table(name = "detalle_reserva",
        uniqueConstraints = @UniqueConstraint(name = "uk_detalle_reserva_libro", columnNames = {"id_reserva", "id_libro"}))
public class DetalleReserva {

    @Id
    @EqualsAndHashCode.Include
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idDetalleReserva;

    // Excluida de toString para evitar el ciclo con Reserva
    @ToString.Exclude
    @ManyToOne
    @JoinColumn(name = "id_reserva", nullable = false, foreignKey = @ForeignKey(name = "fk_detalle_reserva_reserva"))
    private Reserva reserva;

    @ManyToOne
    @JoinColumn(name = "id_libro", nullable = false, foreignKey = @ForeignKey(name = "fk_detalle_reserva_libro"))
    private Libro libro;
}
