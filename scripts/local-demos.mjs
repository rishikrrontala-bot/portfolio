import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const base = process.env.BASE || new URL('../dist-single/index.html?mute=1', import.meta.url).href;
const browser = await chromium.launch({
  args: ['--mute-audio'],
  executablePath: process.env.CHROMIUM_PATH,
});
const errors = [];
try {
  for (const width of [1440, 320]) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      reducedMotion: 'reduce',
      hasTouch: width < 500,
      isMobile: width < 500,
    });
    page.setDefaultTimeout(9500);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base, { timeout: 26000, waitUntil: 'domcontentloaded' });
    const act = (selector) => (width < 500 ? page.locator(selector).tap() : page.locator(selector).click());
    await act('.gate-work');
    await page.locator('.work-count').filter({ hasText: '26 projects' }).waitFor();
    assert.equal(await page.locator('.atlas-project').count(), 26);
    for (const slug of ['dynamic-island', 'slop-lint']) {
      const trigger = '#demo-' + slug;
      await act(trigger);
      await page.locator('#demo:focus').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const title = page.locator('.project-title');
      await title.waitFor({ state: 'attached' });
      assert.ok(await title.evaluate((t) => t.scrollWidth <= t.clientWidth + 2), 'Title exceeds column');
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        'Horizontal spill',
      );
      if (slug === 'dynamic-island') {
        const still = page.locator('.native-still');
        if (width < 500) {
          assert.ok(await page.locator('.island-touch-tip').isVisible());
          await act('.island-adjust button:last-child');
          const pane = page.locator('.island-window');
          assert.ok(await pane.evaluate((n) => {
            n.scrollLeft = n.scrollWidth;
            return n.scrollLeft > 0;
          }));
          await act('.island-adjust button:last-child');
          assert.equal(await pane.evaluate((n) => n.scrollLeft), 0);
        }
        for (const [choice, alt] of [
          ['Now', 'Claude Code'],
          ['Shelf', 'drop area'],
          ['Devices', 'speakers'],
          ['Agents', 'seven-day'],
          ['Edit widgets', 'Editable'],
          ['Focus timer', 'timer widget'],
        ]) {
          await act('.island-views button:has-text("' + choice + '")');
          await still.evaluate((n) => n.decode());
          assert.equal(await still.evaluate((n) => n.naturalWidth), 2172);
          assert.ok((await still.getAttribute('alt')).includes(alt));
        }
        const label = () => page.locator('[role=timer]').textContent();
        assert.equal(await label(), '25:00');
        await act('.island-presets button:first-child');
        assert.equal(await label(), '05:00');
        await act('.timer-actions button:first-child');
        await page.waitForFunction(() =>
          document.querySelector('[role=timer]').textContent.startsWith('04:'),
        );
        await act('.island-toggle');
        assert.equal(await page.locator('.island-toggle').getAttribute('aria-expanded'), 'false');
        await act('.island-toggle');
        await act('.timer-actions button:first-child');
        const frozen = await label();
        await page.waitForTimeout(1100);
        assert.equal(await label(), frozen);
        await act('.timer-actions button:nth-child(2)');
        assert.match(await label(), /^09:/);
        await act('.timer-actions button:first-child');
        await act('.timer-actions button:last-child');
        assert.equal(await label(), '10:00');
      } else {
        const score = () => page.locator('.lint-output strong').textContent();
        assert.equal(await score(), '100/100');
        await act('.lint-choice button:last-child');
        await page.locator('.lint-sheet img').evaluate((el) => el.decode());
        assert.equal(await score(), '0/100');
        assert.equal(await page.locator('.lint-count').innerText(), '0 matches');
        await act('.lint-choice button:first-child');
        assert.equal(await score(), '100/100');
        await act('.demo-caption summary');
        assert.equal(await page.locator('.demo-caption li').count(), 13);
      }
      await page.goBack();
      await page.locator(trigger + ':focus').waitFor();
      console.log('Passed', width, slug, 'preview and return');
    }
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
