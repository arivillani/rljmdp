// S13 — Contenido de la logia. Los textos se comparan contra specs/contenido.md, la única fuente.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

const SECTIONS = [
  'presentacion', 'progreso', 'taller', 'principios', 'pueyrredon', 'historia',
  'yrurtia', 'acercarse', 'preguntas', 'contacto', 'fuentes',
];
const DESKTOPS = [{ width: 1440, height: 900 }, { width: 1920, height: 950 }];
const PHONES = [{ width: 390, height: 844 }, { width: 360, height: 740 }];
const MAX_CHARS_PER_LINE = 75;
const MIN_GUTTER = 24;
const BLANCO = 'rgb(240, 235, 227)';
const NEW_TAB = ' (se abre en una pestaña nueva)';

/** @typedef {{ tag: string, text: string, href: string | null }} Item */

const PREFIXES = [['### ', 'h3'], ['# ', 'h2'], ['~ ', 'p.leyenda'], ['? ', 'summary'], ['- ', 'li']];
// Espacios de HTML, no \s: el espacio duro de «Nº 251» no se colapsa. contenido.md lo escribe como espacio común.
const normalize = (/** @type {string} */ s) => s.replace(/[ \t\r\n\f\u00a0]+/g, ' ').trim();

/** @returns {Record<string, Item[]>} */
function parseContent() {
  const source = fs.readFileSync(path.join(__dirname, '..', 'specs', 'contenido.md'), 'utf8');
  /** @type {Record<string, Item[]>} */
  const sections = {};
  let current = null;
  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = /^## #(\S+)$/.exec(line);
    if (heading) current = sections[heading[1]] = [];
    if (heading || !current || !line) continue;
    const link = /^\[(.+)\]\((\S+)\)$/.exec(line);
    const prefix = PREFIXES.find(([p]) => line.startsWith(p));
    if (link) current.push({ tag: 'a', text: normalize(link[1]), href: link[2] });
    else if (prefix) current.push({ tag: prefix[1], text: normalize(line.slice(prefix[0].length)), href: null });
    else current.push({ tag: 'p', text: normalize(line), href: null });
  }
  return sections;
}

const CONTENT = parseContent();
const ITEMS = Object.values(CONTENT).flat();
const countTag = (/** @type {string} */ tag) => ITEMS.filter((item) => item.tag === tag).length;
// La primera leyenda de cada sección es la de la cabeza; las demás abren un hito del cuerpo (fuentes no tiene cabeza).
const BODY_LEGENDS = countTag('p.leyenda') - Object.keys(CONTENT).filter((id) => id !== 'fuentes').length;
// Cada h3 es un hito, salvo el de contacto.
const MILESTONES = countTag('h3') - (CONTENT.contacto || []).filter((item) => item.tag === 'h3').length;
const SUMMARIES = countTag('summary');

