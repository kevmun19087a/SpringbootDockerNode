-- =========================================================
-- Sistema de Gestion de Biblioteca Universitaria
-- Script de inicializacion de la base de datos
-- Motor: MySQL 8.0
-- =========================================================
-- Este script se ejecuta automaticamente al levantar el
-- contenedor de MySQL (docker-entrypoint-initdb.d).
-- NO contiene datos iniciales: la tabla se llenara
-- unicamente desde la interfaz grafica del cliente.
-- =========================================================

CREATE DATABASE IF NOT EXISTS biblioteca_universitaria
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE biblioteca_universitaria;

-- ---------------------------------------------------------
-- Tabla: libros
-- Catalogo de libros de la biblioteca de la universidad
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS libros (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    titulo                  VARCHAR(150)    NOT NULL,
    autor                   VARCHAR(120)    NOT NULL,
    isbn                    VARCHAR(20)     NOT NULL,
    categoria               VARCHAR(60)     NOT NULL,
    anio_publicacion        INT             NOT NULL,
    ejemplares_disponibles  INT             NOT NULL DEFAULT 0,
    disponible              BOOLEAN         NOT NULL DEFAULT TRUE,
    fecha_registro          DATETIME        DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion     DATETIME        DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT uk_libros_isbn UNIQUE (isbn),
    CONSTRAINT chk_anio_publicacion CHECK (anio_publicacion BETWEEN 1450 AND 2100),
    CONSTRAINT chk_ejemplares CHECK (ejemplares_disponibles >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Indices para optimizar las busquedas mas frecuentes desde la API
CREATE INDEX idx_libros_categoria ON libros (categoria);
CREATE INDEX idx_libros_titulo ON libros (titulo);
CREATE INDEX idx_libros_autor ON libros (autor);

-- ---------------------------------------------------------
-- Usuario de aplicacion con permisos sobre la base de datos
-- (complementa al usuario definido por variables de entorno
--  en docker-compose, se deja como referencia documentada)
-- ---------------------------------------------------------
-- GRANT ALL PRIVILEGES ON biblioteca_universitaria.* TO 'biblioteca_user'@'%';
-- FLUSH PRIVILEGES;

-- NOTA: No se insertan registros iniciales de forma intencional.
-- Los datos del catalogo se agregaran unicamente a traves del
-- CRUD expuesto por la API REST desde el cliente web.
