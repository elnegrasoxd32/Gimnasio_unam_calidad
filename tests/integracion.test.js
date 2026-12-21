// PI-11: dos solicitudes concurrentes con 49 presentes, solo una debe aceptarse.
const test = require('node:test');
const assert = require('node:assert');
const { crearEsquema, cargarDemo } = require('../db/init');
const { presentes, pool } = require('./helpers');
const asistenciaModel = require('../models/asistenciaModel');

test.after(async () => { await pool.end(); });

test('PI-11 dos ingresos simultáneos con 49 presentes aceptan uno solo', async () => {
  await crearEsquema(); await cargarDemo();
  const { rows } = await pool.query(
    `SELECT e.id_estudiante FROM estudiantes e JOIN usuarios u USING(id_usuario) WHERE u.codigo IN ('E050','E051') ORDER BY u.codigo`);
  const res = await Promise.allSettled(rows.map(r => asistenciaModel.registrarIngreso(r.id_estudiante, 'MANUAL')));
  assert.strictEqual(res.filter(r => r.status === 'fulfilled').length, 1);
  assert.strictEqual(await presentes(), 50);
});
