// mar.js con una puerta para los scripts: abre un lienzo suelto y dibuja cuadros a pedido. La página no la tiene.
const fs = require('fs'), path = require('path');
const MAR = process.env.MAR || path.resolve(__dirname, '../../js/mar.js');
module.exports = fs.readFileSync(MAR, 'utf8').replace('/*banco*/', `
  window.__mar = {
    abrir: (o) => { abrir(o); preparar([RUIDO, FONDO, AGUA].map(compilar)); return { lienzo }; },
    cuadro: (w, h, ...a) => { if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } cuadro(...a); },
    paso: (dt, m) => { Object.assign(meta, m); paso(dt); }, desde: (t) => { seg = t; ojo = crudo = 0; luz = 1; tormenta = -1; medida = aviso = null; },
    get estado() { return { aviso, crudo, ojo, seg, exposicion: luz, tormenta, escala }; }, get gl() { return gl; },
  };
  return;`);
