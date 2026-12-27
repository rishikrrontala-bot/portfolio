import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { projects } from '../src/data/site.js';

const base = process.env.BASE || new URL('../dist-single/index.html?mute=1', import.meta.url).href;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--mute-audio'],
});
const errors = [];
async function open(width, noGraphics = false) {
  const p = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(5500);
  p.on('pageerror', (e) => errors.push(e.message));
  if (base.startsWith('file:')) await p.context().setOffline(true);
  if (noGraphics)
    await p.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
  await p.goto(base);
  await p.evaluate(() => document.fonts.ready);
  return p;
}

try {
  const p = await open(1440);
  await p.locator('.gate-work').click();
  assert.equal(await p.locator('#curtain').count(), 0);
  assert.equal(await p.locator('#feature h2').textContent(), 'Ledge Vale');
  assert.equal(await p.locator('#feature a[target]').getAttribute('href'), 'https://ledgevale.xyz/');
  await p.locator('#work-preview').focus();
  const start = await p.evaluate(() => window.scrollY);
  await p.keyboard.press('Enter');
  await p.locator('.project-cue-toggle').click();
  assert.match(await p.locator('.project-cue p').innerText(), /hidden/);
  await p.goBack();
  await p.locator('#work-preview:focus').waitFor();
  assert.ok(Math.abs((await p.evaluate(() => window.scrollY)) - start) < 3);
  await p.keyboard.press('Tab');
  await p.getByRole('button', { name: 'Previous project preview' }).and(p.locator(':focus')).waitFor();
  await p.locator('.work-views label').last().click();
  let links = 0;
  for (const project of projects) {
    const id = '#open-' + project.slug;
    await p.locator(id + ' img').evaluate((el) => {
      el.loading = 'eager';
      return el.decode();
    });
    await p.locator(id).click();
    await p.locator('.project-title').waitFor();
    assert.equal(await p.locator('.project-title').getAttribute('aria-label'), project.title);
    if (project.demo) {
      await p.getByRole('button', { name: project.demo, exact: true }).click();
      await p.locator('#demo:focus').waitFor();
      assert.ok((await p.locator('#demo button').count()) >= 2);
    } else
      await p
        .locator('.project-evidence img')
        .first()
        .evaluate((el) => el.decode());
    const found = await p
      .locator('article a[target]')
      .evaluateAll((list) => list.map((a) => a.getAttribute('href')));
    assert.deepEqual(found.sort(), project.links.map((l) => l.href).sort(), project.title);
    links += found.length;
    await p.goBack();
    await p.locator(id + ':focus').waitFor();
    assert.ok(await p.locator('[value=gallery]').isChecked());
  }
  console.log(
    'Passed preview focus, ' +
      projects.length +
      ' cases, covers, Back, and ' +
      links +
      ' matching link destinations',
  );
  await p.locator('#open-blackout').click();
  await p.locator('article #curtain').focus();
  for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft');
  assert.match(await p.locator('.stage-state span').innerText(), /All 27/);
  await p.locator('.stage-controls button').click();
  assert.equal(await p.locator('#curtain').inputValue(), '18');
  await p.goBack();
  await p.locator('#open-blackout:focus').waitFor();
  await p.locator('.field-bar .menu-open').click();
  await p.getByRole('button', { name: 'About', exact: true }).click();
  await p.locator('#about input').fill('');
  assert.match(await p.locator('#about [role=status]').innerText(), /empty/i);
  await p.locator('#about input').fill('Rishik');
  assert.match(await p.locator('#about [role=status]').innerText(), /tones/i);
  await p.locator('#about-earshot').click();
  await p.locator('article .earshot-encoder').waitFor();
  await p.reload();
  await p.locator('article .earshot-encoder').waitFor();
  assert.equal(await p.locator('.opening').count(), 0);
  console.log(
    'Passed curtain keyboard adjustment, reset, menu, Earshot empty & typed input, and direct reload',
  );
  await p.close();

  const narrow = await open(320, true);
  await narrow.locator('.enter-button').click();
  await narrow.locator('.field-bar').waitFor();
  for (const width of [320, 375, 390, 640, 768, 861, 1024, 1440]) {
    await narrow.setViewportSize({ width, height: 840 });
    const clipped = await narrow.evaluate(() =>
      [
        ...document.querySelectorAll(
          '#top h1 .line-mask, #feature h2, #work h2, #contact h2, #about h2 .line-mask',
        ),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.innerText),
    );
    assert.deepEqual(clipped, [], 'Type overflow at ' + width + 'px: ' + clipped.join(', '));
  }
  await narrow.setViewportSize({ width: 320, height: 812 });
  await narrow.locator('#feature .target-3').click();
  assert.match(await narrow.locator('#feature .native-still').getAttribute('alt'), /seven-day/);
  await narrow.locator('#feature-link').click();
  await narrow.locator('.project-title[aria-label="Ledge Vale"]').waitFor();
  assert.equal(await narrow.locator('article a[target]').getAttribute('href'), 'https://ledgevale.xyz/');
  await narrow.goBack();
  await narrow.locator('#feature-link:focus').waitFor();
  await narrow.locator('#open-blackout').click();
  await narrow.locator('.project-cue-toggle').click();
  await narrow.locator('.project-cue-capture').evaluate((im) => {
    im.src = 'data:image/jpeg;base64,AA==';
  });
  await narrow.getByText('The second capture didn’t load.').waitFor();
  await narrow.locator('.project-crumbs a').click();
  await narrow.locator('#open-docmin').click();
  await narrow.locator('.project-title[aria-label="DocMin"]').waitFor();
  await narrow.close();
  assert.deepEqual(errors, []);
  console.log('Passed missing canvas, heading fit at eight sizes, failed comparison image and recovery');
} finally {
  await browser.close();
}
