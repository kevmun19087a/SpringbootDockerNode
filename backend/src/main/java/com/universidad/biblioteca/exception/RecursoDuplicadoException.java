package com.universidad.biblioteca.exception;

/**
 * Excepcion lanzada cuando se intenta registrar un libro
 * con un ISBN que ya existe en la base de datos.
 */
public class RecursoDuplicadoException extends RuntimeException {

    public RecursoDuplicadoException(String mensaje) {
        super(mensaje);
    }
}
