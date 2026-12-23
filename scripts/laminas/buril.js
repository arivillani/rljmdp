// Buril: dibuja una imagen de tono con trazos que siguen la forma y engordan con la luz (se imprime en hueso sobre oscuro).
// Corre en una página de Chromium. Los trazos son líneas de corriente de un campo de direcciones, repartidas a distancia pareja.
window.Buril = (() => {
  const desenfocar = (src, w, h, r) => {
    // tres pasadas de caja ≈ gaussiana
    let a = Float32Array.from(src), b = new Float32Array(w * h);
    const caja = (s, d, n, m, pn, pm) => {
      for (let j = 0; j < m; j++) {
        let acc = 0; const o = j * pm, k = 2 * r + 1;
        for (let i = -r; i <= r; i++) acc += s[o + Math.min(n - 1, Math.max(0, i)) * pn];
        for (let i = 0; i < n; i++) {
          d[o + i * pn] = acc / k;
          acc += s[o + Math.min(n - 1, i + r + 1) * pn] - s[o + Math.max(0, i - r) * pn];
        }
      }
    };
    for (let p = 0; p < 3; p++) { caja(a, b, w, h, 1, w); caja(b, a, h, w, w, 1); }
    return a;
  };
  const muestra = (f, w, h, x, y) => {
    x = Math.min(w - 1.001, Math.max(0, x)); y = Math.min(h - 1.001, Math.max(0, y));
    const i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * w + i;
    return (f[o] * (1 - u) + f[o + 1] * u) * (1 - v) + (f[o + w] * (1 - u) + f[o + w + 1] * u) * v;
  };
  /* Bordes de la imagen: ángulo doble (c2, s2) y fuerza. */
  const tensor = (L, w, h, r) => {
    const xx = new Float32Array(w * h), yy = new Float32Array(w * h), xy = new Float32Array(w * h);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const o = y * w + x;
      const gx = L[o + 1] - L[o - 1] + 0.5 * (L[o + 1 - w] - L[o - 1 - w] + L[o + 1 + w] - L[o - 1 + w]);
      const gy = L[o + w] - L[o - w] + 0.5 * (L[o + w - 1] - L[o - w - 1] + L[o + w + 1] - L[o - w + 1]);
      xx[o] = gx * gx; yy[o] = gy * gy; xy[o] = gx * gy;
    }
    const A = desenfocar(xx, w, h, r), B = desenfocar(yy, w, h, r), C = desenfocar(xy, w, h, r);
    const c2 = new Float32Array(w * h), s2 = new Float32Array(w * h), f = new Float32Array(w * h);
    for (let o = 0; o < w * h; o++) {
      const d = Math.hypot(A[o] - B[o], 2 * C[o]) + 1e-9;
      c2[o] = -(A[o] - B[o]) / d; s2[o] = -2 * C[o] / d; // tangente = gradiente girado 90°
      f[o] = Math.sqrt(d) * (d / (A[o] + B[o] + 1e-9));
    }
    return { c2, s2, f };
  };
  /* Trazos repartidos: cada uno nace a una separación de otro ya puesto y se corta cuando se acerca demasiado. */
  const trazar = ({ w, h, angulo, vale, sep, min = 14, semillas = [], paso = 1.6, junta = 0.52, giro = 0.5 }) => {
    const celda = 2, gw = Math.ceil(w / celda), gh = Math.ceil(h / celda);
    const grilla = new Map(), trazos = [];
    const lejos = (x, y, d, propio) => {
      const R = Math.ceil(d / celda), ci = (x / celda) | 0, cj = (y / celda) | 0;
      for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
        const l = grilla.get(j * gw + i);
        if (l) for (const p of l) if (p[2] !== propio && (p[0] - x) ** 2 + (p[1] - y) ** 2 < d * d) return false;
      }
      return true;
    };
    const dentro = (x, y) => x > 1 && y > 1 && x < w - 2 && y < h - 2 && vale(x, y);
    const seguir = (x, y, s, id, s0) => {
      const pts = []; let a0 = angulo(x, y) + (s < 0 ? Math.PI : 0);
      for (let n = 0; n < 1400; n++) {
        const a = angulo(x, y); let b = a + (Math.cos(a - a0) < 0 ? Math.PI : 0);
        const mx = x + Math.cos(b) * paso / 2, my = y + Math.sin(b) * paso / 2;
        const c = angulo(mx, my); let e = c + (Math.cos(c - b) < 0 ? Math.PI : 0);
        if (Math.cos(e - a0) < Math.cos(giro)) break;
        x += Math.cos(e) * paso; y += Math.sin(e) * paso; a0 = e;
        if (!dentro(x, y) || !lejos(x, y, sep(x, y) * junta, id)) break;
        pts.push([x, y]);
      }
      return pts;
    };
    const cola = [...semillas];
    let id = 0, cur = 0;
    const probar = (x, y) => {
      if (!dentro(x, y) || !lejos(x, y, sep(x, y) * 0.98, -1)) return;
      const t = [...seguir(x, y, -1, id).reverse(), [x, y], ...seguir(x, y, 1, id)];
      if (t.length * paso < min) return;
      for (const [px, py] of t) { const k = ((py / celda) | 0) * gw + ((px / celda) | 0); (grilla.get(k) || grilla.set(k, []).get(k)).push([px, py, id]); }
      trazos.push(t); id++;
    };
    for (const [x, y] of cola) probar(x, y);
    const barrer = () => {
      while (cur < trazos.length) {
        const t = trazos[cur++];
        for (let i = 2; i < t.length; i += 4) {
          const [x, y] = t[i], [x0, y0] = t[Math.max(0, i - 1)], d = sep(x, y);
          const n = Math.hypot(x - x0, y - y0) || 1, nx = -(y - y0) / n * d, ny = (x - x0) / n * d;
          probar(x + nx, y + ny); probar(x - nx, y - ny);
        }
      }
    };
    barrer();
    for (let y = 4; y < h; y += 9) for (let x = 4 + (y % 7); x < w; x += 9) { probar(x, y); barrer(); }
    return trazos;
  };
  /* Pasa los trazos a tinta. tono(x, y) de 0 a 1 decide el ancho; donde casi no hay tono, el buril se levanta. */
  const entintar = (g, trazos, { tono, ancho, corte = 0.05, escala = 1, pulso = 0.07 }) => {
    let s = 7; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (const t of trazos) {
      const f = az() * 6.28, n = t.length;
      let prev = null;
      for (let i = 0; i < n; i++) {
        const [x, y] = t[i], punta = Math.min(1, (Math.min(i, n - 1 - i) + 0.6) / 7);
        let v = tono(x, y); v = v < corte ? 0 : v;
        const a = v * ancho(x, y) * (0.35 + 0.65 * punta) * (1 + pulso * Math.sin(i * 0.11 + f) + pulso * 0.6 * Math.sin(i * 0.037 + 2 * f));
        if (prev && a > 0.12) { g.lineWidth = a * escala; g.beginPath(); g.moveTo(prev[0] * escala, prev[1] * escala); g.lineTo(x * escala, y * escala); g.stroke(); }
        prev = [x, y];
      }
    }
  };
  return { desenfocar, muestra, tensor, trazar, entintar };
})();
