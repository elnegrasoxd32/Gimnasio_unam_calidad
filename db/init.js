// Crea las tablas y carga datos ficticios de demostración.
// Uso: DATABASE_URL=postgres://... node db/init.js [--demo]
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');
const pool = require('../config/db');

const CLAVE = 'Gym2026!';

async function crearEsquema() {
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
}

// Datos ficticios: 1 docente, 52 estudiantes, 49 asistencias abiertas (aforo 49 de 50)
async function cargarDemo() {
  const hash = await bcrypt.hash(CLAVE, 10);
  const doc = await pool.query(
    `INSERT INTO usuarios (codigo,nombres,apellidos,correo,password,rol)
     VALUES ('D001','Carlos','Mendoza Ruiz','docente@demo.unam.pe',$1,'DOCENTE') RETURNING id_usuario`, [hash]);
  await pool.query('INSERT INTO docentes (id_usuario) VALUES ($1)', [doc.rows[0].id_usuario]);

  const nombres = ['Valeria','Diego','Lucía','Mateo','Camila','Sebastián','Andrea','Joaquín','Renata','Gabriel'];
  for (let i = 1; i <= 52; i++) {
    const cod = 'E' + String(i).padStart(3, '0');
    const nom = i === 1 ? 'Valeria' : nombres[i % nombres.length];
    const ape = i === 1 ? 'Quispe Torres' : 'Prueba ' + cod;
    const u = await pool.query(
      `INSERT INTO usuarios (codigo,nombres,apellidos,correo,password,rol)
       VALUES ($1,$2,$3,$4,$5,'ESTUDIANTE') RETURNING id_usuario`,
      [cod, nom, ape, cod.toLowerCase() + '@demo.unam.pe', hash]);
    await pool.query(
      `INSERT INTO estudiantes (id_usuario,peso,altura,objetivo_principal,dias_disponibles)
       VALUES ($1,65,1.65,'Ganar masa muscular','Lunes, Miércoles')`, [u.rows[0].id_usuario]);
  }
  await pool.query(`INSERT INTO asistencias (id_estudiante, fecha_ingreso)
    SELECT id_estudiante, CURRENT_TIMESTAMP - INTERVAL '30 minutes' FROM estudiantes ORDER BY id_estudiante LIMIT 49`);
  await pool.query(`INSERT INTO tipos_incidencia (nombre) VALUES ('Equipo dañado'),('Limpieza'),('Otro')`);
  await pool.query(`INSERT INTO incidencias (id_estudiante,id_tipo,descripcion)
    SELECT id_estudiante,1,'Máquina de remo con falla' FROM estudiantes ORDER BY id_estudiante LIMIT 1`);
}

module.exports = { crearEsquema, cargarDemo, CLAVE };

if (require.main === module) {
  (async () => {
    await crearEsquema();
    if (process.argv.includes('--demo')) await cargarDemo();
    console.log('Base lista' + (process.argv.includes('--demo') ? ' con datos de demostración' : ''));
    await pool.end();
  })().catch(e => { console.error(e); process.exit(1); });
}
