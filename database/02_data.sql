-- Datos de prueba (ficticios). Ejecutar UNA sola vez, despues de 01_schema.sql

INSERT INTO categoria (nombre, descripcion, estado) VALUES
    ('Novela',       'Narrativa de ficcion', TRUE),
    ('Programacion', 'Libros de desarrollo de software', TRUE),
    ('Historia',     'Historia universal y del Ecuador', TRUE);

-- "Clean Code" aparece dos veces: son dos ejemplares del mismo libro
INSERT INTO libro (titulo, autor, isbn, disponible, id_categoria)
SELECT v.titulo, v.autor, v.isbn, TRUE, c.id_categoria
FROM (VALUES
    ('Cien anos de soledad', 'Gabriel Garcia Marquez', '9780307474728', 'Novela'),
    ('Huasipungo',           'Jorge Icaza',            '9788437612508', 'Novela'),
    ('Clean Code',           'Robert C. Martin',       '9780132350884', 'Programacion'),
    ('Clean Code',           'Robert C. Martin',       '9780132350884', 'Programacion'),
    ('Effective Java',       'Joshua Bloch',           '9780134685991', 'Programacion')
) AS v (titulo, autor, isbn, categoria)
JOIN categoria c ON c.nombre = v.categoria;

INSERT INTO cliente (nombres, apellidos, cedula, email) VALUES
    ('Ana Maria',   'Perez Lopez',  '0900000001', 'ana.perez@example.com'),
    ('Luis Alberto','Mora Castro',  '0900000002', 'luis.mora@example.com');
