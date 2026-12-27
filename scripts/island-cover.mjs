// Run after build:single. Take the same native preview as the case page,
// without the site navigation or the pointer over the application.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { strict as assert } from 'node:assert';
const b = await chromium.launch({ args: ['--mute-audio'] });
try {
  const page = await b.newPage({
    viewport: { width: 1600, height: 1100 },
    offline: true,
    reducedMotion: 'reduce',
  });
  await page.goto(new URL('../dist-single/index.html?mute=1#/work/dynamic-island', import.meta.url).href);
  await page.locator('.native-still').evaluate((n) => n.decode());
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({
    content: `
    .field-bar, .ink-cursor {visibility:hidden!important}
    .island-window .island-display{width:1600px;max-width:none;padding:0}
    .island-desktop{width:1600px;height:1000px;aspect-ratio:1.6}
    .island-display .island-desktop{border-width:0;border-radius:0}
    .island-stamp{font-size:19px}
    .island-hotspots button{outline:0!important}
 `,
  });
  const preview = page.locator('.island-desktop');
  await preview.scrollIntoViewIfNeeded();
  const rect = await preview.boundingBox();
  assert.equal(rect.width, 1600);
  assert.equal(rect.height, 1000);
  mkdirSync('shots', { recursive: true });
  await page.screenshot({
    path: 'shots/island-cover.jpg',
    quality: 96,
    clip: { x: 0, y: Math.round(rect.y), width: 1600, height: 1000 },
  });
  console.log('Saved native cover', rect.width, rect.height);
} finally {
  await b.close();
}
