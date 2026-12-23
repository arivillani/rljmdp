// Lámina para «yrurtia»: «Canto al trabajo», de Rogelio Yrurtia, a buril, desde una fotografía de los años 30 en dominio
// público (Museo Yrurtia, autor desconocido; Wikimedia Commons, «Foto antigua Monumento al Trabajo de Buenos Aires.jpg»).
// La escultura se separa de la plaza con contornos hechos a mano; el cielo y el piso son dibujo propio.
// node scripts/laminas/canto.cjs [salida.webp] [prueba.png]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const M = path.resolve(__dirname, '../..'), SRC = process.env.SRC || path.join(__dirname, 'fuentes/canto-al-trabajo.jpg');
// contornos, en píxeles de la foto (2183 × 1437)
const GRUPO = [[322,760],[345,751],[372,741],[390,728],[372,729],[350,728],[344,715],[352,702],[372,699],[384,690],[396,683],[414,682],[424,690],[434,692],[439,680],[440,650],[437,612],[426,586],[400,581],[362,579],[372,562],[410,550],[452,546],[466,537],[480,526],[505,521],[530,531],[552,544],[575,541],[579,526],[570,510],[563,490],[562,470],[570,457],[585,450],[602,451],[615,464],[618,482],[612,500],[606,515],[608,531],[640,540],[652,530],[690,515],[740,500],[780,489],[806,486],[808,493],[770,506],[740,516],[700,536],[664,551],[690,545],[720,544],[742,549],[752,547],[770,543],[790,549],[798,562],[799,588],[812,599],[830,589],[845,579],[860,573],[880,581],[900,581],[915,591],[925,604],[938,624],[946,643],[945,655],[956,674],[963,670],[966,655],[975,643],[990,639],[1005,645],[1013,657],[1017,667],[1027,657],[1040,654],[1056,659],[1068,671],[1074,682],[1085,681],[1100,679],[1120,684],[1145,697],[1165,711],[1180,729],[1195,754],[1201,775],[1196,792],[1192,820],[1184,846],[1174,880],[1168,893],[1181,900],[1193,920],[1198,950],[1212,984],[1214,993],[1100,988],[1000,981],[870,977],[700,973],[540,970],[399,970],[396,940],[386,905],[378,880],[384,850],[378,800],[376,789],[360,783],[335,785],[322,778],[344,769]];
const HUECO = [[462,547],[500,546],[540,563],[553,564],[550,600],[549,640],[544,662],[530,682],[519,668],[506,640],[497,604],[505,585],[468,580],[458,566]];
// lo que el buril tiene que separar: el hueco entre las piernas de los chicos, los muslos y la cabeza del segundo chico
const ENTRE = [[[387,838],[402,858],[393,885],[378,884]], [[420,829],[442,840],[437,876],[416,873]]];
const CORTES = [[[583,714],[587,745],[581,790]], [[430,723],[452,724],[471,717],[477,703]]];
const CABOS = [[[1047,811],[1036,826],[1024,842],[1008,860],[992,873],[978,882],[969,886]], [[1064,834],[1048,852],[1034,864],[1018,873],[1000,881],[984,885],[970,887]]];
const LAZO = [[1586,937],[1640,935],[1690,930],[1740,936],[1800,948],[1870,968],[1915,982],[1943,992]];   // la soga abraza la piedra
const FILO = [[1200,994],[1612,1019]];                                                                    // el zócalo sigue entre el grupo y la piedra
const SOGA = [[1183,848],[1240,866],[1300,887],[1360,903],[1420,921],[1490,935],[1560,937],[1620,936]];
const PIEDRA = [[1612,1019],[1610,985],[1598,960],[1586,930],[1581,900],[1583,866],[1588,850],[1590,830],[1583,800],[1586,780],[1588,748],[1600,725],[1615,708],[1640,699],[1670,691],[1700,687],[1722,689],[1760,704],[1800,721],[1840,744],[1870,769],[1895,789],[1905,815],[1909,836],[1905,860],[1925,880],[1940,900],[1953,935],[1956,946],[1951,966],[1946,992],[1941,1020],[1926,1030],[1800,1026],[1700,1022]];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', (m) => console.log(m.text())); p.on('pageerror', (e) => console.log(e));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'buril.js'), 'utf8') });
  const r = await p.evaluate(async ({ src, q, niveles, GRUPO, HUECO, ENTRE, CORTES, CABOS, LAZO, FILO, SOGA, PIEDRA }) => {
    const { desenfocar, muestra, tensor, trazar, entintar } = Buril;
    const w = 1600, h = 1000, N = w * h, E = 0.9, DX = 70 - 322 * E, DY = 806 - 970 * E;       // la foto, llevada al lienzo
    const img = new Image(); img.src = src; await img.decode();
    const c = new OffscreenCanvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.setTransform(E, 0, 0, E, DX, DY); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h).data, L0 = new Float32Array(N); for (let o = 0; o < N; o++) L0[o] = d[o * 4 + 1] / 255;
    const mascara = (dibujo, blur) => { const k = new OffscreenCanvas(w, h), z = k.getContext('2d'); if (blur) z.filter = `blur(${blur}px)`; z.setTransform(E, 0, 0, E, DX, DY); z.fillStyle = z.strokeStyle = '#fff'; z.lineCap = z.lineJoin = 'round'; dibujo(z); const e = z.getImageData(0, 0, w, h).data, o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = e[i * 4 + 3] / 255; return o; };
    const cerrado = (z, pts) => { pts.forEach(([x, y], i) => i ? z.lineTo(x, y) : z.moveTo(x, y)); z.closePath(); };
    const grupo = mascara((z) => { z.beginPath(); cerrado(z, GRUPO); cerrado(z, HUECO); z.fill('evenodd'); }, 0.6), piedra = mascara((z) => { z.beginPath(); cerrado(z, PIEDRA); z.fill(); }, 0.6);
    const soga = mascara((z) => { z.lineWidth = 9; z.beginPath(); SOGA.forEach(([x, y], i) => i ? z.lineTo(x, y) : z.moveTo(x, y)); z.stroke(); }, 0.6);
    const pudor = mascara((z) => { z.beginPath(); z.ellipse(588, 700, 34, 40, 0, 0, 7); z.fill(); }, 7);
    const cabeza = mascara((z) => { z.beginPath(); z.ellipse(590, 490, 34, 46, 0, 0, 7); z.fill(); }, 5);
    const abierto = (z, pts) => { z.beginPath(); pts.forEach(([x, y], i) => i ? z.lineTo(x, y) : z.moveTo(x, y)); z.stroke(); };
    const corte = mascara((z) => { z.lineWidth = 5.5; CORTES.forEach((t) => abierto(z, t)); z.beginPath(); ENTRE.forEach((e) => cerrado(z, e)); z.fill(); }, 1);
    const obra = new Float32Array(N); for (let o = 0; o < N; o++) obra[o] = Math.max(grupo[o], piedra[o], soga[o]);
    const cerca = desenfocar(obra, w, h, 4);
    /* piso: la foto lo da apenas inclinado; de ahí para abajo, luz rasante */
    const base = (x) => { const X = (x - DX) / E; return DY + E * (970 + Math.max(0, X - 540) * 0.0375); };
    const L1 = desenfocar(L0, w, h, 1), L6 = desenfocar(L0, w, h, 5), L4 = desenfocar(L0, w, h, 3), L18 = desenfocar(L0, w, h, 18), T = new Float32Array(N), Z = new Uint8Array(N);
    let sem = 1907; const G = 64, tabla = Float32Array.from({ length: G * G }, () => ((sem = (sem * 16807) % 2147483647) / 2147483647));
    const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j), t = (a, e) => tabla[((e % G + G) % G) * G + ((a % G + G) % G)]; return (t(i, j) * (1 - u) + t(i + 1, j) * u) * (1 - v) + (t(i, j + 1) * (1 - u) + t(i + 1, j + 1) * u) * v; };
    const fbm = (x, y) => 0.55 * ruido(x, y) + 0.3 * ruido(x * 2.1 + 9, y * 2.1) + 0.15 * ruido(x * 4.3, y * 4.3 + 5);
    const LX = 250;                                                              // la claridad: hacia allá tiran
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x, n = L1[o], m = L6[o], yb = base(x);
      if (obra[o] > 0.5) {
        const k = piedra[o] > 0.5 ? 1 : 0, luz = Math.pow(Math.min(1, Math.max(0, (n - 0.10) / 0.58)), 1.05), det = (n - m) * 1.5 + (m - L18[o]) * 0.35;
        let v = 0.09 + 0.70 * luz + det * (0.5 + 0.5 * luz); v = v * (1 - pudor[o]) + pudor[o] * (0.05 + 0.62 * Math.min(1, Math.max(0, (m - 0.12) / 0.6)));
        const cb = cabeza[o] * grupo[o]; if (cb > 0.02) v = v * (1 - cb) + cb * (0.07 + 0.80 * Math.pow(Math.min(1, Math.max(0, (L0[o] - 0.13) / 0.55)), 1.25) + 1.5 * (n - L4[o]));
        v *= 1 - 0.95 * corte[o];
        if (soga[o] > 0.5 && !k && grupo[o] < 0.5) v = 0.85;
        T[o] = v; Z[o] = k ? 2 : grupo[o] > 0.5 ? 1 : 3;
      } else if (y < yb) {
        const e = yb - y, a = x - LX, cielo = 0.74 * Math.exp(-Math.pow(Math.abs(a) / 560, 1.8)) * Math.exp(-e / 120) + 0.27 * Math.exp(-Math.pow(Math.abs(a) / (a > 0 ? 760 : 900), 2)) * Math.exp(-e / 330);
        T[o] = cielo * (0.70 + 0.55 * fbm(x * 0.004 + 3, y * 0.03)) * Math.max(0, 1 - 2.6 * cerca[o]); Z[o] = 4;   // aire oscuro alrededor de la obra: el contorno se lee
      } else {
        const e = y - yb, a = x - LX, haz = Math.exp(-Math.pow(Math.abs(a) / (560 + 1.6 * e), 2));
        T[o] = e < 3 ? 0 : (0.62 * haz + 0.03) * Math.exp(-e / 95) * (0.62 + 0.7 * fbm(x * 0.006, y * 0.07)); Z[o] = 5;
        const f = Math.min(1, Math.max(0, (980 - y) / 150)); T[o] *= f * f * (3 - 2 * f);   // el piso se pierde antes del borde
      }
    }
    /* sombra que la obra deja en el piso, hacia quien mira */
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (Z[o] !== 5) continue; const e = y - base(x), xs = Math.min(w - 1, Math.max(0, Math.round(x - (x - LX) * e * 0.0016))), ys = Math.round(base(xs) - 10 - e * 0.4); T[o] *= 1 - 0.82 * muestra(cerca, w, h, xs, ys) * Math.exp(-e / 130); }
    const A1 = tensor(desenfocar(L0, w, h, 2), w, h, 6), A2 = tensor(desenfocar(L0, w, h, 3), w, h, 14), C2 = new Float32Array(N), S2 = new Float32Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; let a = 0, s = 0; const mete = (an, k) => { a += Math.cos(2 * an) * k; s += Math.sin(2 * an) * k; };
      if (Z[o] >= 4) mete(0, 1); else if (Z[o] === 3) mete(0.24, 1); else { const q = 1 - cabeza[o]; mete(Z[o] === 2 ? 0.20 : 0.55, Z[o] === 2 ? 0.45 : 0.55 + 1.2 * cabeza[o]); const k1 = Math.min(1, A1.f[o] * 7) * 0.75 * q, k2 = Math.min(1, A2.f[o] * 9) * 0.8 * q; a += A1.c2[o] * k1 + A2.c2[o] * k2; s += A1.s2[o] * k1 + A2.s2[o] * k2; }
      C2[o] = a; S2[o] = s;
    }
    const Ca = desenfocar(C2, w, h, 4), Sa = desenfocar(S2, w, h, 4), Ts = desenfocar(T, w, h, 1), id = (x, y) => (y | 0) * w + (x | 0), tono = (x, y) => { const c = muestra(cabeza, w, h, x, y), a = muestra(Ts, w, h, x, y); return c > 0.05 ? a * (1 - c) + muestra(T, w, h, x, y) * c : a; };
    const trazos = [], sep = { 1: 2.35, 2: 2.8, 3: 2.4 }, sepa = (x, y, z) => z === 4 ? 3.5 + 1.1 * Math.min(1, (base(x) - y) / 520) : z === 5 ? 2.6 + 3.2 * Math.min(1, (y - base(x)) / 170) : sep[z] - (z === 1 ? 0.85 * muestra(cabeza, w, h, x, y) : 0);
    for (const z of [1, 2, 3, 4, 5]) trazos.push(...trazar({ w, h, angulo: (x, y) => z >= 4 ? 0 : 0.5 * Math.atan2(muestra(Sa, w, h, x, y), muestra(Ca, w, h, x, y)), sep: (x, y) => sepa(x, y, z), vale: (x, y) => Z[id(x, y)] === z && tono(x, y) > (z === 4 ? 0.02 + 0.07 * ruido(x * 0.006, (y / 3 | 0) * 7.3) : 0.02), min: z >= 4 ? 16 : 5, junta: 0.6 }).map((t) => Object.assign(t, { z })));
    const k = 3, big = new OffscreenCanvas(w * k, h * k), z = big.getContext('2d'); z.strokeStyle = '#f0ebe3'; z.lineCap = 'round';
    for (const zz of [1, 2, 3, 4, 5]) entintar(z, trazos.filter((t) => t.z === zz), { tono: (x, y) => Math.pow(Math.min(1, tono(x, y)), zz < 4 ? 0.95 : 0.85), ancho: (x, y) => sepa(x, y, zz) * (zz < 4 ? 0.98 : 0.93), escala: k, corte: 0.02, pulso: 0.05 });
    const CUERDA = [...SOGA.slice(0, -1), ...LAZO];
    /* sogas y filo, a trazo limpio sobre un halo oscuro */
    z.save(); z.setTransform(E * k, 0, 0, E * k, DX * k, DY * k); z.lineJoin = 'round';
    z.globalCompositeOperation = 'destination-out'; z.lineWidth = 11.5; for (const t of [CUERDA, ...CABOS]) abierto(z, t); z.globalCompositeOperation = 'source-over';
    for (const [t, ancho] of [[FILO, 1.7], [CUERDA, 3.9], ...CABOS.map((t) => [t, 4])]) { z.lineWidth = ancho; abierto(z, t); }
    z.globalCompositeOperation = 'destination-out'; z.lineCap = 'butt'; z.setLineDash([0.8, 3.1]); z.lineWidth = 6; for (const t of [CUERDA, ...CABOS]) abierto(z, t); z.setLineDash([]); z.globalCompositeOperation = 'source-over';   // la torsión
    z.restore();
    const fin = document.createElement('canvas'); fin.width = w; fin.height = h; const y = fin.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(big, 14 * k, 9 * k, (w - 28) * k, (h - 18) * k, 0, 0, w, h);
    const im = y.getImageData(0, 0, w, h), e = im.data; for (let i = 0; i < e.length; i += 4) { const v = Math.round(e[i + 3] / 255 * niveles) / niveles; e[i] = 240; e[i + 1] = 235; e[i + 2] = 227; e[i + 3] = Math.round(v * 255); } y.putImageData(im, 0, 0);
    const web = fin.toDataURL('image/webp', q), mm = document.createElement('canvas'); mm.width = w; mm.height = h; const mg = mm.getContext('2d'); mg.fillStyle = '#1b0303'; mg.fillRect(0, 0, w, h); mg.drawImage(fin, 0, 0);
    return { web, png: mm.toDataURL('image/png'), n: trazos.length };
  }, { src: 'data:image/jpeg;base64,' + fs.readFileSync(SRC).toString('base64'), q: +(process.env.Q || 1), niveles: +(process.env.NIVELES || 7), GRUPO, HUECO, ENTRE, CORTES, CABOS, LAZO, FILO, SOGA, PIEDRA });
  const out = path.resolve(process.argv[2] || M + '/assets/img/canto-buril.webp');
  fs.writeFileSync(out, Buffer.from(r.web.split(',')[1], 'base64'));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], Buffer.from(r.png.split(',')[1], 'base64'));
  console.log(r.n, (fs.statSync(out).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
