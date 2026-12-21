const test = require('node:test');
const assert = require('node:assert');
const { calcularNivelAforo } = require('../../controllers/aforoController');

const casos = [
  ['PU-01', 0, 'Bajo', '0.0'], ['PU-02', 24, 'Bajo', '48.0'], ['PU-03', 25, 'Medio', '50.0'],
  ['PU-04', 39, 'Medio', '78.0'], ['PU-05', 40, 'Alto', '80.0'], ['PU-06', 50, 'Alto', '100.0'],
  ['PU-07', 51, 'Alto', '100.0']
];
for (const [id, n, nivel, pct] of casos) {
  test(`${id} aforo con ${n} presentes`, () => {
    const r = calcularNivelAforo(n);
    assert.strictEqual(r.nivel, nivel);
    assert.strictEqual(r.porcentaje, pct);
  });
}
