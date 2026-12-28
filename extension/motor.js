/* Motor de cálculo paso a paso. Sin dependencias. Trabaja con enteros (BigInt) para no perder decimales. */
(function (raiz) {
  'use strict';
  const MAX_ENTEROS = 9, MAX_DECIMALES = 4, DECIMALES_COCIENTE = 4;

  function leer(texto) {
    const t = String(texto).trim().replace('.', ',');
    const m = /^(\d+)(?:,(\d+))?$/.exec(t);
    if (!m) throw new Error('Escribe un número positivo, por ejemplo 125 o 3,5.');
    const ent = m[1].replace(/^0+(?=\d)/, ''), dec = (m[2] || '').replace(/0+$/, '');
    if (ent.length > MAX_ENTEROS) throw new Error('Usa como máximo ' + MAX_ENTEROS + ' cifras enteras.');
    if (dec.length > MAX_DECIMALES) throw new Error('Usa como máximo ' + MAX_DECIMALES + ' decimales.');
    return { n: BigInt(ent + dec), d: dec.length };
  }
  function escribir(n, d) {
    const neg = n < 0n; let s = (neg ? -n : n).toString().padStart(d + 1, '0');
    let r = d ? s.slice(0, -d) + ',' + s.slice(-d) : s;
    if (d) r = r.replace(/0+$/, '').replace(/,$/, '');
    return (neg ? '−' : '') + r;
  }
  // Conserva los ceros finales: hace falta para alinear las columnas.
  function fijo(n, d) {
    const s = n.toString().padStart(d + 1, '0');
    return d ? s.slice(0, -d) + ',' + s.slice(-d) : s;
  }
  const LUGAR = ['unidades', 'decenas', 'centenas', 'unidades de millar', 'decenas de millar', 'centenas de millar',
    'unidades de millón', 'decenas de millón', 'centenas de millón', 'unidades de millar de millón'];
  const LUGAR_DEC = ['décimas', 'centésimas', 'milésimas', 'diezmilésimas'];
  const lugar = (i, d) => i < d ? LUGAR_DEC[d - 1 - i] : (LUGAR[i - d] || 'columna ' + (i - d + 1));
  const alinear = (a, b) => { const d = Math.max(a.d, b.d); return { d, x: a.n * 10n ** BigInt(d - a.d), y: b.n * 10n ** BigInt(d - b.d) }; };

  function cuenta(filas, signo, total) {
    const w = Math.max(...filas.concat(total).map(f => f.length));
    const l = filas.map((f, i) => (i === filas.length - 1 ? signo + ' ' : '  ') + f.padStart(w));
    return l.concat('─'.repeat(w + 2), '  ' + total.padStart(w));
  }

  function sumar(a, b) {
    const { d, x, y } = alinear(a, b), r = x + y, pasos = [];
    const X = [...x.toString()].reverse().map(Number), Y = [...y.toString()].reverse().map(Number);
    let ll = 0;
    if (d) pasos.push('Coloca los números con las comas en la misma columna.');
    for (let i = 0; i < Math.max(X.length, Y.length); i++) {
      const s = (X[i] || 0) + (Y[i] || 0) + ll, antes = ll; ll = s > 9 ? 1 : 0;
      pasos.push(cap(lugar(i, d)) + ': ' + (X[i] || 0) + ' + ' + (Y[i] || 0) + (antes ? ' + 1 que llevabas' : '') + ' = ' + s +
        (ll ? '. Escribe ' + (s % 10) + ' y te llevas 1.' : '.'));
    }
    if (ll) pasos.push('Escribe delante el 1 que te llevas.');
    return { resultado: escribir(r, d), cuenta: cuenta([fijo(x, d), fijo(y, d)], '+', fijo(r, d)), pasos };
  }

  function restar(a, b) {
    let { d, x, y } = alinear(a, b); const pasos = [], neg = x < y;
    if (neg) { [x, y] = [y, x]; pasos.push('El segundo número es mayor: resta al revés y pon el signo menos al resultado.'); }
    if (d) pasos.push('Coloca los números con las comas en la misma columna y completa con ceros.');
    const X = [...x.toString()].reverse().map(Number), Y = [...y.toString()].reverse().map(Number);
    let ll = 0;
    for (let i = 0; i < X.length; i++) {
      const abajo = (Y[i] || 0) + ll, pide = X[i] < abajo, arriba = X[i] + (pide ? 10 : 0);
      if (i >= Y.length && !ll) { pasos.push(cap(lugar(i, d)) + ': no hay nada que restar, baja el ' + X[i] + '.'); continue; }
      pasos.push(cap(lugar(i, d)) + ': ' + (ll ? (Y[i] || 0) + ' + 1 que llevabas = ' + abajo + '. De ' : 'de ') + abajo + ' a ' + arriba + ' van ' + (arriba - abajo) + (pide ? ' y te llevas 1.' : '.'));
      ll = pide ? 1 : 0;
    }
    const r = x - y;
    return { resultado: escribir(neg ? -r : r, d), cuenta: cuenta([fijo(x, d), fijo(y, d)], '−', fijo(r, d)), pasos };
  }

  function multiplicar(a, b) {
    const pasos = [], A = a.n.toString(), Bd = [...b.n.toString()].reverse(), d = a.d + b.d, r = a.n * b.n;
    if (d) pasos.push('Multiplica sin mirar las comas: ' + A + ' × ' + b.n + '.');
    const parciales = [];
    Bd.forEach((c, i) => {
      const p = a.n * BigInt(c);
      if (c === '0' && Bd.length > 1) { pasos.push(A + ' × 0 = 0: esa fila se puede saltar, pero la siguiente se corre un lugar más.'); return; }
      parciales.push(p.toString() + ' '.repeat(i));
      pasos.push(A + ' × ' + c + ' = ' + p + (i ? '. Se escribe ' + i + (i === 1 ? ' lugar' : ' lugares') + ' a la izquierda.' : '.'));
    });
    if (parciales.length > 1) pasos.push('Suma las filas: ' + r + '.');
    if (d) pasos.push('Hay ' + d + (d === 1 ? ' decimal' : ' decimales') + ' en total entre los dos números: el resultado es ' + escribir(r, d) + '.');
    const f1 = fijo(a.n, a.d), f2 = fijo(b.n, b.d), tot = fijo(r, d);
    const w = Math.max(f1.length, f2.length, tot.length, ...parciales.map(p => p.length));
    let c = ['  ' + f1.padStart(w), '× ' + f2.padStart(w), '─'.repeat(w + 2)];
    if (parciales.length > 1) c = c.concat(parciales.map(p => '  ' + p.padStart(w)), '─'.repeat(w + 2));
    return { resultado: escribir(r, d), cuenta: c.concat('  ' + tot.padStart(w)), pasos };
  }

  function dividir(a, b) {
    if (b.n === 0n) throw new Error('No se puede dividir entre 0.');
    const pasos = [], mover = b.d;
    let nd = a.d - mover, n = a.n;
    if (nd < 0) { n *= 10n ** BigInt(-nd); nd = 0; }
    const div = b.n;
    if (mover) pasos.push('El divisor tiene ' + mover + (mover === 1 ? ' decimal' : ' decimales') + ': multiplica los dos números por ' +
      10 ** mover + '. Queda ' + fijo(n, nd) + ' ÷ ' + div + '.');
    let dig = n.toString().padStart(nd + 1, '0'); const enteros = dig.length - nd;
    const filas = []; let resto = 0n, q = '', empezado = false, i = 0, tieneComa = false, extra = 0;
    for (; ; i++) {
      if (i >= dig.length) {
        if (resto === 0n || extra >= DECIMALES_COCIENTE - nd) break;
        extra++; dig += '0';
      }
      if (i === enteros) { if (!empezado) { q = '0'; empezado = true; } q += ','; tieneComa = true;
        pasos.push(i < enteros + nd ? 'Llegas a la coma del dividendo: escribe la coma en el cociente.' : 'Sobra ' + resto + ': escribe la coma en el cociente y añade un 0 para seguir.'); }
      const parte = resto * 10n + BigInt(dig[i]);
      const c = parte / div;
      if (!empezado && c === 0n && i < enteros - 1) { resto = parte; continue; }
      empezado = true;
      const nuevo = parte - c * div;
      pasos.push(parte + ' ÷ ' + div + ' = ' + c + ', porque ' + c + ' × ' + div + ' = ' + (c * div) + '. Sobra ' + nuevo + '.');
      q += c; filas.push({ hasta: i, parte, nuevo }); resto = nuevo;
    }
    const cociente = tieneComa ? q.replace(/0+$/, '').replace(/,$/, '') : q;
    const pos = k => k; // la coma del dividendo no ocupa columna: la vista la dibuja con ancho 0
    const escrito = nd || extra ? dig.slice(0, enteros) + ',' + dig.slice(enteros) : dig;
    const ancho = dig.length + 1, lineas = [escrito + ' │ ' + div];
    filas.forEach((f, k) => {
      const sig = filas[k + 1], fin = sig ? pos(sig.hasta) : pos(f.hasta);
      const txt = sig ? sig.parte.toString().padStart(sig.hasta - f.hasta + f.nuevo.toString().length, '0') : f.nuevo.toString();
      let s = txt; const izq = fin + 1 - s.length;
      lineas.push((' '.repeat(Math.max(0, izq)) + s).padEnd(ancho));
    });
    const linea = '─'.repeat(Math.max(div.toString().length, cociente.length) + 2);
    lineas[1] = (lineas[1] || ' '.repeat(ancho)).padEnd(ancho) + '├' + linea;
    if (!lineas[2]) lineas.push(' '.repeat(ancho));
    lineas[2] = lineas[2].padEnd(ancho) + '  ' + cociente;
    const exacta = resto === 0n;
    if (!exacta) pasos.push('La división no es exacta. Aquí se para en ' + Math.max(nd, DECIMALES_COCIENTE) + ' decimales.');
    return { resultado: cociente + (exacta ? '' : '…'), cuenta: lineas, pasos, exacta };
  }

  const cap = s => s[0].toUpperCase() + s.slice(1);
  const mcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };

  function fraccion(op, n1, d1, n2, d2) {
    const v = [n1, d1, n2, d2].map(t => { if (!/^\d{1,5}$/.test(String(t).trim())) throw new Error('Rellena los cuatro huecos con números enteros de hasta 5 cifras.'); return BigInt(String(t).trim()); });
    const [a, b, c, d] = v, pasos = [];
    if (b === 0n || d === 0n) throw new Error('El denominador no puede ser 0.');
    if (op === '÷' && c === 0n) throw new Error('No se puede dividir entre 0.');
    let n, m;
    if (op === '+' || op === '−') {
      const k = b * d / mcd(b, d), x = a * (k / b), y = c * (k / d);
      if (b === d) pasos.push('Los denominadores son iguales: se deja el ' + b + '.');
      else pasos.push('El m.c.m. de ' + b + ' y ' + d + ' es ' + k + '.', a + '/' + b + ' = ' + x + '/' + k + '  y  ' + c + '/' + d + ' = ' + y + '/' + k + '.');
      n = op === '+' ? x + y : x - y; m = k;
      pasos.push((op === '+' ? 'Suma' : 'Resta') + ' los numeradores: ' + x + ' ' + op + ' ' + y + ' = ' + signo(n) + '. Queda ' + signo(n) + '/' + m + '.');
    } else {
      let e = c, f = d;
      if (op === '÷') { [e, f] = [d, c]; pasos.push('Dale la vuelta a la segunda fracción y multiplica: ' + a + '/' + b + ' × ' + e + '/' + f + '.'); }
      n = a * e; m = b * f;
      pasos.push('Numeradores: ' + a + ' × ' + e + ' = ' + n + '.', 'Denominadores: ' + b + ' × ' + f + ' = ' + m + '.');
    }
    const g = mcd(n, m) || 1n;
    if (n === 0n) { pasos.push('El numerador es 0, así que el resultado es 0.'); return { resultado: '0', pasos }; }
    if (g > 1n) pasos.push('Simplifica: divide arriba y abajo entre ' + g + '.'); else pasos.push('Ya no se puede simplificar.');
    n /= g; m /= g;
    let res = m === 1n ? signo(n) : signo(n) + '/' + m;
    const abs = n < 0n ? -n : n;
    if (m !== 1n && abs > m) pasos.push('Como número mixto: ' + (n < 0n ? 'menos ' : '') + abs / m + ' y ' + abs % m + '/' + m + '.');
    return { resultado: res, pasos };
  }
  const signo = n => n < 0n ? '−' + (-n) : '' + n;

  function resolver(op, a, b) {
    const x = leer(a), y = leer(b);
    return { '+': sumar, '−': restar, '×': multiplicar, '÷': dividir }[op](x, y);
  }

  function ejercicio(op, nivel, azar) {
    const r = azar || Math.random, ent = (a, b) => a + Math.floor(r() * (b - a + 1));
    const lim = [[2, 9], [10, 99], [100, 999]][nivel - 1];
    let a, b;
    if (op === '+') { a = ent(...lim); b = ent(...lim); }
    else if (op === '−') { a = ent(...lim); b = ent(...lim); if (a < b) [a, b] = [b, a]; }
    else if (op === '×') { a = ent(...lim); b = nivel === 3 ? ent(11, 99) : ent(2, 9); }
    else { b = nivel === 3 ? ent(11, 49) : ent(2, 9); const q = nivel === 1 ? ent(2, 9) : nivel === 2 ? ent(11, 99) : ent(11, 199); a = b * q; }
    return { op, a: String(a), b: String(b), solucion: resolver(op, String(a), String(b)).resultado };
  }

  raiz.Motor = { resolver, fraccion, ejercicio };
  if (typeof module !== 'undefined') module.exports = raiz.Motor;
})(typeof globalThis !== 'undefined' ? globalThis : this);
