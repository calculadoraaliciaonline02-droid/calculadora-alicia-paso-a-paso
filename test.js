// Compara el motor con un cálculo independiente en miles de casos al azar. Uso: node test.js
const Motor = require('./extension/motor.js');

const OPS = '+−×÷';
const entero = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const aNumero = s => Number(s.replace('…', '').replace('−', '-').replace(',', '.'));
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
const numero = (cifras, decimales) => {
  const e = String(entero(0, 10 ** cifras - 1));
  return decimales ? e + ',' + String(entero(0, 10 ** decimales - 1)).padStart(decimales, '0') : e;
};
let casos = 0, fallos = 0;
const comprobar = (bien, ...detalle) => { casos++; if (!bien) { fallos++; console.log('FALLO', ...detalle); } };

for (let i = 0; i < 60000; i++) {
  const op = OPS[i % 4], a = numero(entero(1, 6), entero(0, 3)), b = numero(entero(1, 4), entero(0, 2));
  const x = aNumero(a), y = aNumero(b);
  if (op === '÷' && y === 0) continue;
  const r = Motor.resolver(op, a, b);
  const esperado = { '+': x + y, '−': x - y, '×': x * y, '÷': x / y }[op];
  const margen = r.exacta === false ? 1.0001e-4 : 1e-9 * Math.max(1, Math.abs(esperado));
  comprobar(Math.abs(aNumero(r.resultado) - esperado) <= margen, a, op, b, r.resultado);
}

for (let i = 0; i < 20000; i++) {
  const op = OPS[i % 4], [a, b, c, d] = [entero(0, 60), entero(1, 60), entero(1, 60), entero(1, 60)];
  const [n, m] = { '+': [a * d + c * b, b * d], '−': [a * d - c * b, b * d], '×': [a * c, b * d], '÷': [a * d, b * c] }[op];
  const k = mcd(n, m), [rn, rm = 1] = Motor.fraccion(op, a, b, c, d).resultado.replace('−', '-').split('/').map(Number);
  comprobar(rn === n / k && rm === (n ? m / k : 1), a + '/' + b, op, c + '/' + d);
}

for (let i = 0; i < 12000; i++) {
  const e = Motor.ejercicio(OPS[i % 4], 1 + i % 3), s = Number(e.solucion);
  comprobar(Number.isInteger(s) && s >= 0, e.a, e.op, e.b, e.solucion);
}

console.log(casos + ' casos, ' + fallos + ' fallos');
process.exit(fallos ? 1 : 0);
