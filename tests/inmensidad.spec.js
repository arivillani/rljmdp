// @ts-check
// Suite de aceptación de specs/landing.md, S14 (la inmensidad), sin movimiento; el mar vivo está en mar.spec.js. Corre en los proyectos `fuente` y `sitio-publicado`.
const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');
const { MIN_CONTRAST, scrollTo, lowContrast } = require('./ayudas');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, '_site');
const VIEWPORTS = [
  ['1440×900', { width: 1440, height: 900 }],
  ['1920×950', { width: 1920, height: 950 }],
  ['1366×650', { width: 1366, height: 650 }],
  ['2560×1080', { width: 2560, height: 1080 }],
  ['390×844', { width: 390, height: 844 }],
  ['360×740', { width: 360, height: 740 }],
];
const MAIN_VIEWPORTS = VIEWPORTS.filter(([label]) => label === '1440×900' || label === '390×844');
/** Imágenes que ya estaban antes de S14: no cuentan en su presupuesto. */
const PREVIOUS_IMAGES = ['pueyrredon-panorama.jpg', 'gran-logia-argentina.png', 'pueyrredon.jpg'];

test.describe('S14 — La inmensidad', () => {
  test('S14.a — div.mar fijo, decorativo y nunca encima del hero, la intro ni el pie', async ({ page }) => {
    await page.goto('/');
    const sea = page.locator('.mar');
    await expect(sea).toHaveCount(1);
    await expect(sea).toHaveAttribute('aria-hidden', 'true');
    expect(await sea.evaluate((el) => [getComputedStyle(el).position, getComputedStyle(el).pointerEvents])).toEqual(['fixed', 'none']);
    // En el hero y en el pie, lo que se pinta es idéntico con el mar y sin él.
    const bottom = await page.evaluate(() => document.documentElement.scrollHeight);
    const footer = await page.evaluate(() => document.querySelector('footer').getBoundingClientRect().height);
    for (const [name, y, clip] of /** @type {[string, number, any][]} */ ([
      ['hero', 0, undefined],
      ['pie', bottom, { x: 0, y: Math.max(0, 720 - footer), width: 1280, height: Math.min(720, footer) }],
    ])) {
      await page.setViewportSize({ width: 1280, height: 720 });
      await scrollTo(page, y, 400);
      const withSea = await page.screenshot({ clip });
      await sea.evaluate((/** @type {HTMLElement} */ el) => (el.style.visibility = 'hidden'));
      const without = await page.screenshot({ clip });
      await sea.evaluate((/** @type {HTMLElement} */ el) => (el.style.visibility = ''));
      expect(withSea.equals(without), `el mar se ve en: ${name}`).toBe(true);
    }
  });

  for (const [label, size] of MAIN_VIEWPORTS) {
    test(`S14.b — al menos tres travesías de mar sin texto, de ≥ 90 % del alto, a ${label}`, async ({ page }) => {
      await page.setViewportSize(/** @type {any} */ (size));
      await page.goto('/');
      const crossings = await page.locator('main > .travesia').evaluateAll((els) =>
        els.map((el) => ({ h: el.getBoundingClientRect().height / innerHeight, text: el.textContent?.trim(), hidden: el.getAttribute('aria-hidden') })),
      );
      expect(crossings.length).toBeGreaterThanOrEqual(3);
      for (const c of crossings) {
        expect(c.h).toBeGreaterThanOrEqual(0.9);
        expect(c).toMatchObject({ text: '', hidden: 'true' });
      }
    });
  }

  test('S14.c — un solo cielo, tenue: la Cruz del Sur sin líneas y entre 15 y 20 estrellas menores', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.cosmos')).toHaveCount(0);
    const opacities = await page.locator('.constelacion').evaluateAll((els) => els.map((el) => Number(getComputedStyle(el).opacity)));
    expect(opacities, 'la Cruz del Sur').toHaveLength(1);
    for (const o of opacities) expect(o).toBeLessThanOrEqual(0.35);
    await expect(page.locator('.constelacion :is(path, line, polyline, polygon)'), 'sin líneas').toHaveCount(0);
    const radii = await page.locator('.constelacion circle').evaluateAll((els) => els.map((el) => Number(el.getAttribute('r'))));
    const [cross, rest] = [radii.slice(0, 5), radii.slice(5)];
    expect(rest.length).toBeGreaterThanOrEqual(15);
    expect(rest.length).toBeLessThanOrEqual(20);
    expect(Math.max(...rest)).toBeLessThan(Math.min(...cross));
  });

  for (const [label, size] of MAIN_VIEWPORTS) {
    test(`S14.d — texto ≥ ${MIN_CONTRAST}:1 contra el píxel más claro, con la imagen fija, a ${label}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(/** @type {any} */ (size));
      await page.goto('/');
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      const { from, to } = await page.evaluate(() => ({
        from: document.querySelector('#presentacion').getBoundingClientRect().top + scrollY,
        to: document.querySelector('footer').getBoundingClientRect().top + scrollY,
      }));
      const failures = new Set();
      let seen = 0;
      for (let y = from; y < to; y += /** @type {any} */ (size).height * 0.8) {
        await scrollTo(page, y, 60);
        const { count, bad } = await lowContrast(page, MIN_CONTRAST);
        seen += count;
        bad.forEach((b) => failures.add(b));
      }
      expect(seen).toBeGreaterThan(50);
      expect([...failures]).toEqual([]);
    });
  }

  test('S14.f — con reducedMotion reduce: imagen fija, sin canvas y sin animaciones', async ({ page }) => {
    await page.goto('/');
    await scrollTo(page, 1200, 300);
    await expect(page.locator('.mar canvas')).toHaveCount(0);
    expect(await page.locator('.mar').evaluate((el) => [el, ...el.querySelectorAll('*')].some((n) => /url\(/.test(getComputedStyle(n).backgroundImage) || (n instanceof HTMLImageElement && n.naturalWidth > 0)))).toBe(true);
    const running = await page.evaluate(
      () => document.getAnimations().filter((a) => /** @type {any} */ (a.effect)?.target?.closest('.bloque, .travesia, .mar')).length,
    );
    expect(running).toBe(0);
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('S14.f — sin JavaScript se ven la imagen fija y todos los textos', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('.mar')).toHaveCount(1);
      await expect(page.locator('#contacto h2')).toBeVisible();
      await expect(page.locator('#presentacion h2')).toBeVisible();
    });
  });

  test('S14.h — pesos publicados: HTML + CSS ≤ 80 KB, js/mar.js ≤ 20 KB, imágenes nuevas ≤ 600 KB', async () => {
    const size = (/** @type {string} */ f) => fs.statSync(path.join(SITE, f)).size;
    expect(size('index.html') + size('css/styles.css')).toBeLessThanOrEqual(80_000);
    expect(size('js/mar.js')).toBeLessThanOrEqual(20_000);
    const added = fs.readdirSync(path.join(SITE, 'assets/img')).filter((f) => !PREVIOUS_IMAGES.includes(f));
    expect(added.length).toBeGreaterThan(0);
    expect(added.reduce((n, f) => n + size(`assets/img/${f}`), 0)).toBeLessThanOrEqual(600_000);
  });

  for (const [label, size] of VIEWPORTS) {
    test(`S14.i — sin scroll horizontal a ${label}`, async ({ page }) => {
      await page.setViewportSize(/** @type {any} */ (size));
      await page.goto('/');
      await expect(page.locator('.mar')).toHaveCount(1);
      const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(scroll).toBeLessThanOrEqual(client);
    });
  }
});
