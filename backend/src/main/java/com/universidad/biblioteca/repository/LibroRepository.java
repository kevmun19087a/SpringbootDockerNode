package com.universidad.biblioteca.repository;

import com.universidad.biblioteca.model.Libro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio de acceso a datos para la entidad Libro.
 * Spring Data JPA genera automaticamente la implementacion
 * de las operaciones CRUD basicas.
 */
@Repository
public interface LibroRepository extends JpaRepository<Libro, Long> {

    Optional<Libro> findByIsbn(String isbn);

    List<Libro> findByCategoriaIgnoreCase(String categoria);

    List<Libro> findByTituloContainingIgnoreCase(String titulo);

    List<Libro> findByAutorContainingIgnoreCase(String autor);

    boolean existsByIsbn(String isbn);
}