/** Enlaces que van en ul.lista-enlaces: las tandas de dos o más seguidos dentro de un desplegable. */
function listedLinks() {
  let total = 0;
  for (const items of Object.values(CONTENT)) {
    let folded = false;
    let run = 0;
    for (const { tag } of [...items, { tag: 'fin' }]) {
      if (tag === 'summary') folded = true;
      else if (tag === 'p.leyenda') folded = false;
      if (tag === 'a' && folded) run++;
      else {
        if (run > 1) total += run;
        run = 0;
      }
    }
  }
  return total;
}
const openAll = (/** @type {import('@playwright/test').Page} */ page) =>
  page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('S13 — Contenido de la logia', () => {
  test('S13.a — .hero y las secciones en orden (con travesías opcionales), con clase bloque y nombre accesible', async ({ page }) => {
    const children = await page
      .locator('main > *')
      .evaluateAll((els) => els.filter((el) => !el.matches('div.mar, div.travesia')).map((el) => el.id || el.className));
    expect(children).toEqual(['hero', ...SECTIONS]);
    for (const id of SECTIONS) {
      const section = page.locator(`main > section#${id}`);
      await expect(section).toHaveClass('bloque');
      await expect(section).toHaveAccessibleName(/\S/);
    }
  });

  test('S13.b — contenido.md tiene un apartado por sección', () => {
    expect(Object.keys(CONTENT)).toEqual(SECTIONS);
  });

  test('S13.h — ningún texto propio: todo renglón de contenido.md está en la página original', () => {
    // Se comparan solo letras y números: el original junta o separa sus rótulos con flechas, puntos y saltos.
    const bare = (/** @type {string} */ s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    const original = bare(fs.readFileSync(path.join(__dirname, '..', 'specs', 'origen', 'pagina-original.txt'), 'utf8'));
    expect(original.length).toBeGreaterThan(5000);
    expect(ITEMS.filter((item) => !original.includes(bare(item.text))).map((item) => item.text)).toEqual([]);
  });

  for (const id of SECTIONS) {
    test(`S13.b — #${id}: los textos de contenido.md, en orden, con su elemento, y ningún otro`, async ({ page }) => {
      await expect(page.locator(`section#${id}`)).toHaveCount(1);
      const found = await page.locator(`section#${id}`).evaluate((section) => {
        const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        /** @type {{ el: Element, text: string }[]} */
        const runs = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const parent = /** @type {Element} */ (node.parentElement);
          const el = parent.closest('a, li, summary, h2, h3, p') || parent;
          const last = runs[runs.length - 1];
          if (last && last.el === el) last.text += node.textContent;
          else if (/[^ \t\r\n\f]/.test(node.textContent || '')) runs.push({ el, text: node.textContent || '' });
        }
        return runs.map(({ el, text }) => {
          const tag = el.tagName.toLowerCase();
          return {
            tag: el.classList.contains('leyenda') ? `${tag}.leyenda` : tag,
            text: text.replace(/[ \t\r\n\f\u00a0]+/g, ' ').trim(),
            href: el.getAttribute('href'),
          };
        });
      });
      expect(found).toEqual(CONTENT[id]);
    });
  }

  test('S13.b — estructura: cabeza y cuerpo, hitos, pliegues, listas y enlaces', async ({ page }) => {
    for (const id of SECTIONS) {
      const section = page.locator(`section#${id}`);
      await expect(section).toHaveCount(1);
      const parts = await section.evaluate((el) => [...el.children].filter((c) => !c.matches('img.lamina, svg.trazado')).map((c) => c.className));
      expect(parts, id).toEqual(id === 'fuentes' ? ['bloque__cuerpo'] : ['bloque__cabeza', 'bloque__cuerpo']);
      if (id !== 'fuentes') {
        await expect(section.locator('.bloque__cabeza > p.leyenda + h2')).toHaveCount(1);
        await expect(section.locator('.bloque__cabeza > *')).toHaveCount(2);
      }
    }
    // Cada leyenda del cuerpo abre un hito con su h3; los h3 sueltos (salvo contacto) son hitos sin leyenda.
    await expect(page.locator('.bloque__cuerpo p.leyenda')).toHaveCount(BODY_LEGENDS);
    await expect(page.locator('.bloque__cuerpo article.hito > p.leyenda:first-child + h3')).toHaveCount(BODY_LEGENDS);
    await expect(page.locator('.bloque__cuerpo article.hito')).toHaveCount(MILESTONES);
    await expect(page.locator('.bloque__cuerpo article.hito > h3:first-child')).toHaveCount(MILESTONES - BODY_LEGENDS);
    await expect(page.locator('#contacto article')).toHaveCount(0);
    await expect(page.locator('details')).toHaveCount(SUMMARIES);
    await expect(page.locator('details.pliegue > summary:first-child')).toHaveCount(SUMMARIES);
    await expect(page.locator('main li:not(ul.lista > li, ul.lista-enlaces > li)')).toHaveCount(0);
    await expect(page.locator('main ul.lista-enlaces > li > a.enlace')).toHaveCount(listedLinks());
    await expect(page.locator('main a:not(.enlace)')).toHaveCount(0);
    await expect(page.locator('main a:not(ul.lista-enlaces > li > a, p.accion > a)')).toHaveCount(0);
    await expect(page.locator('#presentacion p.accion')).toHaveCount(1);
  });

  test('S13.c — externos en pestaña nueva con noopener y nombre; internos con destino', async ({ page }) => {
    const links = await page.locator('main a').evaluateAll((els) =>
      els.map((a) => {
        const href = a.getAttribute('href') || '';
        return {
          href,
          text: (a.textContent || '').replace(/[ \t\r\n\f]+/g, ' ').trim(),
          target: a.getAttribute('target'),
          rel: (a.getAttribute('rel') || '').split(' '),
          label: a.getAttribute('aria-label'),
          targetExists: href.startsWith('#') && !!document.getElementById(href.slice(1)),
        };
      }),
    );
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      if (link.href.startsWith('#')) {
        expect.soft(link.targetExists, `destino de ${link.href}`).toBe(true);
      } else {
        expect.soft(link.target, link.href).toBe('_blank');
        expect.soft(link.rel, link.href).toContain('noopener');
        expect.soft(link.label, link.href).toBe(link.text + NEW_TAB);
      }
    }
  });

  test('S13.d — un h1, un h2 por sección salvo fuentes, h3 dentro de secciones con h2', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    for (const id of SECTIONS) await expect(page.locator(`section#${id} h2`), id).toHaveCount(id === 'fuentes' ? 0 : 1);
    await expect(page.locator('h3')).toHaveCount(countTag('h3'));
    const orphans = await page.locator('h3').evaluateAll((els) => els.filter((h) => !h.closest('section.bloque')?.querySelector('h2')).length);
    expect(orphans).toBe(0);
  });

  test('S13.e — details cerrados, se abren con Enter, foco visible en --blanco y sin button', async ({ page }) => {
    await expect(page.locator('button, [role="button"]')).toHaveCount(0);
    const summaries = page.locator('summary');
    await expect(summaries).toHaveCount(SUMMARIES);
    await expect(page.locator('details[open]')).toHaveCount(0);
    for (const summary of await summaries.all()) {
      await summary.focus();
      // Una tecla deja la modalidad de teclado, así :focus-visible aplica.
      await page.keyboard.press('Shift');
      const outline = await summary.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth), color: cs.outlineColor };
      });
      expect(outline.style).toBe('solid');
      expect(outline.width).toBeGreaterThanOrEqual(1);
      expect(outline.color).toBe(BLANCO);
      await page.keyboard.press('Enter');
      expect(await summary.evaluate((el) => /** @type {HTMLDetailsElement} */ (el.parentElement).open)).toBe(true);
    }
  });

  for (const viewport of DESKTOPS) {
    test(`S13.f — renglones de hasta ${MAX_CHARS_PER_LINE} caracteres a ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openAll(page);
      const lines = await page.locator('section.bloque p').evaluateAll((paragraphs) =>
        paragraphs.flatMap((p) => {
          const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          const range = document.createRange();
          /** @type {{ top: number, text: string }[]} */
          const rows = [];
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const text = node.textContent || '';
            for (let i = 0; i < text.length; i++) {
              range.setStart(node, i);
              range.setEnd(node, i + 1);
              const rect = range.getClientRects()[0];
              if (!rect) continue;
              let row = rows.find((r) => Math.abs(r.top - rect.top) < 4);
              if (!row) rows.push((row = { top: rect.top, text: '' }));
              row.text += text[i];
            }
          }
          return rows.map((r) => r.text.trim());
        }),
      );
      expect(lines.length).toBeGreaterThan(20);
      expect(lines.filter((l) => l.length > MAX_CHARS_PER_LINE)).toEqual([]);
    });
  }

  for (const viewport of PHONES) {
    test(`S13.f — sin scroll horizontal y texto a ≥ ${MIN_GUTTER} px de los bordes a ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await openAll(page);
      await expect(page.locator('section.bloque')).toHaveCount(SECTIONS.length);
      const m = await page.evaluate(() => {
        const range = document.createRange();
        let left = Infinity;
        let right = -Infinity;
        for (const section of document.querySelectorAll('section.bloque')) {
          const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (!(node.textContent || '').trim()) continue;
            range.selectNodeContents(node);
            for (const r of range.getClientRects()) {
              left = Math.min(left, r.left);
              right = Math.max(right, r.right);
            }
          }
        }
        const root = document.documentElement;
        return { left, right, scrollWidth: root.scrollWidth, clientWidth: root.clientWidth };
      });
      expect(m.scrollWidth).toBeLessThanOrEqual(m.clientWidth);
      expect(m.left).toBeGreaterThanOrEqual(MIN_GUTTER);
      expect(m.right).toBeLessThanOrEqual(m.clientWidth - MIN_GUTTER);
    });
  }

  test('S13.i — las tres láminas, y Yrurtia sin lacre pleno ni trazado', async ({ page }) => {
    await expect(page.locator('main img.lamina')).toHaveCount(3);
    await expect(page.locator('#yrurtia svg')).toHaveCount(0);
    await expect(page.locator('#yrurtia')).not.toHaveCSS('background-color', 'rgb(138, 11, 18)');
    for (const [id, file] of [['progreso', 'templo-buril.webp'], ['pueyrredon', 'pueyrredon-buril.webp'], ['yrurtia', 'piedra-buril.webp']]) {
      const plate = page.locator(`#${id} > img.lamina`);
      await expect(plate).toHaveAttribute('src', `assets/img/${file}`);
      await plate.scrollIntoViewIfNeeded();
      await expect.poll(() => plate.evaluate((/** @type {HTMLImageElement} */ img) => img.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test('S13.g — los dos canales de contacto, como texto: sin enlaces ni controles que parezcan activos', async ({ page }) => {
    await expect(page.locator('section#contacto')).toHaveCount(1);
    await expect(page.locator('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"], a[href*="whatsapp" i]')).toHaveCount(0);
    await expect(page.locator('button, input, select, textarea, form, [role="button"], [onclick]')).toHaveCount(0);
    await expect(page.locator('section#contacto a')).toHaveCount(0);
    const channels = page.locator('section#contacto ul.lista > li');
    await expect(channels).toHaveText(['Contactar por WhatsApp', 'Contactar por email']);
    for (const channel of await channels.all()) {
      await expect(channel).toBeVisible();
      await expect(channel).toHaveCSS('text-decoration-line', 'none');
      await expect(channel).not.toHaveCSS('cursor', 'pointer');
    }
    await expect(page.locator('section#contacto ul.lista + p')).toContainText('Datos de contacto disponibles próximamente.');
  });
});
