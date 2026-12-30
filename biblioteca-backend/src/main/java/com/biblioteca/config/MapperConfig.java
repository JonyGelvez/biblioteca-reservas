package com.biblioteca.config;

import org.modelmapper.ModelMapper;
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
}
