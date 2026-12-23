// Lámina propia para «simbolos»: una sala inmensa, a oscuras, con una puerta mínima iluminada. Geometría trazada con código
// y pasada a buril. node scripts/laminas/templo.cjs [salida.webp] [prueba.png]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const M = path.resolve(__dirname, '../..');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'buril.js'), 'utf8') });
  const r = await p.evaluate(async ({ q, niveles }) => {
    const { desenfocar, muestra, trazar, entintar } = Buril;
    const w = 1600, h = 1000, N = w * h, X0 = w * 0.618, Y0 = h * 0.742, f = 1500, OJO = 2.1;
    const FONDO = 190, PUERTA = [2.6, 11.5], R = 3.7, A = 17;                 // metros: media puerta, su alto, radio y eje de columnas
    const cols = []; for (let z = 34; z < FONDO - 6; z += 25) cols.push([-A, z], [A, z]);
    const ALTURA = 92, GENTE = [-0.7, 104];                                   // techo; una persona camina hacia la puerta
    const luces = [-2, -1, 0, 1, 2].map((i) => i * 1.05);
    const T = new Float32Array(N), D = new Float32Array(N), Z = new Float32Array(N);
    const tapa = (x, z, lx, saltar) => {                                       // ¿una columna tapa la luz?
      const dx = lx - x, dz = FONDO + 1 - z, l2 = dx * dx + dz * dz;
      for (let i = 0; i < cols.length; i++) { if (i === saltar) continue; const [cx, cz] = cols[i]; const t = ((cx - x) * dx + (cz - z) * dz) / l2; if (t <= 0 || t >= 1) continue; const ex = x + dx * t - cx, ez = z + dz * t - cz; if (ex * ex + ez * ez < R * R) return 1; }
      return 0;
    };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = j * w + i, dx = (i + 0.5 - X0) / f, dy = (Y0 - j - 0.5) / f;   // rayo (dx, dy, 1)
      let tz = 1e9, tono = 0, ang = 0, zona = 0;
      if (dy < 0) { tz = OJO / -dy; zona = 1; } else if (dy > 0) { const t = (ALTURA - OJO) / dy; if (t < tz) { tz = t; zona = 4; } }
      if (FONDO < tz) { tz = FONDO; zona = 2; }
      let ci = -1;
      for (let k = 0; k < cols.length; k++) {
        const [cx, cz] = cols[k], a = dx * dx + 1, bb = -(dx * cx + cz), c = cx * cx + cz * cz - R * R, di = bb * bb - a * c;
        if (di <= 0) continue; const t = (-bb - Math.sqrt(di)) / a; if (t > 1 && t < tz) { tz = t; ci = k; zona = 3; }
      }
      const x = dx * tz, y = OJO + dy * tz, z = tz;
      const lz = FONDO + 1 - z, dist = Math.hypot(x, y - 4, lz), cae = 1 / (1 + (dist / 62) ** 2);
      if (zona === 1) {
        let s = 0; for (const lx of luces) s += 1 - tapa(x, z, lx, -1); s /= luces.length;
        const haz = Math.exp(-((x / (4 + lz * 0.085)) ** 2));
        tono = (0.07 + 1.0 * s * (0.16 + 0.84 * haz)) * Math.pow(cae, 0.55) * Math.pow(Math.min(1, Math.max(0, (z - 12) / 70)), 1.1);
        tono *= 1 - Math.min(1, Math.max(0, (Math.abs(x) - A) / (R * 0.8))) * Math.min(1, Math.max(0, (z - 45) / 25)); // detrás de las columnas, negro: sin retazos de piso sueltos
        const sg = Math.abs(x - GENTE[0] * (1 + (GENTE[1] - z) / 210)); if (z < GENTE[1]) tono *= 1 - 0.9 * Math.exp(-((sg / (0.42 + (GENTE[1] - z) * 0.006)) ** 4)) * Math.exp(-(GENTE[1] - z) / 60);
        ang = 0;
      } else if (zona === 2) {
        const px = Math.max(0, Math.abs(x) - PUERTA[0]), py = Math.max(0, y - PUERTA[1]);
        if (px === 0 && py === 0) tono = 1; else { const e = Math.hypot(px, py); tono = 0.70 * Math.exp(-e / 4) + 0.30 * Math.exp(-e / 24); if (e < 0.75) tono *= 0.25; if (Math.abs(x) > A) tono = 0; }
        ang = Math.PI / 2;
      } else if (zona === 3) {
        const [cx, cz] = cols[ci], nx = (x - cx) / R, nz = (z - cz) / R, l = Math.hypot(-x, lz);
        const lado = Math.max(0, (nx * -x + nz * lz) / l), eje = Math.max(0, -nx * Math.sign(cx)), aire = Math.min(1, z / FONDO);
        const g = Math.atan2(nz, nx) * 20, estria = 0.62 + 0.38 * Math.pow(Math.abs(Math.cos(g / 2)), 0.7);
        const alto = Math.exp(-Math.max(0, y - 3) / (24 + 26 * aire));
        tono = ((0.95 * Math.pow(eje, 1.7) * (0.22 + 0.78 * aire * aire) + 0.8 * lado) * estria * Math.pow(cae, 0.32) + 0.10 * aire * aire) * alto;
        if (y < 1.6) tono *= 0.55 + 0.45 * (y > 1.45);
        const tx = -nz, tz2 = nx; ang = Math.atan2(-(-tz2 * dy) / 1, tx - tz2 * dx); // anillo de la columna, proyectado
      } else { tono = 0; ang = 0; }
      T[o] = Math.min(1, Math.max(0, tono)); D[o] = ang; Z[o] = zona * 100 + ci;
    }
    const Ts = desenfocar(T, w, h, 1);
    const C = new Float32Array(N), S = new Float32Array(N); for (let o = 0; o < N; o++) { C[o] = Math.cos(2 * D[o]); S[o] = Math.sin(2 * D[o]); }
    const angulo = (x, y) => 0.5 * Math.atan2(S[(y | 0) * w + (x | 0)], C[(y | 0) * w + (x | 0)]);
    const tono = (x, y) => muestra(Ts, w, h, x, y);
    const trazos = [];
    // cada superficie se talla por separado: las líneas no saltan de una a otra
    const zonas = [...new Set(Z)];
    for (const zz of zonas) {
      if (zz >= 400) continue;
      const enc = (x, y) => Z[(y | 0) * w + (x | 0)] === zz;
      trazos.push(...trazar({ w, h, angulo, sep: (x, y) => zz < 200 ? 2.4 + 3.2 * Math.min(1, Math.max(0, (y - Y0) / 210)) : zz < 300 ? 3 : 3.6, vale: (x, y) => enc(x, y) && tono(x, y) > 0.02, min: 6, junta: 0.6 }));
    }
    const k = 2, big = new OffscreenCanvas(w * k, h * k), z = big.getContext('2d'); z.strokeStyle = '#f0ebe3'; z.lineCap = 'round';
    entintar(z, trazos, { tono: (x, y) => Math.pow(tono(x, y), 0.85), ancho: (x, y) => Z[(y | 0) * w + (x | 0)] < 200 ? 2.3 + 3 * Math.min(1, Math.max(0, (y - Y0) / 190)) : 3.1, escala: k, corte: 0.02, pulso: 0.03 });
    z.fillStyle = '#f0ebe3'; const kp = f / FONDO; z.fillRect((X0 - PUERTA[0] * kp) * k, (Y0 + OJO * kp - PUERTA[1] * kp) * k, 2 * PUERTA[0] * kp * k, PUERTA[1] * kp * k);
    // la persona, a contraluz: se recorta de la luz
    { const g = z, kg = f / GENTE[1] * k, x = X0 * k + GENTE[0] * kg, y = Y0 * k + OJO * kg, a = 1.8 * kg;
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
      g.beginPath(); g.ellipse(x, y - a * 0.93, a * 0.06, a * 0.075, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - a * 0.06, y - a * 0.86); g.quadraticCurveTo(x - a * 0.17, y - a * 0.82, x - a * 0.16, y - a * 0.45); g.lineTo(x - a * 0.13, y - a * 0.02); g.lineTo(x + a * 0.12, y); g.lineTo(x + a * 0.16, y - a * 0.45); g.quadraticCurveTo(x + a * 0.17, y - a * 0.82, x + a * 0.06, y - a * 0.86); g.fill();
      g.globalCompositeOperation = 'source-over'; }
    const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const y = fin.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(big, 0, 0, w, h);
    const im = y.getImageData(0, 0, w, h), e = im.data; for (let i = 0; i < e.length; i += 4) { const v = Math.round(e[i + 3] / 255 * niveles) / niveles; e[i] = 240; e[i + 1] = 235; e[i + 2] = 227; e[i + 3] = Math.round(v * 255); } y.putImageData(im, 0, 0);
    const web = fin.toDataURL('image/webp', q); const m = document.createElement('canvas'); m.width = w; m.height = h; const mg = m.getContext('2d'); mg.fillStyle = '#1b0303'; mg.fillRect(0, 0, w, h); mg.drawImage(fin, 0, 0);
    return { web, png: m.toDataURL('image/png'), n: trazos.length };
  }, { q: +(process.env.Q || 1), niveles: +(process.env.NIVELES || 7) });
  const out = path.resolve(process.argv[2] || M + '/assets/img/templo-buril.webp');
  fs.writeFileSync(out, Buffer.from(r.web.split(',')[1], 'base64'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(r.n, (fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
