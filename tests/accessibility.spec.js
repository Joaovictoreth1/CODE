import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const root = '/CODE/';

async function violations(page) {
  const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return report.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]);
}

async function enlarge(page) {
  await page.evaluate(() => {
    const nodes = [...document.querySelectorAll('html, body, body *')].filter((node) => node instanceof HTMLElement);
    const sizes = nodes.map((node) => parseFloat(getComputedStyle(node).fontSize));
    nodes.forEach((node, index) => { node.style.fontSize = sizes[index] * 2 + 'px'; });
  });
}

async function noOverflow(page) {
  const result = await page.evaluate(() => ({
    screen: document.documentElement.clientWidth,
    whole: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
  }));
  expect(result.whole).toBeLessThanOrEqual(result.screen + 1);
  expect(result.body).toBeLessThanOrEqual(result.screen + 1);
}

test('skip link is focused and the landing and workshop pass automated accessibility checks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(root);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skip).toBeFocused();
  expect(await skip.evaluate((node) => getComputedStyle(node).outlineWidth)).toBe('3px');
  await page.keyboard.press('Enter');
  await expect(page.locator('#principal')).toBeFocused();
  expect(await violations(page)).toEqual([]);

  await page.getByRole('link', { name: 'Estrutura semântica' }).click();
  expect(await violations(page)).toEqual([]);
});

test('360 px with the whole document at 200 percent keeps navigation, forms and editor within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(root);
  await expect(page.getByRole('search')).toBeVisible();
  await enlarge(page);
  await noOverflow(page);
  await page.getByRole('link', { name: 'Campos com rótulos', exact: true }).click();
  await expect(page.getByLabel('Fragmento HTML')).toBeVisible();
  await page.getByText('Comparar alterações por linha', { exact: true }).click();
  await page.getByText('Estrutura detectada no fragmento', { exact: true }).click();
  await enlarge(page);
  await noOverflow(page);
});

test('motion-limited and no-script visitors receive a static local diagram and usable references', async ({ browser, page, baseURL }) => {
  const resources = [];
  page.on('request', (request) => resources.push(request.url()));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(root);
  await expect(page.locator('.diagram img')).toBeVisible();
  await expect(page.locator('.live')).toHaveCount(0);
  expect(resources.some((url) => url.endsWith('/scene.js'))).toBe(false);
  expect(resources.every((url) => new URL(url).hostname === '127.0.0.1')).toBe(true);

  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const staticPage = await context.newPage();
    await staticPage.goto(root);
    await expect(staticPage.locator('.diagram img')).toBeVisible();
    await staticPage.getByRole('link', { name: 'Imagens e legendas' }).click();
    await expect(staticPage.getByRole('heading', { name: 'Código inicial' })).toBeVisible();
    await staticPage.getByText('Revelar código de referência', { exact: true }).click();
    await expect(staticPage.locator('.solution code')).toContainText('<figcaption>');
  } finally {
    await context.close();
  }
});

test('the local scene is loaded lazily and scroll reveal does not hide content', async ({ page }) => {
  await page.goto(root);
  await expect(page.locator('.live')).toBeVisible();
  await expect(page.locator('.plane')).toHaveCount(3);
  const method = page.locator('[data-reveal]');
  await method.scrollIntoViewIfNeeded();
  await expect(method).toHaveClass(/revealed/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.diagram img')).toBeVisible();
  await expect(page.locator('.live')).toBeHidden();
});
