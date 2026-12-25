// @ts-check
// S14 con el mar en movimiento. Necesita placa de video: js/mar.js no arranca con dibujo por software (S14.f), así que
// sin ella (CI) los tests que miran el canvas se saltean y lo dicen. En Linux no se pasa --enable-gpu: activaría el dibujo
// por software, y cada captura tardaría segundos.
const { test, expect } = require('@playwright/test');
const { MIN_CONTRAST, scrollTo, lowContrast } = require('./ayudas');

test.use({
  contextOptions: { reducedMotion: 'no-preference' },
  launchOptions: { args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] },
});

/** Saltea el test si el navegador no tiene WebGL2 acelerado. */
async function needsGpu(page) {
  const gpu = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }));
  test.skip(!gpu, 'sin placa de video: el mar queda en la imagen fija (S14.f)');
}

test.describe('S14 — El mar en movimiento', () => {
  test('S14.d y S14.g — con movimiento, texto ≥ 7:1 y luz estable en presentación', async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 960, height: 600 });
    await page.goto('/');
    await needsGpu(page);
    await page.waitForTimeout(3200); // termina la intro (S10)
    await scrollTo(page, await page.evaluate(() => document.querySelector('#presentacion').getBoundingClientRect().top + scrollY), 0);
    // El brillo se mira desde antes de que aparezca el mar: el paso de la imagen fija al movimiento tampoco puede destellar.
    const brightness = [];
    for (let i = 0; i < 14; i++) {
      const png = (await page.screenshot()).toString('base64');
      brightness.push({
        t: Date.now(),
        v: await page.evaluate(async (b64) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = c.height = 64;
          const ctx = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
          ctx.drawImage(img, 0, 0, 64, 64);
          const { data } = ctx.getImageData(0, 0, 64, 64);
          let sum = 0;
          for (let k = 0; k < data.length; k += 4) sum += 0.2126 * data[k] + 0.7152 * data[k + 1] + 0.0722 * data[k + 2];
          return sum / 4096;
        }, png),
      });
      await page.waitForTimeout(350);
    }
    await expect(page.locator('.mar canvas')).toHaveCSS('opacity', '1');
    for (let i = 0; i < 4; i++) {
      const { count, bad } = await lowContrast(page, MIN_CONTRAST);
      expect(count).toBeGreaterThan(0);
      expect(bad).toEqual([]);
      await page.waitForTimeout(500);
    }
    for (let i = 1; i < brightness.length; i++) {
      const seconds = Math.max(1, (brightness[i].t - brightness[i - 1].t) / 1000);
      const change = Math.abs(brightness[i].v - brightness[i - 1].v) / brightness[i - 1].v;
      expect(change / seconds, `brillo medio: ${brightness.map((b) => b.v.toFixed(2)).join(' → ')}`).toBeLessThan(0.1);
    }
  });

  test('S14.e — --tormenta: 1 en presentación, nunca sube al avanzar y ≤ 0,15 en contacto', async ({ page }) => {
    await page.goto('/');
    const read = () => page.locator('.mar').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--tormenta')));
    const tops = await page.evaluate(() =>
      [...document.querySelectorAll('main > .bloque, main > .travesia')].map((el) => ({ id: el.id, y: el.getBoundingClientRect().top + scrollY })),
    );
    const values = [];
    for (const { id, y } of tops) {
      await scrollTo(page, y, 200);
      values.push({ id, v: await read() });
    }
    expect(values.find((x) => x.id === 'presentacion')?.v).toBeGreaterThanOrEqual(0.99);
    values.forEach((x, i) => i && expect(x.v, `sube en ${x.id || 'travesía'}`).toBeLessThanOrEqual(values[i - 1].v + 0.001));
    expect(values.find((x) => x.id === 'contacto')?.v).toBeLessThanOrEqual(0.15);
  });

  test('S14.h — canvas ≤ 1280 px de ancho, ≤ 30 cuadros por segundo y quieto cuando no se ve', async ({ page }) => {
    await page.addInitScript(() => {
      const w = /** @type {any} */ (window);
      w.__draws = [];
      for (const proto of [WebGLRenderingContext.prototype, window.WebGL2RenderingContext?.prototype].filter(Boolean)) {
        for (const name of /** @type {const} */ (['drawArrays', 'drawElements'])) {
          const original = /** @type {any} */ (proto)[name];
          /** @type {any} */ (proto)[name] = function (/** @type {any[]} */ ...args) {
            w.__draws.push(performance.now());
            return original.apply(this, args);
          };
        }
      }
    });
    await page.setViewportSize({ width: 1920, height: 950 });
    await page.goto('/');
    await needsGpu(page);
    await page.waitForTimeout(3200);
    const count = async (/** @type {number} */ ms) => {
      await page.evaluate(() => (/** @type {any} */ (window).__draws.length = 0));
      await page.waitForTimeout(ms);
      // Un cuadro puede tener varias pasadas: se cuentan los instantes separados por más de 5 ms.
      return page.evaluate(() => /** @type {any} */ (window).__draws.filter((/** @type {number} */ t, /** @type {number} */ i, /** @type {number[]} */ a) => !i || t - a[i - 1] > 5).length);
    };
    expect(await count(1000), 'dibuja con el hero a pantalla completa').toBeLessThanOrEqual(1);
    await scrollTo(page, await page.evaluate(() => document.querySelector('#presentacion').getBoundingClientRect().top + scrollY), 500);
    const frames = await count(2000);
    expect(frames).toBeGreaterThan(0);
    expect(frames).toBeLessThanOrEqual(62);
    expect(await page.locator('.mar canvas').evaluate((/** @type {HTMLCanvasElement} */ c) => c.width)).toBeLessThanOrEqual(1280);
  });

  test('S14 — en las secciones solo se animan opacity, transform, rotate, translate y scale', async ({ page }) => {
    await page.goto('/');
    const props = await page.evaluate(() => [
      ...new Set(
        document
          .getAnimations()
          .filter((a) => /** @type {any} */ (a.effect)?.target?.closest('.bloque, .travesia, .mar'))
          .flatMap((a) => /** @type {KeyframeEffect} */ (a.effect).getKeyframes().flatMap((k) => Object.keys(k))),
      ),
    ]);
    const allowed = ['offset', 'computedOffset', 'easing', 'composite', 'opacity', 'transform', 'rotate', 'translate', 'scale'];
    expect(props.filter((p) => !allowed.includes(p))).toEqual([]);
  });
});
