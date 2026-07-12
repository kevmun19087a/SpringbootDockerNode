package com.universidad.biblioteca;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Sistema de Gestion de Biblioteca Universitaria
 * Aplicacion principal que expone una API REST para el manejo de libros
 * del catalogo bibliotecario de la universidad.
 *
 * Nivel: Proyecto academico universitario - Arquitectura en capas
 * (Controller -> Service -> Repository -> Base de datos)
 */
@SpringBootApplication
public class BibliotecaApplication {

    public static void main(String[] args) {
        SpringApplication.run(BibliotecaApplication.class, args);
    }

}
