import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.BASE || new URL('../dist-single/index.html?mute=1', import.meta.url).href;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--mute-audio'],
});
const errors = [];

async function open(options = {}) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, ...options });
  page.setDefaultTimeout(8000);
  page.on('pageerror', (error) => errors.push(error.message));
  if (base.startsWith('file:')) await page.context().setOffline(true);
  const response = await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 25000 });
  if (response) assert.ok(response.ok(), response.statusText());
  await page.getByRole('button', { name: 'Enter portfolio', exact: true }).waitFor();
  await page.locator('.opening').evaluate((opening) => {
    const observation = { animated: false, navMounts: 0 };
    window.entranceObservation = observation;
    new MutationObserver(() => {
      observation.animated ||= opening.classList.contains('leaving');
    }).observe(opening, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (
            node instanceof Element &&
            (node.matches('.field-bar') || node.querySelector('.field-bar'))
          ) {
            observation.navMounts += 1;
          }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
  return page;
}

function outsideCenter(page) {
  const { width, height } = page.viewportSize();
  return [Math.round(width * 0.14), Math.round(height * 0.4)];
}

async function expectEntry(page, { animated, destination = '#top h1' } = {}) {
  await page.locator('.opening').waitFor({ state: 'detached' });
  await page.locator(`${destination}:focus`).waitFor();
  await page.locator('.field-bar').waitFor();
  const observation = await page.evaluate(() => window.entranceObservation);
  assert.equal(observation.navMounts, 1, 'Navigation should mount once per entrance');
  if (animated !== undefined)
    assert.equal(observation.animated, animated, 'Unexpected entrance motion');
  assert.equal(await page.locator('#page-content[inert]').count(), 0);
  await page.close();
}

try {
  const mouse = await open();
  await mouse.mouse.move(1140, 580);
  await mouse.waitForFunction(() => {
    const rect = document.querySelector('.enter-core').getBoundingClientRect();
    return (
      rect.x + rect.width / 2 > innerWidth / 2 + 60 && rect.y + rect.height / 2 > innerHeight / 2
    );
  });
  await mouse.mouse.move(...outsideCenter(mouse));
  await mouse.waitForFunction(() => {
    const rect = document.querySelector('.enter-core').getBoundingClientRect();
    return rect.x + rect.width / 2 < innerWidth / 2 - 60;
  });
  await mouse.mouse.click(...outsideCenter(mouse));
  await expectEntry(mouse, { animated: true });

  const repeat = await open();
  await repeat.mouse.dblclick(...outsideCenter(repeat));
  await expectEntry(repeat, { animated: true });
  console.log('Passed single and repeated clicks away from the Enter button');

  const touch = await open({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await touch.touchscreen.tap(...outsideCenter(touch));
  await expectEntry(touch, { animated: true });
  console.log('Passed off-center tap on an emulated phone');

  const paused = await open();
  await paused.getByRole('button', { name: 'Pause artwork', exact: true }).click();
  await paused
    .locator('.opening')
    .getByRole('button', { name: 'Play artwork', exact: true })
    .waitFor();
  const frozen = await paused.locator('.enter-core').boundingBox();
  await paused.mouse.move(...outsideCenter(paused));
  await paused.waitForTimeout(200);
  assert.deepEqual(await paused.locator('.enter-core').boundingBox(), frozen);
  await paused.mouse.click(...outsideCenter(paused));
  await expectEntry(paused, { animated: false });

  const reduced = await open({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 501],
    [600, 600],
    [640, 640],
    [844, 390],
  ]) {
    await reduced.setViewportSize({ width, height });
    const hint = await reduced.locator('.gate-invite').boundingBox();
    const skip = await reduced.locator('.gate-work').boundingBox();
    assert.ok(hint && hint.y >= 0 && hint.y + hint.height <= height, 'Hint clipped at ' + width);
    assert.ok(
      hint.x + hint.width <= skip.x ||
        skip.x + skip.width <= hint.x ||
        hint.y + hint.height <= skip.y ||
        skip.y + skip.height <= hint.y,
      'Hint overlaps Skip at ' + width,
    );
  }
  await reduced.mouse.click(...outsideCenter(reduced));
  await expectEntry(reduced, { animated: false });
  console.log('Passed direct entry with motion paused or reduced');

  const keyboard = await open();
  await keyboard.locator('.enter-button:focus').waitFor();
  await keyboard.keyboard.press('Enter');
  await expectEntry(keyboard);

  const skip = await open();
  await skip.locator('.enter-button:focus').waitFor();
  await skip.keyboard.press('Shift+Tab');
  await skip.locator('.gate-work:focus').waitFor();
  await skip.keyboard.press('Space');
  await expectEntry(skip, { animated: false, destination: '#work' });
  console.log('Passed keyboard entry, Skip to work, and focus transfer');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
