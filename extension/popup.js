'use strict';
const $ = id => document.getElementById(id);
const el = (tag, txt, cls) => { const e = document.createElement(tag); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; };

// Pestañas (ratón y flechas del teclado)
const tabs = [...document.querySelectorAll('[role=tab]')];
function abrir(t, foco) {
  tabs.forEach(x => { const s = x === t; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; $(x.getAttribute('aria-controls')).hidden = !s; });
  if (foco) t.focus();
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => abrir(t));
  t.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) abrir(tabs[(i + d + tabs.length) % tabs.length], true);
  });
});

function pintar(caja, r, texto, division) {
  caja.replaceChildren();
  const p = el('p', texto + ' = ', 'res'); p.append(el('b', r.resultado)); caja.append(p);
  if (r.cuenta) {
    const pre = el('pre');
    // En la división, la parte izquierda lleva las cifras algo separadas para que quepa la coma sin mover las columnas.
    const corte = division ? r.cuenta[0].replace(',', '').indexOf('│') : 0;
    r.cuenta.forEach((l, i) => {
      if (!division) { pre.append(l + '\n'); return; }
      const izq = el('span', null, 'izq'), k = i === 0 ? l.indexOf('│') : corte, x = l.slice(0, k).padEnd(k), c = x.indexOf(',');
      if (c < 0) izq.append(x); else izq.append(x.slice(0, c), el('span', ',', 'coma'), x.slice(c + 1));
      pre.append(izq, l.slice(k) + '\n');
    });
    pre.setAttribute('aria-label', 'Cuenta colocada'); caja.append(pre);
  }
  const ol = el('ol'); r.pasos.forEach(s => ol.append(el('li', s))); caja.append(ol);
}
const fallo = (caja, e) => caja.replaceChildren(el('p', e.message, 'mal'));

$('f-res').addEventListener('submit', e => {
  e.preventDefault();
  const a = $('a').value || $('a').placeholder, b = $('b').value || $('b').placeholder, op = $('op').value;
  $('a').value = a; $('b').value = b;
  try { pintar($('r-res'), Motor.resolver(op, a, b), a.replace('.', ',') + ' ' + op + ' ' + b.replace('.', ','), op === '÷'); } catch (x) { fallo($('r-res'), x); }
});
$('f-fra').addEventListener('submit', e => {
  e.preventDefault();
  const v = ['n1', 'd1', 'n2', 'd2'].map(id => { const i = $(id); if (!i.value) i.value = i.placeholder; return i.value; });
  try { pintar($('r-fra'), Motor.fraccion($('opf').value, ...v), v[0] + '/' + v[1] + ' ' + $('opf').value + ' ' + v[2] + '/' + v[3]); } catch (x) { fallo($('r-fra'), x); }
});

// Práctica
let ej, contada = false, bien = 0, total = 0;
const marca = () => { $('marca').textContent = total ? bien + ' de ' + total + ' a la primera' : ''; };
function nueva() {
  ej = Motor.ejercicio($('opp').value, +$('niv').value); contada = false;
  $('enun').textContent = ej.a + ' ' + ej.op + ' ' + ej.b + ' ='; $('resp').value = ''; $('r-pra').replaceChildren();
}
function anotar(ok) { if (!contada) { contada = true; total++; if (ok) bien++; marca(); } }
$('f-pra').addEventListener('submit', e => {
  e.preventDefault();
  const r = $('resp').value.trim().replace(/^0+(?=\d)/, '');
  if (!/^\d+$/.test(r)) { $('r-pra').replaceChildren(el('p', 'Escribe tu respuesta con cifras.', 'nota')); return; }
  const ok = r === ej.solucion; anotar(ok);
  $('r-pra').replaceChildren(el('p', ok ? '¡Bien! ' + ej.a + ' ' + ej.op + ' ' + ej.b + ' = ' + ej.solucion : 'Todavía no. Repásala o mira los pasos.', ok ? 'bien' : 'mal'));
});
$('ver').addEventListener('click', () => { anotar(false); pintar($('r-pra'), Motor.resolver(ej.op, ej.a, ej.b), ej.a + ' ' + ej.op + ' ' + ej.b, ej.op === '÷'); });
$('otra').addEventListener('click', () => { nueva(); $('resp').focus(); });
$('opp').addEventListener('change', nueva); $('niv').addEventListener('change', nueva);
nueva();
