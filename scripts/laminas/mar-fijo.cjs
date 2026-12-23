// Imagen fija del mar (reduced motion, sin JS o sin WebGL), con el mismo sombreador y el triple de muestras.
// node scripts/laminas/mar-fijo.cjs  -> assets/img/mar.webp y mar-vertical.webp
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), M = path.resolve(__dirname, '../..');
const VISTAS = [['mar.webp', 1920, 1200, +(process.env.T1 || 60), 0.85, 0.3], ['mar-vertical.webp', 900, 1950, +(process.env.T2 || 0), 0.85, 0.25]];
(async () => { const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  for (const [n, w, h, t, s, a] of VISTAS) { const p = await b.newPage(); p.on('pageerror', (e) => console.log(e)); await p.setContent('<body><i id="presentacion"></i><i id="contacto"></i><div class="mar"></div></body>'); await p.addScriptTag({ content: require('./banco.cjs') });
    const r = await p.evaluate(([w, h, t, s, a, q]) => { const o = __mar.abrir({ preserveDrawingBuffer: true }); __mar.cuadro(w * 2, h * 2, t, s, a, 0, 1);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(o.lienzo, 0, 0, w, h);
      return c.toDataURL('image/webp', q); }, [w, h, t, s, a, +(process.env.Q || 0.9)]);
    fs.writeFileSync(path.join(M, 'assets/img', n), Buffer.from(r.split(',')[1], 'base64'));
    const m = await p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; const l = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); let x = 0; for (let k = 0; k < d.length; k += 4) x = Math.max(x, 0.2126 * l(d[k]) + 0.7152 * l(d[k + 1]) + 0.0722 * l(d[k + 2])); return x; }, r);
    console.log(n, (fs.statSync(path.join(M, 'assets/img', n)).size / 1024).toFixed(0) + ' KB', 'luminancia máxima', m.toFixed(4)); await p.close(); }
  await b.close(); })();
