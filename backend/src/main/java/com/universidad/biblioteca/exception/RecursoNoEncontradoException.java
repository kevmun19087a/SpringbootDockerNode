package com.universidad.biblioteca.exception;

/**
 * Excepcion lanzada cuando se intenta acceder a un libro
 * que no existe en la base de datos.
 */
public class RecursoNoEncontradoException extends RuntimeException {

    public RecursoNoEncontradoException(String mensaje) {
        super(mensaje);
    }
}
