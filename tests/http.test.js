// Comprobaciones HTTP equivalentes a la colección de Postman del informe (IDs PM-xx).
const test = require('node:test');
const assert = require('node:assert');
const { iniciar, cliente, presentes, pool } = require('./helpers');

let ctx, est, doc, est2;
test.before(async () => {
  ctx = await iniciar();
  est = cliente(ctx.base); doc = cliente(ctx.base); est2 = cliente(ctx.base);
});
test.after(async () => { ctx.server.close(); await pool.end(); });

test('PM-01 inicio de sesión de estudiante redirige a su panel', async () => {
  const r = await est.login('E001');
  assert.strictEqual(r.location, '/dashboard/estudiante');
});
test('PM-02 inicio de sesión de docente redirige a su panel', async () => {
  const r = await doc.login('D001');
  assert.strictEqual(r.location, '/dashboard/docente');
});
test('PM-03 el panel del estudiante muestra el estado como Activo', async () => {
  const r = await est.pedir('/dashboard/estudiante');
  assert.match(r.texto, /badge-activo">\s*Activo\s*</);
  assert.doesNotMatch(r.texto, /badge-activo">\s*true\s*</);
});
test('PM-03b el panel del docente muestra el estado como Activo', async () => {
  const r = await doc.pedir('/dashboard/docente');
  assert.match(r.texto, /badge-activo">\s*Activo\s*</);
});
test('PM-04 peso de 29 kg se rechaza con el intervalo permitido', async () => {
  const r = await est.form('/estudiante/perfil', { peso: '29', altura: '1.65', objetivo_principal: 'Salud', dias: 'Lunes' });
  assert.match(r.texto, /30 y 250|30 a 250|entre 30/);
});
test('PM-05 el peso previo de 65 kg se conserva', async () => {
  const { rows } = await pool.query(`SELECT e.peso FROM estudiantes e JOIN usuarios u USING(id_usuario) WHERE u.codigo='E001'`);
  assert.strictEqual(parseFloat(rows[0].peso), 65);
});
test('PM-07 con 49 de 50 el aforo es 98 % y nivel Alto', async () => {
  const r = await est.pedir('/estudiante/api/aforo');
  const j = JSON.parse(r.texto);
  assert.strictEqual(j.presentes, 49);
  assert.strictEqual(parseFloat(j.aforo.porcentaje), 98);
  assert.strictEqual(j.aforo.nivel, 'Alto');
});
test('PM-12 el ingreso número 50 se acepta', async () => {
  const e = cliente(ctx.base); await e.login('E050');
  const r = await e.form('/estudiante/asistencia/ingreso', {});
  assert.match(decodeURIComponent(r.location), /success=/);
  assert.strictEqual(await presentes(), 50);
});
test('PM-13 el ingreso número 51 se rechaza y el conteo sigue en 50', async () => {
  await est2.login('E051');
  const r = await est2.form('/estudiante/asistencia/ingreso', {});
  assert.match(decodeURIComponent(r.location), /error=.*capacidad/i);
  assert.strictEqual(await presentes(), 50);
});
test('PM-19 con un reporte pendiente y cero resueltos el indicador muestra 1', async () => {
  const r = await doc.pedir('/dashboard/docente');
  assert.match(r.texto, /color: #854d0e;">\s*1\s*</);
});
test('PM-20a una búsqueda inexistente no devuelve asistencias', async () => {
  const r = await doc.pedir('/docente/asistencias?filtroEstudiante=zzzNoExiste');
  assert.doesNotMatch(r.texto, /Valeria/);
});
test('PM-20b una búsqueda válida devuelve a Valeria', async () => {
  const r = await doc.pedir('/docente/asistencias?filtroEstudiante=Valeria');
  assert.match(r.texto, /Valeria/);
});
