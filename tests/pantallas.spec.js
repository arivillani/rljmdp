// @ts-check
// S15: la página se adapta a cualquier pantalla. Criterios en specs/landing.md.
const { test, expect } = require('@playwright/test');

const PANTALLAS = [
  [280, 653], [320, 568], [360, 640], [390, 664], [390, 844], [412, 915],
  [568, 320], [667, 331], [844, 390], [932, 380],
  [768, 1024], [1024, 768], [1024, 1366], [980, 2000],
  [1024, 600], [1366, 650], [1920, 1080], [2560, 1300],
];
const DE_COSTADO = [[667, 331], [844, 390], [932, 380]];

/** Motivo de cada lámina que nunca se corta, en píxeles de la imagen (S15). */
const MOTIVOS = {
  progreso: { x: [640, 1320], y: [20, 1000] },
  pueyrredon: { x: [310, 755], y: [150, 700] },
  yrurtia: { x: [50, 880], y: [300, 840] },
};

/** Cajas de la tinta de cada texto visible, en coordenadas de página. @param {import('@playwright/test').Page} page */
const textos = (page) => page.evaluate(() => {
  const lista = [];
  for (const el of document.querySelectorAll('main :is(p, h1, h2, h3, li, summary), footer :is(p, li)')) {
    if (!el.checkVisibility() || (el.closest('details:not([open])') && !el.closest('summary'))) continue;
    if (el.querySelector('p, ul')) continue;
    const rango = document.createRange();
    rango.selectNodeContents(el);
    const cajas = [...rango.getClientRects()].filter((c) => c.width > 0);
    if (!cajas.length) continue;
    lista.push({
      texto: (el.textContent || '').trim().slice(0, 30),
      hero: !!el.closest('.hero'),
      izq: Math.min(...cajas.map((c) => c.left)),
      der: Math.max(...cajas.map((c) => c.right)),
      arriba: Math.min(...cajas.map((c) => c.top)) + scrollY,
      abajo: Math.max(...cajas.map((c) => c.bottom)) + scrollY,
    });
  }
  return lista;
});

