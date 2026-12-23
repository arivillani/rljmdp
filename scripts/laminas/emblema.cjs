// Emblema de la intro a buril: escuadra y compás tallados con cortes que engordan hacia la luz (de la izquierda) y se
// afinan en la sombra, como las columnas del templo. Dibujo propio. Imprime el contenido del <svg> de .intro.
// node scripts/laminas/emblema.cjs > emblema.svg.txt
const LUZ = [-0.80, -0.60];
const n1 = (v) => +v.toFixed(1), P = (pts) => 'M' + pts.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L') + 'Z';
const mezcla = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const q = Math.SQRT1_2, PIVOTE = [100, 30], PUNTA = [77, 148], LARGO = Math.hypot(...PUNTA); // compás a 55°
/* ¿El punto cae dentro de la otra pieza? Ahí no se talla: en el cruce quedan solo los contornos de las dos. */
const media = (d) => d < 10 ? 0 : d < 33 ? 3.2 + 2.4 * (d - 10) / 23 : 5.6 * (LARGO - d) / (LARGO - 33);
const enCompas = ([x, y]) => [-1, 1].some((l) => { const a = [l * PUNTA[0] / LARGO, PUNTA[1] / LARGO], v = [x - 100, y - 30], d = v[0] * a[0] + v[1] * a[1]; return d > 10 && d < LARGO && Math.abs(v[0] * a[1] - v[1] * a[0]) < media(d) + 0.5; });
const enEscuadra = ([x, y]) => { const d = (Math.abs(x - 100) + y - 170) * q; return y > 88 && d < 0.5 && d > -11.5; };
/* Un corte de buril: cruza de a hasta b, quiebra en la arista r y lleva en cada punta el ancho que le toca por la luz de su
   cara. d: dirección en la que engorda. fuera: dónde se interrumpe. */
const corte = (a, r, b, d, paso, fuera) => {
  const cara = (p) => { const v = [p[0] - r[0], p[1] - r[1]], m = Math.hypot(...v) || 1; return Math.max(0, (v[0] * LUZ[0] + v[1] * LUZ[1]) / m); };
  const g = (c) => paso * (0.20 + 0.66 * Math.pow(c, 0.7)), ga = g(cara(a)), gb = g(cara(b)), gr = Math.max(ga, gb) * 0.75 + Math.min(ga, gb) * 0.25;
  const pt = (t) => t < 0.5 ? mezcla(a, r, t * 2) : mezcla(r, b, t * 2 - 1), an = (t) => t < 0.5 ? ga + (gr - ga) * t * 2 : gr + (gb - gr) * (t * 2 - 1), m = (t, s) => { const p = pt(t), w = an(t) / 2 * s; return [p[0] + d[0] * w, p[1] + d[1] * w]; };
  let sal = '', desde = null; const N = 24, cerrar = (t0, t1) => { if (t1 - t0 < 0.12) return; const ts = [t0, ...(t0 < 0.5 && t1 > 0.5 ? [0.5] : []), t1]; sal += P([...ts.map((t) => m(t, -1)), ...ts.reverse().map((t) => m(t, 1))]); };
  for (let i = 0; i <= N; i++) { const t = i / N, libre = !fuera(pt(t)); if (libre && desde === null) desde = t; if ((!libre || i === N) && desde !== null) { cerrar(desde, libre ? t : (i - 1) / N); desde = null; } }
  return sal;
};
const lado = (l, d, s) => { const a = [l * PUNTA[0] / LARGO, PUNTA[1] / LARGO]; return [PIVOTE[0] + a[0] * d + l * a[1] * s, PIVOTE[1] + a[1] * d - Math.abs(a[0]) * s]; }; // s > 0: hacia afuera
const pierna = (l, paso) => { const a = [l * PUNTA[0] / LARGO, PUNTA[1] / LARGO]; let c = ''; for (let d = 12; d < LARGO - 3; d += paso) { const e = d - 1.5; c += corte(lado(l, e, media(Math.max(10, e))), lado(l, d, 0), lado(l, e, -media(Math.max(10, e))), a, paso, enEscuadra); } return c; };
/* Brazo de la escuadra: cortes a escuadra, que en el vértice terminan en el inglete (x = 100). l: -1 izquierdo, 1 derecho. */
const brazo = (l, paso) => {
  const ancho = 10.97, T = 73.5 / q; let c = '';
  for (let k = 0.5; k * paso < T - 1; k++) { const s = k * paso * q, a = [100 + l * (73.5 - s), 96.5 + s], v = Math.min(ancho, Math.max(0, Math.abs(100 - a[0]) / q - 0.6)); const b = [a[0] - l * v * q, a[1] - v * q]; c += corte(a, mezcla(a, b, 0.5), b, [-l * q, q], paso, enCompas); }
  return c;
};
const escuadra = brazo(-1, 3) + brazo(1, 3), piernas = pierna(-1, 3) + pierna(1, 3);
const borde = (l, s) => 'M' + [10, 33, LARGO].map((d) => lado(l, d, s * (d === 10 ? 3.2 : media(d))).map(n1).join(' ')).join('L');
let anillo = ''; for (let i = 0; i < 30; i++) { const a = (i + 0.5) / 30 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), l = Math.max(0, c * LUZ[0] + s * LUZ[1]), w = 0.028 + 0.066 * Math.pow(l, 0.7);
  const e = (r, o) => [100 + r * Math.cos(a + o), 30 + r * Math.sin(a + o)]; anillo += P([e(12, -w), e(5.6, -w * 1.2), e(5.6, w * 1.2), e(12, w)]); }
const linea = (d, w) => `<path d="${d}" fill="none" stroke="#f0ebe3" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
// Las dos piezas se cruzan como dibujo de línea: no se lee cuál va encima de la otra (pedido de Ariel).
module.exports = `<g class="escuadra">
        <path d="${escuadra}"/>
        ${linea('M34.2 88.7L26.5 96.5 100 170', 0.9)}
        ${linea('M100 170L173.5 96.5 165.8 88.7 100 154.4 34.2 88.7', 0.6)}
      </g>
      <g class="compas">
        <path d="${piernas}${anillo}"/>
        ${linea(borde(-1, 1) + borde(1, -1), 0.9)}
        ${linea(borde(-1, -1) + borde(1, 1), 0.6)}
        ${linea('M100 18a12 12 0 1 1 0 24a12 12 0 1 1 0-24zm0 6.4a5.6 5.6 0 1 0 0 11.2a5.6 5.6 0 1 0 0-11.2z', 0.6)}
        <circle cx="100" cy="30" r="2.2"/>
      </g>`;
if (require.main === module) console.log(module.exports);
