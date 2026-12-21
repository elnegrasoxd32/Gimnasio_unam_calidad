const http = require('node:http');
const pool = require('../config/db');
const { crearEsquema, cargarDemo, CLAVE } = require('../db/init');
const app = require('../app');

async function iniciar() {
  await crearEsquema();
  await cargarDemo();
  const server = http.createServer(app);
  await new Promise(r => server.listen(0, r));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}

// Cliente HTTP mínimo con cookie de sesión, sin seguir redirecciones
function cliente(base) {
  let cookie = '';
  const pedir = async (ruta, opciones = {}) => {
    const res = await fetch(base + ruta, { redirect: 'manual', ...opciones,
      headers: { cookie, ...(opciones.headers || {}) } });
    const sc = res.headers.get('set-cookie');
    if (sc) cookie = sc.split(';')[0];
    return { status: res.status, location: res.headers.get('location') || '', texto: await res.text() };
  };
  const form = (ruta, datos) => pedir(ruta, { method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(datos).toString() });
  const login = (codigo) => form('/login', { codigo, password: CLAVE });
  return { pedir, form, login };
}

const presentes = async () =>
  parseInt((await pool.query('SELECT COUNT(*) c FROM asistencias WHERE fecha_salida IS NULL')).rows[0].c);

module.exports = { iniciar, cliente, presentes, pool };
