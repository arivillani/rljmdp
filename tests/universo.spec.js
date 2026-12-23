// @ts-check
// Suite de aceptación de specs/landing.md, S14 (oda al universo). Corre en los proyectos `fuente` y `sitio-publicado`.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const PALETTE = ['240,235,227', '27,3,3', '138,11,18', '176,38,44'];
const VIEWPORTS = [
  ['1440×900', { width: 1440, height: 900 }],
  ['1920×950', { width: 1920, height: 950 }],
  ['1366×650', { width: 1366, height: 650 }],
  ['2560×1080', { width: 2560, height: 1080 }],
  ['390×844', { width: 390, height: 844 }],
  ['360×740', { width: 360, height: 740 }],
];
const MAX_PUBLISHED_BYTES = 80 * 1000;
const MIN_CONTRAST = 7;

test.describe('S14 — Oda al universo', () => {
  test('S14.a — motivos decorativos: ocultos a lectores, sin eventos y solo con colores de la paleta', async ({ page }) => {
    await page.goto('/');
    const motifs = await page.evaluate(() =>
      [...document.querySelectorAll('.cosmos')].map((el) => ({
        tag: el.tagName,
        parentIsSection: el.parentElement?.matches('section.bloque') && el.parentElement.firstElementChild === el,
        hidden: el.getAttribute('aria-hidden'),
        events: getComputedStyle(el).pointerEvents,
        text: (el.textContent || '').trim(),
        external: el.querySelectorAll('img, image, iframe, video, canvas').length,
        colors: [
          ...new Set(
            [el, ...el.querySelectorAll('*')].flatMap((n) => {
              const c = getComputedStyle(n);
              return [c.fill, c.stroke, c.backgroundColor, c.stopColor].filter((v) => /^rgb/.test(v) && !/, 0\)$/.test(v));
            }),
          ),
        ],
      })),
    );
    expect(motifs.length).toBeGreaterThan(0);
    for (const m of motifs) {
      expect(m).toMatchObject({ tag: 'DIV', parentIsSection: true, hidden: 'true', events: 'none', text: '', external: 0 });
      for (const color of m.colors) {
        const rgb = (color.match(/[\d.]+/g) || []).slice(0, 3).join(',');
        // rgb(0,0,0) es el valor inicial de fill y stop-color en contenedores y en trazos sin relleno: se controla abajo.
        if (rgb !== '0,0,0') expect(PALETTE, `color ${color} fuera de la paleta`).toContain(rgb);
      }
    }
    // Ninguna forma visible queda con el negro inicial de SVG.
    const black = await page.evaluate(() =>
      [...document.querySelectorAll('.cosmos svg :is(path, circle, line, polygon, polyline, ellipse, rect, use)')]
        .filter((n) => !n.closest('defs, mask, clipPath') && getComputedStyle(n).fill === 'rgb(0, 0, 0)')
        .map((n) => n.outerHTML.slice(0, 80)),
    );
    expect(black).toEqual([]);
  });

  test('S14.b — al menos cinco secciones con motivo propio, todos distintos', async ({ page }) => {
    await page.goto('/');
    const motifs = await page.locator('section.bloque > .cosmos').evaluateAll((els) => els.map((el) => el.innerHTML.trim()));
    expect(motifs.length).toBeGreaterThanOrEqual(5);
    expect(new Set(motifs).size).toBe(motifs.length);
  });

  for (const [label, size] of VIEWPORTS.filter(([l]) => ['1440×900', '390×844'].includes(/** @type {string} */ (l)))) {
    test(`S14.c — texto de las secciones ≥ ${MIN_CONTRAST}:1 contra el píxel más claro detrás a ${label}`, async ({ page }) => {
      test.setTimeout(60_000);
      await page.setViewportSize(/** @type {any} */ (size));
      await page.goto('/');
      const ids = await page.locator('section.bloque').evaluateAll((els) => els.map((el) => el.id));
      expect(ids.length).toBeGreaterThan(0);
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      const failures = [];
      for (const id of ids) {
        const section = page.locator(`#${id}`);
        // Cajas de cada renglón de texto, relativas a la sección, con su color.
        const lines = await section.evaluate((el) => {
          const o = el.getBoundingClientRect();
          const out = [];
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.textContent?.trim() || !node.parentElement || node.parentElement.closest('.cosmos')) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            const color = getComputedStyle(node.parentElement).color;
            for (const r of range.getClientRects()) {
              if (r.width > 1) out.push({ x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height, color, text: node.textContent.trim().slice(0, 40) });
            }
          }
          return out;
        });
        expect(lines.length, `#${id} sin texto`).toBeGreaterThan(0);
        // Mismo cuadro con el texto transparente: queda solo lo que hay detrás.
        const style = await page.addStyleTag({
          content:
            '.bloque__cabeza, .bloque__cuerpo, .bloque__cabeza *, .bloque__cuerpo * { color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; } .bloque__cuerpo ::marker { color: transparent !important; }',
        });
        const png = (await section.screenshot({ animations: 'disabled' })).toString('base64');
        await style.evaluate((/** @type {any} */ el) => el.remove());
        const bad = await page.evaluate(
          async ({ png, lines, min }) => {
            const img = new Image();
            img.src = `data:image/png;base64,${png}`;
            await img.decode();
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d', { willReadFrequently: true }));
            ctx.drawImage(img, 0, 0);
            const lin = (/** @type {number} */ v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            const lum = (/** @type {ArrayLike<number>} */ d, i = 0) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
            const out = [];
            for (const l of lines) {
              const x = Math.max(0, Math.floor(l.x));
              const y = Math.max(0, Math.floor(l.y));
              const w = Math.min(img.width - x, Math.ceil(l.w));
              const h = Math.min(img.height - y, Math.ceil(l.h));
              if (w < 1 || h < 1) continue;
              const { data } = ctx.getImageData(x, y, w, h);
              let max = 0;
              for (let i = 0; i < data.length; i += 4) max = Math.max(max, lum(data, i));
              const c = (l.color.match(/[\d.]+/g) || []).map(Number);
              const a = c[3] ?? 1;
              // Texto con alfa: se compone sobre ese mismo fondo (aproximado por luminancia).
              const text = lum(c) * a + max * (1 - a);
              const ratio = (Math.max(text, max) + 0.05) / (Math.min(text, max) + 0.05);
              if (ratio < min) out.push(`${ratio.toFixed(2)}:1 «${l.text}»`);
            }
            return out;
          },
          { png, lines, min: MIN_CONTRAST },
        );
        failures.push(...bad.map((b) => `#${id} ${b}`));
      }
      expect(failures).toEqual([]);
    });
  }

  test('S14.d — con reducedMotion reduce no corre ninguna animación en las secciones', async ({ page }) => {
    await page.goto('/');
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => /** @type {any} */ (a.effect)?.target?.closest('.bloque')).length,
    );
    expect(running).toBe(0);
  });

  test.describe('sin reducción de movimiento', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } });
    test('S14.d — solo se animan opacity, transform, rotate, translate y scale', async ({ page }) => {
      await page.goto('/');
      const props = await page.evaluate(() => [
        ...new Set(
          document
            .getAnimations()
            .filter((a) => /** @type {any} */ (a.effect)?.target?.closest('.bloque'))
            .flatMap((a) => /** @type {KeyframeEffect} */ (a.effect).getKeyframes().flatMap((k) => Object.keys(k))),
        ),
      ]);
      const meta = ['offset', 'computedOffset', 'easing', 'composite'];
      const allowed = ['opacity', 'transform', 'rotate', 'translate', 'scale'];
      expect(props.filter((p) => !meta.includes(p) && !allowed.includes(p))).toEqual([]);
    });
  });

  test('S14.e — HTML y CSS publicados suman ≤ 80 KB', async () => {
    const bytes = ['index.html', 'css/styles.css'].reduce((n, f) => n + fs.statSync(path.join(ROOT, '_site', f)).size, 0);
    expect(bytes).toBeLessThanOrEqual(MAX_PUBLISHED_BYTES);
  });

  for (const [label, size] of VIEWPORTS) {
    test(`S14.f — sin scroll horizontal a ${label}`, async ({ page }) => {
      await page.setViewportSize(/** @type {any} */ (size));
      await page.goto('/');
      expect(await page.locator('.cosmos').count()).toBeGreaterThan(0);
      const m = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(m[0]).toBeLessThanOrEqual(m[1]);
    });
  }
});
