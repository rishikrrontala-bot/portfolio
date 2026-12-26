import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const base = process.env.BASE || 'http://127.0.0.1:4173/?mute=1';
mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--mute-audio'],
});
try {
  for (const [name, width, height] of [
    ['desk', 1440, 900],
    ['mob', 390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
    });
    page.setDefaultTimeout(7000);
    page.on('pageerror', (err) => {
      console.error(err.message);
      process.exitCode = 1;
    });
    const shot = async (k) =>
      page.screenshot({ path: 'shots/' + name + '-' + k + '.jpg', quality: 94, type: 'jpeg' });
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1600);
    await shot('gate');
    await page.getByRole('button', { name: 'Enter portfolio' }).click();
    await page.waitForTimeout(422);
    await shot('mid');
    await page.waitForTimeout(1680);
    await shot('home');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.waitForTimeout(1120);
    await shot('menu');
    await page.keyboard.press('Escape');
    for (const id of ['feature', 'work', 'world', 'about', 'contact']) {
      await page
        .locator('#' + id)
        .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }));
      await page.waitForTimeout(id === 'about' ? 2000 : 900);
      await shot(id);
    }
    await page.locator('#open-blackout').click();
    await page.locator('.project-title').waitFor();
    await page.waitForTimeout(1200);
    await shot('case');
    await page.close();
    console.log('Captured ' + name);
  }
} finally {
  await browser.close();
}
