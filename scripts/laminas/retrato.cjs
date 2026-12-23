// Grabado a buril de Pueyrredón, desde el retrato original. node scripts/laminas/retrato.cjs [salida.webp] [prueba.png]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const M = path.resolve(__dirname, '../..'), SRC = path.join(M, 'assets/img/pueyrredon.jpg');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'buril.js'), 'utf8') });
  const r = await p.evaluate(async ({ src, q, S, niveles }) => {
    const { desenfocar, muestra, tensor, trazar, entintar } = Buril;
    const img = new Image(); img.src = src; await img.decode();
    const w = img.width, h = img.height, N = w * h;
    const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h).data, L0 = new Float32Array(N);
    for (let o = 0; o < N; o++) L0[o] = (0.36 * d[o * 4] + 0.54 * d[o * 4 + 1] + 0.10 * d[o * 4 + 2]) / 255;
    // figura recortada del fondo (contorno a mano sobre el original)
    const fig = [[80,1424],[112,1200],[128,1078],[104,1062],[110,918],[128,890],[262,862],[380,826],[396,742],[372,692],[386,654],[362,612],[346,566],[346,505],[298,470],[284,430],[306,392],[302,345],[340,304],[338,266],[368,242],[360,206],[405,196],[440,168],[500,153],[562,163],[612,184],[664,216],[700,268],[722,330],[728,400],[737,440],[752,500],[748,548],[736,590],[756,700],[766,752],[830,778],[940,803],[1050,828],[1106,868],[1126,910],[1142,1060],[1168,1200],[1181,1424]];
    const traza = (pts, blur) => { const k = new OffscreenCanvas(w, h), z = k.getContext('2d'); z.fillStyle = '#fff'; z.filter = `blur(${blur}px)`; z.beginPath(); pts.forEach(([x, y], i) => i ? z.lineTo(x, y) : z.moveTo(x, y)); z.fill(); const e = z.getImageData(0, 0, w, h).data, o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = e[i * 4 + 3] / 255; return o; };
    const figura = traza(fig, 3);
    const cara = traza([[372,360],[400,330],[470,335],[560,300],[640,340],[690,440],[690,560],[650,640],[585,690],[545,740],[470,740],[415,690],[385,620],[352,520],[356,420]], 14);
    const pelo = traza([[262,150],[560,120],[760,220],[770,600],[640,660],[600,560],[640,420],[600,320],[470,320],[385,340],[372,440],[362,660],[262,520]], 8);
    // tono: suavizado, con el contraste local que un grabador exagera
    const L = desenfocar(L0, w, h, 1), L2 = desenfocar(L0, w, h, 2), M1 = desenfocar(L0, w, h, 6), M2 = desenfocar(L0, w, h, 16), G = desenfocar(L0, w, h, 42);
    const T = new Float32Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x, l = L[o], m = M1[o], k = figura[o];
      const n = L2[o];
      // piel: rango completo entre la mejilla en sombra y la frente, más el dibujo de ojos, nariz y boca
      const piel = Math.pow(Math.max(0, Math.min(1, (n - 0.25) / 0.50)), 1.4);
      const rasgo = (l - m) * 2.2 + (m - M2[o]) * 1.3;
      const fCara = Math.max(0, 0.86 * piel + rasgo * (0.35 + 0.65 * piel));
      const fPano = 0.10 + 0.55 * Math.max(0, (n - 0.13) / 0.55) + 0.75 * Math.max(0, (n - m) * 4.4 + (m - G[o]) * 1.1);
      const fPelo = 0.13 + Math.max(0, (n - 0.12) * 0.9) + Math.max(-0.1, (n - m) * 6);
      const pe = pelo[o] * (1 - cara[o]);
      let f = fCara * cara[o] + (fPano * (1 - pe) + fPelo * pe) * (1 - cara[o]);
      // fondo: nubes del cuadro, apagadas, que se pierden en la bruma
      const rx = (x - 560) / 640, ry = (y - 560) / 760, r = Math.hypot(rx, ry);
      const vela = Math.max(0, 1 - Math.pow(r, 2.2));
      const nube = Math.max(0, (M1[o] - 0.20) / 0.55) * 0.50 * vela * vela;
      let v = f * k + nube * (1 - k);
      v *= 1 - Math.max(0, Math.min(1, (y - 980) / 420)) ** 1.3;   // el cuerpo se hunde en la bruma
      const lados = Math.min(1, Math.max(0, Math.min(x / 210, (w - x) / 190)));
      T[o] = Math.min(1, Math.max(0, v * (lados * lados * (3 - 2 * lados))));
    }
    const E = tensor(desenfocar(L0, w, h, 2), w, h, 5), E2 = tensor(desenfocar(L0, w, h, 3), w, h, 12);
    // dirección: la forma manda en la cara, el dibujo manda en el pelo, los galones y los pliegues
    const C2 = new Float32Array(N), S2 = new Float32Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x, u = (x - 520) / 215, v = (y - 520) / 290;
      const fc = 0.30 + 0.62 * u * (0.35 + v * 0.9) + 0.18 * v;           // paralelos de una cabeza vista apenas de abajo
      const fb = 1.25 - 0.55 * ((x - 600) / 600);                          // el paño cae
      const ff = 0;                                                        // el fondo se raya con regla
      let a = 0, s = 0; const mete = (ang, p) => { a += Math.cos(2 * ang) * p; s += Math.sin(2 * ang) * p; };
      const k = figura[o], cc = cara[o];
      mete(ff, (1 - k) * 3); mete(fc, k * cc); mete(fb, k * (1 - cc) * 0.55);
      const pe = k * (Math.min(1, E.f[o] * 9) * (1 - 0.72 * cc) * 1.5), pe2 = k * Math.min(1, E2.f[o] * 9) * (1 - 0.85 * cc) * 0.7;
      a += E.c2[o] * pe + E2.c2[o] * pe2; s += E.s2[o] * pe + E2.s2[o] * pe2;
      C2[o] = a; S2[o] = s;
    }
    const Ca = desenfocar(C2, w, h, 3), Sa = desenfocar(S2, w, h, 3);
    const angulo = (x, y) => 0.5 * Math.atan2(muestra(Sa, w, h, x, y), muestra(Ca, w, h, x, y));
    const tono = (x, y) => muestra(T, w, h, x, y);
    const F = (x, y) => muestra(figura, w, h, x, y), K = (x, y) => muestra(cara, w, h, x, y);
    const sep = (x, y) => 5.2 - 1.5 * K(x, y) + 0.8 * (1 - F(x, y));
    const base = trazar({ w, h, angulo, sep, vale: (x, y) => tono(x, y) > 0.022, min: 16 });
    // segunda pasada: talla cruzada y fina, solo en las luces
    const cruz = trazar({ w, h, angulo: (x, y) => angulo(x, y) + 0.95, sep: () => 5.6, vale: (x, y) => F(x, y) > 0.6 && tono(x, y) > 0.70, min: 12 });
    const k = 2, big = new OffscreenCanvas(Math.round(w * S * k), Math.round(h * S * k)), z = big.getContext('2d');
    z.strokeStyle = '#f0ebe3'; z.lineCap = 'round';
    entintar(z, base, { tono: (x, y) => Math.pow(tono(x, y), 0.9), ancho: (x, y) => sep(x, y) * 0.84, escala: S * k, corte: 0.02 });
    entintar(z, cruz, { tono: (x, y) => Math.max(0, tono(x, y) - 0.66) * 1.6, ancho: () => 2.6, escala: S * k, corte: 0.02 });
    const fin = document.createElement('canvas'); fin.width = Math.round(w * S); fin.height = Math.round(h * S);
    const y = fin.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(big, 0, 0, fin.width, fin.height);
    // pocos niveles de transparencia: el borde sigue suave y el archivo pesa la mitad
    const im = y.getImageData(0, 0, fin.width, fin.height), e = im.data, Z = niveles;
    for (let i = 0; i < e.length; i += 4) { const v = Math.round(e[i + 3] / 255 * Z) / Z; e[i] = 240; e[i + 1] = 235; e[i + 2] = 227; e[i + 3] = Math.round(v * 255); }
    y.putImageData(im, 0, 0);
    const web = fin.toDataURL('image/webp', q);
    const m = document.createElement('canvas'); m.width = fin.width; m.height = fin.height; const mg = m.getContext('2d'); mg.fillStyle = '#1b0303'; mg.fillRect(0, 0, m.width, m.height); mg.drawImage(fin, 0, 0);
    return { web, png: m.toDataURL('image/png'), n: [base.length, cruz.length, fin.width, fin.height] };
  }, { src: 'data:image/jpeg;base64,' + fs.readFileSync(SRC).toString('base64'), q: +(process.env.Q || 1), S: +(process.env.S || 1), niveles: +(process.env.NIVELES || 5) });
  const out = path.resolve(process.argv[2] || M + '/assets/img/pueyrredon-buril.webp');
  fs.writeFileSync(out, Buffer.from(r.web.split(',')[1], 'base64'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(r.n.join(' '), (fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
