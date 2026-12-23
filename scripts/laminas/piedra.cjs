// Lámina propia para «yrurtia»: catorce figuras arrastran una piedra colosal hacia la luz. Evoca la escena de «Canto al
// trabajo»; no reproduce la obra. node scripts/laminas/piedra.cjs [salida.webp] [prueba.png]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const M = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'buril.js'), 'utf8') });
  const r = await p.evaluate(async ({ q, niveles }) => {
    const { desenfocar, muestra, trazar, entintar } = Buril;
    const w = 1600, h = 1000, N = w * h;
    const X0 = w * 0.36, Y0 = h * 0.80, f = 1500, OJO = 1.7, ZG = 60;          // horizonte, foco, altura del ojo, distancia de la gente
    const LUZ = -11;                                                          // la claridad, en metros a la izquierda del centro
    const norma = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, punto = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
    const cruz = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
    let sem = 1910; const az = () => ((sem = (sem * 16807) % 2147483647) / 2147483647);
    /* Ruido suave, para que la piedra sea bruta. */
    const G = 64, tabla = Float32Array.from({ length: G * G }, az);
    const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), t = (a, c) => tabla[((c % G + G) % G) * G + ((a % G + G) % G)];
      return (t(i, j) * (1 - u) + t(i + 1, j) * u) * (1 - v) + (t(i, j + 1) * (1 - u) + t(i + 1, j + 1) * u) * v; };
    const fbm = (x, y) => 0.5 * ruido(x, y) + 0.28 * ruido(x * 2.1 + 9, y * 2.1) + 0.15 * ruido(x * 4.3, y * 4.3 + 5) + 0.07 * ruido(x * 9, y * 9);
    /* La piedra: un bloque convexo, apenas desbastado. Cada plano: normal y distancia al centro. */
    const C = [21.5, 15, 76], giro = 0.50, cg = Math.cos(giro), sg = Math.sin(giro);
    const rot = ([x, y, z]) => norma([x * cg + z * sg, y, -x * sg + z * cg]);
    const planos = [
      [[-1, 0.10, 0.02], 13.2], [[1, 0.05, 0], 14], [[0.03, 0.07, -1], 11.5], [[0, 0, 1], 12], [[0, -1, 0], 15], [[0.08, 1, 0.04], 19],
      [[-0.75, 0.16, -0.72], 15.6], [[-0.8, 0.62, 0.08], 19.4], [[-0.25, 0.62, -0.78], 19.2], [[0.72, 0.2, -0.75], 16.6], [[-0.62, -0.62, -0.5], 17.6], [[0.2, -0.45, -0.95], 14.8], [[-0.5, 0.35, -0.95], 15.7],
    ].map(([n, d]) => [rot(n), d]);
    const piedra = (dx, dy) => {
      let t0 = -1e9, t1 = 1e9, k = -1; const d = [dx, dy, 1], o = [-C[0], OJO - C[1], -C[2]];
      for (let i = 0; i < planos.length; i++) { const [n, dist] = planos[i], a = punto(n, d), c = dist - punto(n, o); if (Math.abs(a) < 1e-9) { if (c < 0) return null; continue; } const t = c / a; if (a < 0) { if (t > t0) { t0 = t; k = i; } } else if (t < t1) t1 = t; }
      return t0 < t1 && t0 > 0 ? [t0, k] : null;
    };
    const T = new Float32Array(N), D = new Float32Array(N), Z = new Float32Array(N);
    const SOL = norma([-0.93, 0.16, 0.34]);
    const cielo = (x, y) => { const e = Math.max(0, y), a = x - (X0 + LUZ * f / ZG); return 0.98 * Math.exp(-Math.pow(Math.abs(a) / 470, 1.7)) * Math.exp(-e / 105) + 0.26 * Math.exp(-Math.pow(Math.abs(a) / (a > 0 ? 560 : 760), 2)) * Math.exp(-e / 300); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, dx = (i + 0.5 - X0) / f, dy = (Y0 - j - 0.5) / f;
      let tono = 0, ang = 0, zona = 0; const hit = piedra(dx, dy);
      if (hit && OJO + dy * hit[0] > 0) {
        const [t, k] = hit, [n] = planos[k], P = [dx * t, OJO + dy * t, t];
        const u = norma(cruz([0, 1, 0], n)), v = cruz(n, u), pu = punto(P, u), pv = punto(P, v), tx = fbm(pu * 0.22 + k * 7, pv * 0.22), fino = fbm(pu * 0.9, pv * 0.9 + k * 3);
        const directa = Math.pow(Math.max(0, punto(n, SOL)), 0.8), alto = Math.exp(-Math.max(0, P[1] - 1) / 17), cerca = Math.exp(-Math.max(0, P[0] - 6) / 26);
        tono = (0.98 * directa * alto * cerca + 0.10 * alto + 0.035) * (0.45 + 1.05 * tx) * (0.72 + 0.5 * fino);
        // golpes de cincel: vetas en diagonal
        tono *= 0.82 + 0.3 * Math.pow(Math.abs(Math.sin(pu * 0.55 + pv * 0.38 + 3 * tx)), 0.6);
        // dirección del trazo: sobre la cara, algo caída, y ondea con la piedra
        const g = -0.35 + 0.9 * (tx - 0.5), e = u.map((c, m) => c * Math.cos(g) + v[m] * Math.sin(g));
        ang = Math.atan2(-(e[1] - e[2] * dy), e[0] - e[2] * dx); zona = 10 + k;
      } else if (dy < 0) {
        const t = OJO / -dy, x = dx * t, a = i - (X0 + LUZ * f / ZG), baja = j - Y0;
        const haz = Math.exp(-Math.pow(Math.abs(a) / (430 + 1.5 * baja), 2));
        tono = (0.86 * haz + 0.05 * Math.exp(-Math.max(0, a) / 500)) * Math.min(1, Math.pow(Math.max(0, (t - 12) / 40), 0.9)) * (0.62 + 0.7 * fbm(x * 0.35, t * 0.10));
        if (x > 6) tono *= 0.10 + 0.90 * Math.exp(-(x - 6) / 3.5);  // sombra de la piedra
        zona = 1;
      } else { tono = cielo(i, Y0 - j) * (0.70 + 0.55 * fbm(i * 0.004 + 3, j * 0.03)); zona = 2; }
      T[o] = Math.min(1, Math.max(0, tono)); D[o] = ang; Z[o] = zona;
    }
    const Ts = desenfocar(T, w, h, 1), CC = new Float32Array(N), SS = new Float32Array(N); for (let o = 0; o < N; o++) { CC[o] = Math.cos(2 * D[o]); SS[o] = Math.sin(2 * D[o]); }
    const angulo = (x, y) => 0.5 * Math.atan2(SS[(y | 0) * w + (x | 0)], CC[(y | 0) * w + (x | 0)]), tono = (x, y) => muestra(Ts, w, h, x, y);
    const trazos = [];
    for (const zz of [...new Set(Z)]) {
      const enc = (x, y) => Z[(y | 0) * w + (x | 0)] === zz;
      trazos.push(...trazar({ w, h, angulo, sep: (x, y) => zz === 1 ? 2.4 + 3.4 * Math.min(1, Math.max(0, (y - Y0) / 170)) : zz === 2 ? 3.4 + 1.2 * Math.min(1, (Y0 - y) / 500) : 3.7, vale: (x, y) => enc(x, y) && tono(x, y) > (zz === 2 ? 0.02 + 0.075 * ruido(x * 0.006, (y / 3 | 0) * 7.3) : 0.02), min: zz === 2 ? 20 : 8, junta: 0.6 }));
    }
    const k = 2, big = new OffscreenCanvas(w * k, h * k), z = big.getContext('2d'); z.strokeStyle = '#f0ebe3'; z.lineCap = 'round';
    entintar(z, trazos, { tono: (x, y) => Math.pow(tono(x, y), 0.85), ancho: (x, y) => { const c = Z[(y | 0) * w + (x | 0)]; return c === 1 ? 2.3 + 3 * Math.min(1, Math.max(0, (y - Y0) / 170)) : c === 2 ? 3.3 : 3.6; }, escala: k, corte: 0.02, pulso: 0.05 });
    /* La gente: catorce siluetas a contraluz, inclinadas por el esfuerzo, y dos sogas. */
    const m = f / ZG * k, pie = Y0 * k + OJO * m, px = (x) => X0 * k + x * m; z.lineJoin = 'round';
    const figura = (x, alto, inc, paso, frente) => {
      const E = m * alto, cad = [px(x), pie - E * 0.50], dir = -1, s = Math.sin(inc), c = Math.cos(inc);
      const hombro = [cad[0] + dir * E * 0.33 * s, cad[1] - E * 0.33 * c], cab = [hombro[0] + dir * E * 0.13 * Math.sin(inc + 0.25), hombro[1] - E * 0.13 * Math.cos(inc + 0.25)];
      const linea = (ancho, ...pts) => { z.lineWidth = ancho * E; z.beginPath(); z.moveTo(...pts[0]); for (const q of pts.slice(1)) z.lineTo(...q); z.stroke(); };
      linea(0.135, cad, [(cad[0] + hombro[0]) / 2 - dir * 0.012 * E, (cad[1] + hombro[1]) / 2], hombro);                    // torso
      linea(0.095, cad, [cad[0] + dir * E * (0.10 + 0.10 * paso), pie - E * 0.27], [cad[0] + dir * E * (0.06 + 0.12 * paso), pie - E * 0.02]); // pierna que avanza
      linea(0.090, cad, [cad[0] - dir * E * (0.05 + 0.08 * paso), pie - E * 0.26], [cad[0] - dir * E * (0.20 + 0.14 * paso), pie - E * 0.015]); // pierna que empuja
      z.beginPath(); z.ellipse(cab[0], cab[1], E * 0.058, E * 0.070, 0, 0, 7); z.fill();
      const mano = frente ? [hombro[0] + dir * E * 0.16, hombro[1] + E * 0.17] : [hombro[0] - dir * E * 0.02, hombro[1] + E * 0.05];
      linea(0.055, hombro, [hombro[0] + dir * E * 0.05, hombro[1] + E * 0.14], mano);
      return hombro;
    };
    z.globalCompositeOperation = 'destination-out'; z.strokeStyle = z.fillStyle = '#000';
    const filas = [[], []];
    for (let i = 0; i < 14; i++) { const fila = i % 2, x = -19.5 + i * 1.72 + (az() - 0.5) * 0.5; filas[fila].push(figura(x, 1.72 + 0.16 * az() - (i === 5 ? 0.25 : 0), 0.50 + 0.22 * az() + (i > 9 ? 0.08 : 0), az(), az() > 0.45)); }
    const nudo = [[px(9.4), pie - 3.0 * m], [px(9.8), pie - 2.2 * m]];
    filas.forEach((fila, i) => { z.lineWidth = 0.075 * m; z.beginPath(); z.moveTo(...fila[0]); for (const q of fila.slice(1)) z.lineTo(...q); const u = fila[fila.length - 1]; z.quadraticCurveTo((u[0] + nudo[i][0]) / 2, (u[1] + nudo[i][1]) / 2 + 0.12 * m, ...nudo[i]); z.stroke(); });
    /* sombras largas hacia quien mira */
    filas.flat().forEach(([x]) => { const g = z.createLinearGradient(0, pie, 0, pie + 5 * m); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = g; const cx = px(LUZ), a = (x - cx) * 0.55; z.beginPath(); z.moveTo(x + 0.1 * m, pie - 2); z.lineTo(x + 0.75 * m, pie - 2); z.lineTo(x + 1.0 * m + a, pie + 5 * m); z.lineTo(x - 0.1 * m + a, pie + 5 * m); z.fill(); });
    z.globalCompositeOperation = 'source-over';
    const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const y = fin.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(big, 14 * k, 9 * k, (w - 28) * k, (h - 18) * k, 0, 0, w, h);
    const im = y.getImageData(0, 0, w, h), e = im.data; for (let i = 0; i < e.length; i += 4) { const v = Math.round(e[i + 3] / 255 * niveles) / niveles; e[i] = 240; e[i + 1] = 235; e[i + 2] = 227; e[i + 3] = Math.round(v * 255); } y.putImageData(im, 0, 0);
    const web = fin.toDataURL('image/webp', q), mm = document.createElement('canvas'); mm.width = w; mm.height = h; const mg = mm.getContext('2d'); mg.fillStyle = '#1b0303'; mg.fillRect(0, 0, w, h); mg.drawImage(fin, 0, 0);
    return { web, png: mm.toDataURL('image/png'), n: trazos.length };
  }, { q: +(process.env.Q || 1), niveles: +(process.env.NIVELES || 7) });
  const out = path.resolve(process.argv[2] || M + '/assets/img/piedra-buril.webp');
  fs.writeFileSync(out, Buffer.from(r.web.split(',')[1], 'base64'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(r.n, (fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
