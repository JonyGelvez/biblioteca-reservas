package com.biblioteca.config;

import com.biblioteca.dto.ClienteDTO;
import com.biblioteca.dto.DetalleReservaDTO;
import com.biblioteca.dto.LibroDTO;
import com.biblioteca.dto.LibroResumenDTO;
import com.biblioteca.dto.ReservaDTO;
import com.biblioteca.model.Cliente;
import com.biblioteca.model.DetalleReserva;
import com.biblioteca.model.Libro;
import com.biblioteca.model.Reserva;
import org.modelmapper.ModelMapper;
import org.modelmapper.convention.MatchingStrategies;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MapperConfig {

    // Para entidades y DTOs con los mismos nombres de campo.
    // Si los nombres no coinciden se agrega aqui un bean propio (ej. libroMapper, reservaMapper)
    @Bean
    public ModelMapper defaultMapper() {
        return new ModelMapper();
    }

    // LibroDTO no anida la categoria. Con STRICT solo se copian los campos de nombre identico
    // (idLibro, titulo, autor, isbn, disponible); los de la categoria se mapean de forma explicita
    @Bean
    public ModelMapper libroMapper() {
        ModelMapper mapper = new ModelMapper();
        mapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);

        // Lectura: categoria.idCategoria -> idCategoria y categoria.nombre -> nombreCategoria
        mapper.createTypeMap(Libro.class, LibroDTO.class)
                .addMapping(src -> src.getCategoria().getIdCategoria(), LibroDTO::setIdCategoria)
                .addMapping(src -> src.getCategoria().getNombre(), LibroDTO::setNombreCategoria);

        // Escritura: idCategoria -> categoria.idCategoria. nombreCategoria es solo lectura:
        // se omite y nunca se escribe en la categoria (el servicio asigna la categoria de la base)
        mapper.createTypeMap(LibroDTO.class, Libro.class)
                .addMappings(m -> {
                    m.<Integer>map(LibroDTO::getIdCategoria, (dest, v) -> dest.getCategoria().setIdCategoria(v));
                    m.<String>skip((dest, v) -> dest.getCategoria().setNombre(v));
                });

        return mapper;
    }

    // Solo lectura: Reserva -> ReservaDTO. Con STRICT solo se copian los campos de nombre identico,
    // que en estos DTOs son todos (idReserva, fechaReserva, cliente, detalleReserva; idDetalleReserva, libro;
    // idLibro, titulo, autor). La peticion no se mapea: el servicio arma la reserva con entidades de la base
    @Bean
    public ModelMapper reservaMapper() {
        ModelMapper mapper = new ModelMapper();
        mapper.getConfiguration().setMatchingStrategy(MatchingStrategies.STRICT);

        mapper.createTypeMap(Cliente.class, ClienteDTO.class);
        mapper.createTypeMap(Libro.class, LibroResumenDTO.class);
        mapper.createTypeMap(DetalleReserva.class, DetalleReservaDTO.class);
        mapper.createTypeMap(Reserva.class, ReservaDTO.class);

        // Falla al arrancar si algun campo de estos DTOs quedara sin origen
        mapper.validate();
        return mapper;
    }
}
