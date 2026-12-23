// Lámina propia para «progreso»: la entrada del templo. Dos columnas exentas con granadas, pavimento mosaico hasta el
// umbral, un arco de medio punto y una puerta con luz. Compuesta como la ilustración de la página de Ariel. Sin letras en
// las columnas (su lugar cambia según el rito) y sin figuras. node scripts/laminas/templo.cjs [salida.webp] [prueba.png]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const M = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'buril.js'), 'utf8') });
  const r = await p.evaluate(async ({ q, niveles }) => {
    const { desenfocar, muestra, trazar, entintar } = Buril;
    const w = 1600, h = 1000, N = w * h, X0 = w * 0.618, Y0 = h * 0.655, f = 1500, OJO = 6.6;   // horizonte, foco, altura del ojo
    const FONDO = 122, ZC = 96, A = 12.1, LOSA = 2.15, MITAD = 3.5 * LOSA;       // metros: muro, columnas, media distancia entre ejes, losa (7 de ancho)
    const PX = f / FONDO, SUELO = Y0 + OJO * PX, PUERTA = [58, 290], ARCO = [304, SUELO - 392]; // en píxeles, sobre el muro
    const s01 = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const H = 27.8, R = 2.75, toro = (y, c, a, r) => { const u = (y - c) / a; return Math.abs(u) < 1 ? r * Math.sqrt(1 - u * u) : 0; };
    const radio = (y) => y < 0 || y > H ? 0 : y < 1.3 ? 4.1 : y < 3.8 ? Math.max(R + 0.3, R + 0.5 + toro(y, 2.0, 0.65, 0.7), R + 0.35 + toro(y, 3.2, 0.5, 0.45)) : R * (1 - 0.13 * s01(6, H, y));
    const cols = [[-A, ZC], [A, ZC]], RM = 4.2;
    const T = new Float32Array(N), D = new Float32Array(N), Z = new Float32Array(N), luces = [-2, -1, 0, 1, 2].map((i) => i * 1.7);
    const tapa = (x, z, lx) => { const dx = lx - x, dz = FONDO + 1 - z, l2 = dx * dx + dz * dz; for (const [cx, cz] of cols) { const t = ((cx - x) * dx + (cz - z) * dz) / l2; if (t <= 0 || t >= 1) continue; const ex = x + dx * t - cx, ez = z + dz * t - cz; if (ex * ex + ez * ez < 12) return 1; } return 0; };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, dx = (i + 0.5 - X0) / f, dy = (Y0 - j - 0.5) / f; let tz = FONDO, tono = 0, ang = 0, zona = 2, n = null, ci = 0;
      if (dy < 0 && OJO / -dy < FONDO) { tz = OJO / -dy; zona = 1; }
      cols.forEach(([cx, cz], k) => {
        const a = dx * dx + 1, bb = -(dx * cx + cz), c = cx * cx + cz * cz - RM * RM, di = bb * bb - a * c; if (di <= 0) return;
        for (let t = (-bb - Math.sqrt(di)) / a, t1 = (-bb + Math.sqrt(di)) / a; t < t1 && t < tz; t += 0.03) { const x = dx * t - cx, y = OJO + dy * t, z = t - cz, r = radio(y); if (r && x * x + z * z < r * r) { tz = t; zona = 3; ci = k; n = [x / r, 0, z / r]; break; } }
      });
      const x = dx * tz, y = OJO + dy * tz, z = tz, lz = FONDO + 1 - z;
      if (zona === 1) {
        if (Math.abs(x) > MITAD) { zona = 9; }                                   // fuera del mosaico, negro
        else {
          let s = 0; for (const lx of luces) s += 1 - tapa(x, z, lx); s /= luces.length;
          const claro = ((Math.floor(x / LOSA + 0.5) + Math.floor((FONDO - z) / LOSA)) & 1) === 0, haz = Math.exp(-((x / (9 + lz * 0.12)) ** 2));
          tono = (0.10 + 0.95 * s * haz) * Math.pow(1 / (1 + (lz / 62) ** 2), 0.55) * Math.pow(s01(22, 62, z), 0.7) * (claro ? 1 : 0.05); ci = claro ? 0 : 1;
          if (MITAD - Math.abs(x) < 0.16) { tono = 0.5 * s01(26, 70, z); }
        }
      } else if (zona === 2) {
        const X = i + 0.5 - X0, Y = j + 0.5, px = Math.max(0, Math.abs(X) - PUERTA[0]), py = Math.max(0, SUELO - PUERTA[1] - Y), e = Math.hypot(px, py), ce = (v) => { const u = Math.min(1, Math.max(0, (v - PUERTA[0]) / (ARCO[0] - PUERTA[0]))); return SUELO - PUERTA[1] + (ARCO[1] - SUELO + PUERTA[1]) * u; },
          rr = (() => { let v = Math.abs(X); for (let m = 0; m < 14; m++) { const c = Y - ce(v); v = 0.5 * v + 0.5 * (c < 0 ? Math.hypot(X, c) : Math.abs(X)); } return v; })(), yc = Y - ce(rr), alto = Math.exp(-Math.max(0, SUELO - Y - 260) / 420);
        ang = yc < 0 ? Math.atan2(X, -yc) : Math.PI / 2;                         // los cortes nacen en la puerta y se abren hasta el arco
        if (e === 0) tono = 1;
        else if (rr < ARCO[0] - 3) { tono = 0.60 * Math.exp(-e / 52) + 0.30 * Math.exp(-e / 170) + 0.035; if (e < 12) tono = 0; }
        else if (rr < ARCO[0]) tono = 0;
        else if (rr < ARCO[0] + 11) { tono = 0.62 * alto; ci = 1; }               // dos molduras lisas
        else if (rr > ARCO[0] + 18 && rr < ARCO[0] + 24) { tono = 0.34 * alto; ci = 2; }
        else { tono = 0; zona = 9; }
      } else {
        const L = [-x, lz], l = Math.hypot(...L), lado = Math.max(0, (n[0] * L[0] + n[2] * L[1]) / l), eje = Math.max(0, -n[0] * Math.sign(x)), alto = Math.exp(-Math.max(0, y - 8) / 30);
        tono = 0.98 * Math.pow(eje, 1.6) * (0.35 + 0.65 * alto) + 0.7 * lado + 0.055;
        if (y > 3.9) { const g = Math.atan2(n[2], n[0]) * 24 / (2 * Math.PI), u = Math.abs(((g % 1) + 1) % 1 - 0.5) * 2; tono *= 0.25 + 0.95 * Math.pow(1 - u, 0.6); ang = Math.PI / 2; ci += 2; }  // estrías a lo largo del fuste
        else { const a2 = -n[2], b2 = n[0]; ang = Math.atan2(b2 * dy, a2 - b2 * dx); }
      }
      T[o] = Math.min(1, Math.max(0, tono)); D[o] = ang; Z[o] = zona * 100 + ci;
    }
    const Ts = desenfocar(T, w, h, 1), C = new Float32Array(N), S = new Float32Array(N); for (let o = 0; o < N; o++) { C[o] = Math.cos(2 * D[o]); S[o] = Math.sin(2 * D[o]); }
    const idx = (x, y) => (y | 0) * w + (x | 0), angulo = (x, y) => 0.5 * Math.atan2(S[idx(x, y)], C[idx(x, y)]), tono = (x, y) => muestra(Ts, w, h, x, y);
    const trazos = [], piso = (y) => Math.min(1, Math.max(0, (y - SUELO) / 250));
    for (const zz of new Set(Z)) { if (zz >= 900 || zz < 200) continue; const enc = (x, y) => Z[idx(x, y)] === zz;   // cada superficie se talla por separado
      trazos.push(...trazar({ w, h, angulo, sep: (x, y) => zz < 300 ? (zz > 200 ? 2.7 : 3.4) : zz < 302 ? 3.3 : 2.6, vale: (x, y) => enc(x, y) && tono(x, y) > 0.02, min: 6, junta: 0.6 })); }
    const k = 2, big = new OffscreenCanvas(w * k, h * k), z = big.getContext('2d'); z.strokeStyle = '#f0ebe3'; z.lineCap = 'round';
    entintar(z, trazos, { tono: (x, y) => Math.pow(tono(x, y), 0.85), ancho: (x, y) => { const v = Z[idx(x, y)]; return v < 300 ? 3.0 : v < 302 ? 3.0 : 2.5; }, escala: k, corte: 0.02, pulso: 0.03 });
    /* mosaico: cada loseta clara lleva sus propios renglones; las oscuras quedan sin tallar */
    z.lineCap = 'butt';
    for (let r = 0; FONDO - r * LOSA > 1; r++) {
      const y0 = Y0 + f * OJO / (FONDO - r * LOSA), y1 = Math.min(h, Y0 + f * OJO / Math.max(1, FONDO - (r + 1) * LOSA)); if (y0 >= h) break;
      const n = Math.max(1, Math.round((y1 - y0) / (2.4 + 3.2 * piso(y0)))), alto = (y1 - y0) / n;
      for (let c = -9; c <= 9; c++) { if ((c + r) & 1) continue; const a = Math.max(-MITAD, (c - 0.5) * LOSA), b = Math.min(MITAD, (c + 0.5) * LOSA); if (a >= b) continue;
        for (let i = 0; i < n; i++) { const y = y0 + (i + 0.5) * alto, d = f * OJO / (y - Y0), e = f / d, x0 = X0 + a * e + 0.6, x1 = X0 + b * e - 0.6;
          for (let x = x0; x < x1; x += 6) { const t = Math.pow(tono(Math.min(x + 3, x1), y), 0.85); if (t < 0.03) continue; z.lineWidth = Math.min(0.94, t * 0.96) * alto * k; z.beginPath(); z.moveTo(x * k, y * k); z.lineTo(Math.min(x + 6.3, x1) * k, y * k); z.stroke(); } } }
    }
    z.lineCap = 'round';
    z.fillStyle = '#f0ebe3'; z.fillRect((X0 - PUERTA[0]) * k, (SUELO - PUERTA[1]) * k, 2 * PUERTA[0] * k, PUERTA[1] * k);
    z.lineWidth = 1.7 * k; z.lineCap = 'butt'; z.beginPath(); z.moveTo((X0 - PUERTA[0] - 8) * k, SUELO * k); z.lineTo((X0 - PUERTA[0] - 8) * k, (SUELO - PUERTA[1] - 8) * k); z.lineTo((X0 + PUERTA[0] + 8) * k, (SUELO - PUERTA[1] - 8) * k); z.lineTo((X0 + PUERTA[0] + 8) * k, SUELO * k); z.stroke(); z.lineCap = 'round';   // marco
    /* Capitel y granadas: dibujados a mano alzada de código, en píxeles, con la luz del lado de la puerta. */
    const capitel = (cx, cy, L) => {
      z.save(); z.scale(k, k); z.translate(cx, cy); const luz = (t) => 0.16 + 0.84 * Math.pow(Math.min(1, Math.max(0, (t * L + 0.55) / 1.45)), 1.3);
      const borrar = (fn) => { z.globalCompositeOperation = 'destination-out'; z.beginPath(); fn(); z.fill(); z.globalCompositeOperation = 'source-over'; };
      const linea = (ancho, fn) => { z.lineWidth = ancho; z.beginPath(); fn(); z.stroke(); };
      const W = (v) => 38 + 20 * Math.pow(v, 2.2);                              // media anchura de la campana, v de 0 (abajo) a 1
      borrar(() => { z.moveTo(-46, 4); z.lineTo(46, 4); for (let v = 0; v <= 1; v += 0.1) z.lineTo(W(v) + 3, -10 - 54 * v); z.lineTo(70, -64); z.lineTo(70, -92); z.lineTo(-70, -92); z.lineTo(-70, -64); for (let v = 1; v >= 0; v -= 0.1) z.lineTo(-W(v) - 3, -10 - 54 * v); });
      for (let i = 0; i < 4; i++) for (let x = -42; x < 42; x += 3) linea(1.9 * luz((x + 1.5) / 42) * (i === 0 || i === 3 ? 0.55 : 1), () => { z.moveTo(x, -1 - i * 2.5); z.lineTo(x + 3, -1 - i * 2.5); });   // collarino
      for (let c = -2; c <= 2; c++) for (let m = -5; m <= 5; m++) {              // cinco pétalos de lirio: cortes que suben y se abren
        const u = m / 5.6, tope = 0.98 - 0.42 * u * u - (Math.abs(c) === 2 ? 0.06 : 0), t0 = (c + u * 0.47) / 2.5; let prev = null;
        for (let v = 0; v <= tope; v += 0.05) { const t = t0 * (1 + 0.05 * v), x = Math.sin(t * 1.5) / Math.sin(1.5) * W(v), y = -12 - 52 * v; if (prev) linea(2.0 * luz(t) * (1 - 0.72 * Math.abs(u)) * (0.55 + 0.45 * v), () => { z.moveTo(...prev); z.lineTo(x, y); }); prev = [x, y]; }
      }
      for (const l of [-1, 1]) { const vx = l * 55, vy = -61, br = luz(l * 0.9); borrar(() => z.arc(vx, vy, 15.5, 0, 7)); let prev = null;   // volutas
        for (let a = 0; a < 2 * Math.PI * 2.4; a += 0.12) { const r = 14 * (1 - a / (2 * Math.PI * 2.75)), x = vx + l * r * Math.sin(a), y = vy - r * Math.cos(a); if (prev) linea((1.1 + 2.0 * br) * (1 - 0.4 * a / 15), () => { z.moveTo(...prev); z.lineTo(x, y); }); prev = [x, y]; }
        linea(1.0 + 1.6 * br, () => { z.moveTo(vx, vy - 14); z.quadraticCurveTo(l * 26, vy - 15, 0, vy - 8); }); }
      for (let i = 0; i < 5; i++) for (let x = -66; x < 66; x += 3) linea((i === 4 ? 2.4 : 1.7) * luz((x + 1.5) / 66), () => { z.moveTo(x, -79 - i * 2.9); z.lineTo(x + 3, -79 - i * 2.9); });   // ábaco
      const granada = (gx, gy, R, abierta) => {
        borrar(() => z.arc(gx, gy, R + 2, 0, 7)); borrar(() => z.rect(gx - 7, gy - R - 10, 14, 12));
        for (let m = -7; m <= 7; m++) { const u = m / 7.4; let prev = null; for (let v = -0.97; v <= 0.97; v += 0.08) { const an = Math.sqrt(1 - v * v), x = gx + Math.sin(u * 1.5) * R * an, y = gy + v * R; if (prev) linea(2.1 * luz(Math.sin(u * 1.5)) * (0.35 + 0.65 * an) * (v < 0 ? 0.85 : 1), () => { z.moveTo(...prev); z.lineTo(x, y); }); prev = [x, y]; } }
        for (let m = -2; m <= 2; m++) linea(1.7 * (0.5 + 0.5 * luz(m / 2)), () => { z.moveTo(gx + m * 1.7, gy - R + 1); z.lineTo(gx + m * 3.1, gy - R - 8 + Math.abs(m) * 1.2); });   // corona
        const ox = gx + abierta * 3; borrar(() => z.ellipse(ox, gy + 1, 6.2, 13.5, abierta * 0.22, 0, 7)); linea(1.1, () => z.ellipse(ox, gy + 1, 6.2, 13.5, abierta * 0.22, 0, 7));   // entreabierta, con sus granos
        [[-1.8, -7.5], [1.9, -5], [-1.9, -2], [2, 1], [-1.7, 4], [1.6, 6.8], [-0.4, 9.4]].forEach(([a, c]) => { z.beginPath(); z.arc(ox + a - abierta * c * 0.2, gy + 1 + c, 1.65, 0, 7); z.fill(); });
      };
      granada(0, -91 - 58, 21, L); granada(-23.5, -91 - 21, 21, -1); granada(23.5, -91 - 21, 21, 1); z.restore();
    };
    for (const l of [-1, 1]) capitel(X0 + l * A * f / ZC, Y0 - (H - OJO) * f / ZC, -l);
    const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const y = fin.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(big, 0, 0, w, h);
    const im = y.getImageData(0, 0, w, h), e = im.data; for (let i = 0; i < e.length; i += 4) { const v = Math.round(e[i + 3] / 255 * niveles) / niveles; e[i] = 240; e[i + 1] = 235; e[i + 2] = 227; e[i + 3] = Math.round(v * 255); } y.putImageData(im, 0, 0);
    const web = fin.toDataURL('image/webp', q); const m = document.createElement('canvas'); m.width = w; m.height = h; const mg = m.getContext('2d'); mg.fillStyle = '#1b0303'; mg.fillRect(0, 0, w, h); mg.drawImage(fin, 0, 0);
    return { web, png: m.toDataURL('image/png'), n: trazos.length };
  }, { q: +(process.env.Q || 1), niveles: +(process.env.NIVELES || 12) });
  const out = path.resolve(process.argv[2] || M + '/assets/img/templo-buril.webp');
  fs.writeFileSync(out, Buffer.from(r.web.split(',')[1], 'base64'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(r.n, (fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