/** Dónde queda el motivo de una lámina en la pantalla y en su caja, según object-fit: cover y object-position. */
const motivo = (page, id) => page.evaluate(([id, m]) => {
  const img = /** @type {HTMLImageElement} */ (document.querySelector(`#${id} .lamina`));
  const caja = img.getBoundingClientRect();
  const W = Number(img.getAttribute('width')), H = Number(img.getAttribute('height'));
  const escala = Math.max(caja.width / W, caja.height / H);
  const [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
  const x0 = (caja.width - W * escala) * px, y0 = (caja.height - H * escala) * py;
  return {
    ajuste: getComputedStyle(img).objectFit,
    caja: { ancho: caja.width, alto: caja.height },
    enCaja: { izq: x0 + m.x[0] * escala, der: x0 + m.x[1] * escala, arriba: y0 + m.y[0] * escala, abajo: y0 + m.y[1] * escala },
    enPantalla: { izq: caja.left + x0 + m.x[0] * escala, der: caja.left + x0 + m.x[1] * escala },
    pantalla: { ancho: document.documentElement.clientWidth, alto: innerHeight },
  };
}, /** @type {const} */ ([id, MOTIVOS[id]]));

test.describe('S15 — Cualquier pantalla', () => {
  for (const [width, height] of PANTALLAS) {
    test(`S15.a — sin desbordes ni textos pisados a ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      const { ancho, contenido } = await page.evaluate(() => ({ ancho: document.documentElement.clientWidth, contenido: document.documentElement.scrollWidth }));
      expect(contenido, 'scroll horizontal').toBeLessThanOrEqual(ancho);
      const lista = await textos(page);
      expect(lista.length).toBeGreaterThan(50);
      const fuera = lista.filter((t) => t.izq < 16 - 0.5 || t.der > ancho - 16 + 0.5).map((t) => `${t.texto}: ${t.izq.toFixed(0)}–${t.der.toFixed(0)}`);
      expect(fuera, `textos a menos de 16 px de los bordes de ${ancho} px`).toEqual([]);
      const pisados = [];
      const cuerpo = lista.filter((t) => !t.hero);
      cuerpo.forEach((a, i) => cuerpo.slice(i + 1).forEach((b) => {
        if (Math.min(a.der, b.der) - Math.max(a.izq, b.izq) > 2 && Math.min(a.abajo, b.abajo) - Math.max(a.arriba, b.arriba) > 6) pisados.push(`${a.texto} × ${b.texto}`);
      }));
      expect(pisados, 'textos que se pisan').toEqual([]);
    });

    test(`S15.b — las tres láminas muestran su motivo entero a ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const id of Object.keys(MOTIVOS)) {
        const m = await motivo(page, id);
        const donde = `${id}: caja ${m.caja.ancho.toFixed(0)}×${m.caja.alto.toFixed(0)}, motivo ${JSON.stringify(m.enPantalla)}`;
        expect.soft(['cover', 'fill'], id).toContain(m.ajuste);
        expect.soft(m.enPantalla.izq, `${donde}, cortado a la izquierda de la pantalla`).toBeGreaterThanOrEqual(0);
        expect.soft(m.enPantalla.der, `${donde}, cortado a la derecha de la pantalla`).toBeLessThanOrEqual(m.pantalla.ancho);
        expect.soft(m.enCaja.izq, `${donde}, cortado a la izquierda de su caja`).toBeGreaterThanOrEqual(-0.5);
        expect.soft(m.enCaja.der, `${donde}, cortado a la derecha de su caja`).toBeLessThanOrEqual(m.caja.ancho + 0.5);
        expect.soft(m.enCaja.arriba, `${donde}, cortado arriba`).toBeGreaterThanOrEqual(-0.5);
        expect.soft(m.enCaja.abajo, `${donde}, cortado abajo`).toBeLessThanOrEqual(m.caja.alto + 0.5);
        expect.soft(m.enCaja.abajo - m.enCaja.arriba, `${donde}, más alto que la pantalla`).toBeLessThanOrEqual(m.pantalla.alto);
      }
    });
  }

  for (const [width, height] of DE_COSTADO) {
    test(`S15.c — de costado, título a la izquierda y texto a la derecha a ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      for (const id of ['presentacion', 'taller', 'historia', 'yrurtia', 'acercarse', 'preguntas']) {
        const m = await page.evaluate((id) => {
          const cabeza = /** @type {Element} */ (document.querySelector(`#${id} .bloque__cabeza`)).getBoundingClientRect();
          const cuerpo = /** @type {Element} */ (document.querySelector(`#${id} .bloque__cuerpo`)).getBoundingClientRect();
          return { cabezaDer: cabeza.right, cabezaArriba: cabeza.top, cuerpoIzq: cuerpo.left, cuerpoArriba: cuerpo.top, cuerpoAncho: cuerpo.width };
        }, id);
        expect.soft(m.cuerpoIzq, `${id}: el texto empieza a la derecha del título`).toBeGreaterThanOrEqual(m.cabezaDer - 1);
        expect.soft(Math.abs(m.cuerpoArriba - m.cabezaArriba), `${id}: título y texto a la misma altura`).toBeLessThanOrEqual(height / 2);
        expect.soft(m.cuerpoAncho, `${id}: ancho de la columna de texto`).toBeGreaterThanOrEqual(width * 0.45);
      }
      const templo = await motivo(page, 'progreso');
      const lema = await page.evaluate(() => {
        const lamina = /** @type {Element} */ (document.querySelector('#progreso .lamina')).getBoundingClientRect();
        const cajas = [...document.querySelectorAll('#progreso :is(p, h2)')].flatMap((el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()]; });
        return { der: Math.max(...cajas.map((c) => c.right)), arriba: Math.min(...cajas.map((c) => c.top)) - lamina.top, abajo: Math.max(...cajas.map((c) => c.bottom)) - lamina.top, alto: lamina.height };
      });
      expect.soft(lema.der, 'el lema no pisa el templo').toBeLessThanOrEqual(templo.enPantalla.izq);
      expect.soft(lema.arriba, 'el lema empieza dentro de la lámina').toBeGreaterThanOrEqual(0);
      expect.soft(lema.abajo, 'el lema termina dentro de la lámina').toBeLessThanOrEqual(lema.alto);
      for (const sel of ['h2', '.bloque__cuerpo > p']) {
        const centro = await page.locator(`#contacto ${sel}`).first().evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); const c = r.getBoundingClientRect(); return (c.left + c.right) / 2; });
        expect.soft(Math.abs(centro - width / 2), `contacto ${sel}: centro en ${centro}`).toBeLessThanOrEqual(1);
      }
    });
  }

  for (const [width, height] of [[390, 844], [844, 390]]) {
    test(`S15.e — se adapta también en un navegador de 2021, a ${width}×${height}`, async ({ page }) => {
      await page.route('**/css/styles.css', async (route) => {
        const respuesta = await route.fetch();
        const css = (await respuesta.text())
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/@media[^{]*[<>]=?[^{]*\{/g, '@media not all {')
          .replace(/@supports[^{]*svh[^{]*\{/g, '@supports (height: 1inexistente) {')
          .replace(/(?<=[;{]\s*)[\w-]+\s*:[^;{}]*\d(?:svh|lvh)\b[^;{}]*;?/g, '')
          .replace(/(?<=[;{]\s*)overflow\s*:\s*clip\s*;?/g, '');
        await route.fulfill({ response: respuesta, body: css });
      });
      await page.setViewportSize({ width, height });
      await page.goto('/');
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'scroll horizontal').toBeLessThanOrEqual(width);
      const fuera = (await textos(page)).filter((t) => t.izq < 16 - 0.5 || t.der > width - 16 + 0.5).map((t) => t.texto);
      expect(fuera, 'textos a menos de 16 px de los bordes').toEqual([]);
      for (const id of Object.keys(MOTIVOS)) {
        const m = await motivo(page, id);
        const entero = m.enPantalla.izq >= 0 && m.enPantalla.der <= width && m.enCaja.arriba >= -0.5 && m.enCaja.abajo <= m.caja.alto + 0.5 && m.enCaja.abajo - m.enCaja.arriba <= height;
        expect.soft(entero, `${id}: motivo entero (${JSON.stringify(m)})`).toBe(true);
      }
    });
  }

  test('S15.d — con muesca, de costado: hero y mar a sangre, texto a salvo', async ({ page }) => {
    const [width, height, muesca] = [844, 390, 59];
    await page.setViewportSize({ width, height });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: muesca, right: muesca, bottom: 21 } });
    await page.goto('/');
    for (const sel of ['.hero', '.mar']) {
      const caja = await page.locator(sel).evaluate((el) => { const c = el.getBoundingClientRect(); return [c.left, c.right]; });
      expect(caja, `${sel} de borde a borde`).toEqual([0, width]);
    }
    const tapados = (await textos(page)).filter((t) => t.izq < muesca || t.der > width - muesca).map((t) => `${t.texto}: ${t.izq.toFixed(0)}–${t.der.toFixed(0)}`);
    expect(tapados, 'textos debajo de la muesca').toEqual([]);
  });
});
