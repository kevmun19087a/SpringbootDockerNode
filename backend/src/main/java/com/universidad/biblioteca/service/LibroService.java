package com.universidad.biblioteca.service;

import com.universidad.biblioteca.exception.RecursoDuplicadoException;
import com.universidad.biblioteca.exception.RecursoNoEncontradoException;
import com.universidad.biblioteca.model.Libro;
import com.universidad.biblioteca.repository.LibroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Capa de servicio: contiene la logica de negocio relacionada
 * con la gestion del catalogo de libros de la biblioteca.
 */
@Service
public class LibroService {

    private final LibroRepository libroRepository;

    @Autowired
    public LibroService(LibroRepository libroRepository) {
        this.libroRepository = libroRepository;
    }

    @Transactional(readOnly = true)
    public List<Libro> listarTodos() {
        return libroRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Libro buscarPorId(Long id) {
        return libroRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(
                        "No se encontro el libro con id: " + id));
    }

    @Transactional(readOnly = true)
    public List<Libro> buscarPorCategoria(String categoria) {
        return libroRepository.findByCategoriaIgnoreCase(categoria);
    }

    @Transactional(readOnly = true)
    public List<Libro> buscarPorTitulo(String titulo) {
        return libroRepository.findByTituloContainingIgnoreCase(titulo);
    }

    @Transactional
    public Libro crear(Libro libro) {
        if (libroRepository.existsByIsbn(libro.getIsbn())) {
            throw new RecursoDuplicadoException(
                    "Ya existe un libro registrado con el ISBN: " + libro.getIsbn());
        }
        return libroRepository.save(libro);
    }

    @Transactional
    public Libro actualizar(Long id, Libro datosLibro) {
        Libro libroExistente = buscarPorId(id);

        if (!libroExistente.getIsbn().equalsIgnoreCase(datosLibro.getIsbn())
                && libroRepository.existsByIsbn(datosLibro.getIsbn())) {
            throw new RecursoDuplicadoException(
                    "Ya existe un libro registrado con el ISBN: " + datosLibro.getIsbn());
        }

        libroExistente.setTitulo(datosLibro.getTitulo());
        libroExistente.setAutor(datosLibro.getAutor());
        libroExistente.setIsbn(datosLibro.getIsbn());
        libroExistente.setCategoria(datosLibro.getCategoria());
        libroExistente.setAnioPublicacion(datosLibro.getAnioPublicacion());
        libroExistente.setEjemplaresDisponibles(datosLibro.getEjemplaresDisponibles());
        libroExistente.setDisponible(datosLibro.getDisponible());

        return libroRepository.save(libroExistente);
    }

    @Transactional
    public void eliminar(Long id) {
        Libro libro = buscarPorId(id);
        libroRepository.delete(libro);
    }
}
