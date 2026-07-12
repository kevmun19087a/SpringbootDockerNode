# Sistema de Gestión de Biblioteca Universitaria

Proyecto académico de nivel universitario que implementa un sistema **CRUD**
completo para administrar el catálogo bibliográfico de una universidad.

## Arquitectura

```
┌─────────────────┐      HTTP       ┌──────────────────────┐      JDBC      ┌───────────────┐
│  Cliente Web     │ ───────────────▶│  API REST             │ ──────────────▶│  MySQL 8.0     │
│  Node.js/Express │ ◀─────────────── │  Spring Boot           │ ◀────────────── │  biblioteca_   │
│  (puerto 3000)   │   JSON           │  @RestController        │                │  universitaria │
└─────────────────┘                  │  (puerto 8080)          │                └───────────────┘
                                      └──────────────────────┘
```

- **Backend**: Java 17 + Spring Boot 3 (`spring-boot-starter-web`, `spring-data-jpa`, `validation`).
  Arquitectura en capas: `Controller` → `Service` → `Repository` → MySQL.
- **Frontend**: Node.js + Express, sirve una SPA en HTML/CSS/JS puro y hace de
  proxy hacia la API (evita problemas de CORS).
- **Base de datos**: MySQL 8.0. La tabla `libros` se crea automáticamente con
  el script `database/init.sql` **sin datos iniciales**: todo se carga desde
  la interfaz gráfica.
- **Orquestación**: Docker Compose con 3 servicios (`mysql`, `backend`, `frontend`).

## Estructura del proyecto

```
proyecto-biblioteca/
├── docker-compose.yml
├── database/
│   └── init.sql                 # Creación de BD + tabla (sin datos)
├── backend/                     # API REST - Spring Boot
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/universidad/biblioteca/
│       ├── BibliotecaApplication.java
│       ├── controller/LibroController.java
│       ├── service/LibroService.java
│       ├── repository/LibroRepository.java
│       ├── model/Libro.java
│       └── exception/...
└── frontend/                    # Cliente - Node.js/Express
    ├── Dockerfile
    ├── package.json
    ├── server.js
    └── public/
        ├── index.html
        ├── css/style.css
        └── js/app.js
```

## Modelo de datos: tabla `libros`

| Campo                    | Tipo         | Descripción                          |
|---------------------------|--------------|---------------------------------------|
| id                         | BIGINT (PK)  | Autoincremental                       |
| titulo                     | VARCHAR(150) | Título del libro                      |
| autor                      | VARCHAR(120) | Autor del libro                       |
| isbn                       | VARCHAR(20)  | Único                                 |
| categoria                  | VARCHAR(60)  | Área temática                         |
| anio_publicacion            | INT          | Entre 1450 y 2100                     |
| ejemplares_disponibles       | INT          | Cantidad en biblioteca                |
| disponible                 | BOOLEAN      | Si puede prestarse                    |
| fecha_registro               | DATETIME     | Autogenerada                          |
| fecha_actualizacion           | DATETIME     | Autogenerada                          |

## Endpoints de la API REST

Base URL: `http://localhost:8080/api/libros`

| Método | Ruta                          | Descripción                     |
|--------|-------------------------------|----------------------------------|
| GET    | `/api/libros`                 | Listar todos los libros          |
| GET    | `/api/libros/{id}`            | Obtener un libro por id          |
| GET    | `/api/libros/buscar?titulo=`  | Buscar por título                |
| GET    | `/api/libros/categoria/{cat}` | Filtrar por categoría            |
| POST   | `/api/libros`                 | Crear un libro                   |
| PUT    | `/api/libros/{id}`            | Actualizar un libro              |
| DELETE | `/api/libros/{id}`            | Eliminar un libro                |

### Ejemplo de body (POST/PUT)

```json
{
  "titulo": "Introducción a los Algoritmos",
  "autor": "Thomas H. Cormen",
  "isbn": "978-0262046305",
  "categoria": "Ciencias de la Computacion",
  "anioPublicacion": 2022,
  "ejemplaresDisponibles": 5,
  "disponible": true
}
```

## Cómo ejecutar el proyecto

### Requisitos
- Docker y Docker Compose instalados.

### Pasos

```bash
# 1. Levantar todo el sistema
docker compose up --build

# 2. Abrir la interfaz gráfica
#    http://localhost:3000

# 3. La API REST queda disponible en:
#    http://localhost:8080/api/libros
```

> Las credenciales y puertos están definidos directamente en `docker-compose.yml`
> (usuario `biblioteca_user`, base `biblioteca_universitaria`, puertos 3306/8080/3000).
> Si necesitas cambiarlos, edítalos ahí mismo.

Docker Compose se encarga de:
1. Levantar MySQL 8.0 y ejecutar automáticamente `database/init.sql`
   (crea la base de datos `biblioteca_universitaria` y la tabla `libros`, sin datos).
2. Construir y levantar el backend Spring Boot, que espera a que MySQL esté
   saludable (`depends_on: condition: service_healthy`).
3. Construir y levantar el cliente Node.js, que espera a que el backend esté
   saludable, y sirve la interfaz web en el puerto `3000`.

### Detener el sistema

```bash
docker compose down          # Detiene los contenedores
docker compose down -v       # Además elimina el volumen de datos de MySQL
```

## Funcionalidad CRUD desde la interfaz

- **Crear**: formulario en la parte izquierda de la pantalla.
- **Leer**: catálogo en tabla, con buscador por título/autor.
- **Actualizar**: botón ✏️ en cada fila, carga los datos en el formulario.
- **Eliminar**: botón 🗑️ en cada fila, con modal de confirmación.

No existen datos precargados: la tabla `libros` se llena únicamente a través
de las operaciones realizadas desde el cliente web.
