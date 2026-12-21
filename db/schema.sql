-- Esquema reconstruido a partir de las consultas del sistema (12 tablas).
DROP TABLE IF EXISTS registros_ejercicio, rutina_ejercicios, rutinas, sesiones_entrenamiento,
  recomendaciones, incidencias, tipos_incidencia, asistencias, ejercicios, docentes, estudiantes, usuarios CASCADE;

CREATE TABLE usuarios (
  id_usuario     SERIAL PRIMARY KEY,
  codigo         VARCHAR(20)  NOT NULL UNIQUE,
  nombres        VARCHAR(100) NOT NULL,
  apellidos      VARCHAR(100) NOT NULL,
  correo         VARCHAR(150) NOT NULL UNIQUE,
  password       VARCHAR(100) NOT NULL,
  rol            VARCHAR(12)  NOT NULL CHECK (rol IN ('ESTUDIANTE','DOCENTE')),
  estado         BOOLEAN      NOT NULL DEFAULT TRUE,
  fecha_registro TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE docentes (
  id_docente SERIAL PRIMARY KEY,
  id_usuario INT NOT NULL UNIQUE REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);
CREATE TABLE estudiantes (
  id_estudiante       SERIAL PRIMARY KEY,
  id_usuario          INT NOT NULL UNIQUE REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
  peso                NUMERIC(5,1) CHECK (peso BETWEEN 30 AND 250),
  altura              NUMERIC(3,2) CHECK (altura BETWEEN 1.00 AND 2.50),
  objetivo_principal  VARCHAR(100),
  dias_disponibles    VARCHAR(100)
);
CREATE TABLE asistencias (
  id_asistencia SERIAL PRIMARY KEY,
  id_estudiante INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
  fecha_ingreso TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_salida  TIMESTAMP,
  metodo        VARCHAR(10) NOT NULL DEFAULT 'MANUAL'
);
CREATE TABLE ejercicios (
  id_ejercicio   SERIAL PRIMARY KEY,
  nombre         VARCHAR(120) NOT NULL,
  grupo_muscular VARCHAR(40),
  descripcion    TEXT
);
CREATE TABLE rutinas (
  id_rutina      SERIAL PRIMARY KEY,
  id_estudiante  INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
  id_docente     INT REFERENCES docentes(id_docente),
  nombre         VARCHAR(120) NOT NULL,
  activa         BOOLEAN NOT NULL DEFAULT TRUE,
  fecha_creacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE rutina_ejercicios (
  id_rutina_ejercicio SERIAL PRIMARY KEY,
  id_rutina    INT NOT NULL REFERENCES rutinas(id_rutina) ON DELETE CASCADE,
  id_ejercicio INT NOT NULL REFERENCES ejercicios(id_ejercicio),
  dia_semana   VARCHAR(15),
  series       INT,
  repeticiones INT,
  orden        INT
);
CREATE TABLE sesiones_entrenamiento (
  id_sesion            SERIAL PRIMARY KEY,
  id_estudiante        INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
  fecha                TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tiempo_total_minutos INT
);
CREATE TABLE registros_ejercicio (
  id_registro             SERIAL PRIMARY KEY,
  id_sesion               INT NOT NULL REFERENCES sesiones_entrenamiento(id_sesion) ON DELETE CASCADE,
  id_ejercicio            INT NOT NULL REFERENCES ejercicios(id_ejercicio),
  numero_serie            INT,
  peso                    NUMERIC(6,1),
  repeticiones_realizadas INT
);
CREATE TABLE tipos_incidencia (
  id_tipo SERIAL PRIMARY KEY,
  nombre  VARCHAR(80) NOT NULL
);
CREATE TABLE incidencias (
  id_incidencia SERIAL PRIMARY KEY,
  id_estudiante INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
  id_tipo       INT NOT NULL REFERENCES tipos_incidencia(id_tipo),
  descripcion   TEXT NOT NULL,
  estado        VARCHAR(12) NOT NULL DEFAULT 'PENDIENTE' CHECK (estado IN ('PENDIENTE','EN_PROCESO','RESUELTO')),
  fecha_reporte TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE recomendaciones (
  id_recomendacion SERIAL PRIMARY KEY,
  id_estudiante INT NOT NULL REFERENCES estudiantes(id_estudiante) ON DELETE CASCADE,
  id_docente    INT NOT NULL REFERENCES docentes(id_docente),
  mensaje       TEXT NOT NULL,
  fecha         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
