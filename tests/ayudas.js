// @ts-check
// Ayudas compartidas por las suites de S14.
const MIN_CONTRAST = 7;

/** Deja `y` en el tope del viewport, sin desplazamiento suave, y espera a que se dibuje. */
async function scrollTo(page, y, wait = 120) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  await page.waitForTimeout(wait);
}

/** Renglones de texto visibles en el viewport, con su color. */
const visibleLines = (page) =>
  page.evaluate(() => {
    const out = [];
    for (const section of document.querySelectorAll('section.bloque')) {
      const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!node.textContent?.trim() || !parent || !parent.checkVisibility()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (r.width > 1 && r.top >= 0 && r.bottom <= innerHeight) {
            out.push({ x: r.x, y: r.y, w: r.width, h: r.height, color: getComputedStyle(parent).color, text: `#${section.id} ${node.textContent.trim().slice(0, 36)}` });
          }
        }
      }
    }
    return out;
  });

/** Peor contraste de cada renglón contra el píxel más claro que tiene detrás. Devuelve los que no llegan a `min`. */
async function lowContrast(page, min) {
  const lines = await visibleLines(page);
  if (!lines.length) return { count: 0, bad: [] };
  const style = await page.addStyleTag({
    content: '.bloque * { color: transparent !important; text-decoration-color: transparent !important; text-shadow: none !important; }',
  });
  const png = (await page.screenshot()).toString('base64');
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
        const { data } = ctx.getImageData(x, y, Math.max(1, Math.min(img.width - x, Math.ceil(l.w))), Math.max(1, Math.min(img.height - y, Math.ceil(l.h))));
        let max = 0;
        for (let i = 0; i < data.length; i += 4) max = Math.max(max, lum(data, i));
        const c = (l.color.match(/[\d.]+/g) || []).map(Number);
        const a = c[3] ?? 1;
        const text = lum(c) * a + max * (1 - a);
        const ratio = (Math.max(text, max) + 0.05) / (Math.min(text, max) + 0.05);
        if (ratio < min) out.push(`${ratio.toFixed(2)}:1 ${l.text}`);
      }
      return out;
    },
    { png, lines, min },
  );
  return { count: lines.length, bad };
}

module.exports = { MIN_CONTRAST, scrollTo, lowContrast };
