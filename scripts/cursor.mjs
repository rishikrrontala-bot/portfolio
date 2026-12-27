import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  args: ['--mute-audio'],
  executablePath: process.env.CHROMIUM_PATH,
});
const url = process.env.BASE || new URL('../dist-single/index.html?mute=1', import.meta.url).href;
const errors = [];
async function open(options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (err) => errors.push(err.message));
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
  if (response) assert.ok(response.ok(), response.statusText());
  await page.locator('.enter-button').waitFor();
  return page;
}
try {
  const page = await open();
  const check = async (mode, scope = 'body') => {
    if (mode) {
      const el = page.locator(scope + ' .ink-cursor[data-mode="' + mode + '"]');
      await el.waitFor({ state: 'attached' });
      assert.equal(await page.locator('.ink-cursor').count(), 1);
      assert.ok(
        await el.evaluate((node) => {
          const { x, y } = node.getBoundingClientRect();
          return (
            getComputedStyle(node).pointerEvents === 'none' &&
            getComputedStyle(document.elementFromPoint(x, y)).cursor === 'none'
          );
        }),
        'Pointer must pass clicks through in ' + mode,
      );
    } else {
      await page.waitForFunction(() => !document.querySelector('.ink-cursor, .has-ink-cursor'));
    }
  };
  await page.mouse.move(245, 205);
  await check('point');
  const center = await page.locator('.ink-pin').boundingBox();
  assert.equal(center.x + center.width / 2, 245);
  assert.equal(center.y + center.height / 2, 205);
  await page.locator('.enter-button').hover();
  await check('link');
  await page.mouse.down();
  await page.locator('.ink-cursor[data-pressed]').waitFor({ state: 'attached' });
  await page.mouse.up();
  await page.locator('.field-bar').waitFor();
  await page.waitForTimeout(720);
  await page.locator('.field-bar .menu-open').click();
  await page.locator('dialog nav button').first().hover();
  await check('link', 'dialog');
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'detached' });
  await page.mouse.move(313, 232);
  await check('point');
  await page.locator('.field-bar .motion-toggle').click();
  await page.mouse.move(300, 250);
  await check(null);
  await page.locator('.field-bar .motion-toggle').click();
  await page.locator('#open-blackout').click();
  await page.locator('article #curtain').hover();
  await check(null);
  await page.goBack();
  await page.locator('#open-blackout:focus').waitFor();
  await page.locator('#work-preview').hover();
  await check('view');
  await page.locator('.plane-window').hover();
  await page.mouse.down();
  await page.mouse.move(696, 437, { steps: 4 });
  await check('pan');
  await page.mouse.up();
  await page.locator('#about input').hover();
  await check(null);
  await page.mouse.move(441, 480);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  await check(null);
  await page.mouse.move(315, 315);
  assert.equal(await page.locator('.ink-cursor').count(), 1);
  await page.close();
  console.log('Passed pointer position, click, menu, pause, slider, preview, drag, text and keyboard');
  for (const options of [
    { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } },
    { reducedMotion: 'reduce' },
    { forcedColors: 'active' },
  ]) {
    const native = await open(options);
    if (options.hasTouch) await native.locator('.gate-work').tap();
    else await native.mouse.move(470, 230);
    assert.equal(await native.locator('.ink-cursor, .has-ink-cursor').count(), 0);
    await native.close();
  }
  assert.deepEqual(errors, []);
  console.log('Passed touch, reduced motion and forced colors');
} finally {
  await browser.close();
}
