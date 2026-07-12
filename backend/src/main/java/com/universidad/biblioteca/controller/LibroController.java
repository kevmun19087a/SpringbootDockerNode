package com.universidad.biblioteca.controller;

import com.universidad.biblioteca.model.Libro;
import com.universidad.biblioteca.service.LibroService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controlador REST que expone las operaciones CRUD
 * del catalogo de la Biblioteca Universitaria.
 *
 * Base URL: /api/libros
 */
@RestController
@RequestMapping("/api/libros")
@CrossOrigin(origins = "*", maxAge = 3600)
public class LibroController {

    private final LibroService libroService;

    @Autowired
    public LibroController(LibroService libroService) {
        this.libroService = libroService;
    }

    /** GET /api/libros -> Lista todos los libros */
    @GetMapping
    public ResponseEntity<List<Libro>> listarLibros() {
        return ResponseEntity.ok(libroService.listarTodos());
    }

    /** GET /api/libros/{id} -> Obtiene un libro por su id */
    @GetMapping("/{id}")
    public ResponseEntity<Libro> obtenerLibro(@PathVariable Long id) {
        return ResponseEntity.ok(libroService.buscarPorId(id));
    }

    /** GET /api/libros/categoria/{categoria} -> Filtra por categoria */
    @GetMapping("/categoria/{categoria}")
    public ResponseEntity<List<Libro>> buscarPorCategoria(@PathVariable String categoria) {
        return ResponseEntity.ok(libroService.buscarPorCategoria(categoria));
    }

    /** GET /api/libros/buscar?titulo=... -> Busca por coincidencia en el titulo */
    @GetMapping("/buscar")
    public ResponseEntity<List<Libro>> buscarPorTitulo(@RequestParam String titulo) {
        return ResponseEntity.ok(libroService.buscarPorTitulo(titulo));
    }

    /** POST /api/libros -> Crea un nuevo libro */
    @PostMapping
    public ResponseEntity<Libro> crearLibro(@Valid @RequestBody Libro libro) {
        Libro libroCreado = libroService.crear(libro);
        return ResponseEntity.status(HttpStatus.CREATED).body(libroCreado);
    }

    /** PUT /api/libros/{id} -> Actualiza un libro existente */
    @PutMapping("/{id}")
    public ResponseEntity<Libro> actualizarLibro(@PathVariable Long id,
                                                   @Valid @RequestBody Libro libro) {
        return ResponseEntity.ok(libroService.actualizar(id, libro));
    }

    /** DELETE /api/libros/{id} -> Elimina un libro */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarLibro(@PathVariable Long id) {
        libroService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
