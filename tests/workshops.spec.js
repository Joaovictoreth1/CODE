import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { LESSONS, lessonById } from '../lab/js/lessons.js';

const root = '/CODE/';
const exercise = (id) => root + 'lessons/' + id + '.html';
const markup = (page) => page.getByLabel('Fragmento HTML');
const preview = (page) => page.frameLocator('#preview iframe');
const check = (page) => page.getByRole('button', { name: 'Conferir regras' }).click();

test('all lessons have readable guides, an incomplete starter and a verifiable reference', async ({ page, request }) => {
  await page.goto(root);
  await expect(page.locator('.lesson-card')).toHaveCount(LESSONS.length);
  for (const lesson of LESSONS) {
    const response = await request.get(exercise(lesson.id));
    expect(response.ok(), lesson.id).toBe(true);
    await expect(page.getByRole('link', { name: lesson.title, exact: true })).toHaveAttribute('href', './lessons/' + lesson.id + '.html');
  }
  for (const lesson of LESSONS) {
    await page.goto(exercise(lesson.id));
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title + '.');
    await expect(markup(page)).toHaveValue(lesson.initial);
    await check(page);
    await expect(page.locator('[data-result][data-pass=false]').first()).toBeVisible();
    await markup(page).fill(lesson.solution);
    await check(page);
    await expect(page.locator('[data-result][data-pass=true]')).toHaveCount(lesson.criteria.length);
    await expect(page.locator('#editor-status')).toContainText('Oficina verificada.');
  }
});

test('draft restoration, progress filters and back navigation survive a page reload', async ({ page }) => {
  await page.goto(exercise('contato'));
  const source = lessonById('contato').solution;
  await markup(page).fill(source);
  await check(page);
  await page.reload();
  await expect(markup(page)).toHaveValue(source);
  await expect(page.locator('#editor-status')).toContainText('Oficina verificada.');

  await page.goto(exercise('titulos'));
  await markup(page).fill('<h1>Primeiro rascunho</h1>');
  await page.goto(root + '?status=solved#trilhas');
  await expect(page.locator('.lesson-card:visible').getByRole('heading')).toHaveText('Campos com rótulos');
  const finder = page.getByRole('search', { name: 'Oficinas' });
  await finder.getByLabel('Progresso').selectOption('draft');
  await finder.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.locator('.lesson-card:visible').getByRole('heading')).toHaveText('Hierarquia de títulos');
  await page.goBack();
  await expect(page.locator('.lesson-card:visible').getByRole('heading')).toHaveText('Campos com rótulos');
});

test('checking untouched starter code does not add a draft to the catalog', async ({ page }) => {
  await page.goto(exercise('texto'));
  const starter = lessonById('texto').initial;
  await check(page);
  await expect(page.locator('#draft-status')).toHaveText('Nenhuma alteração para guardar.');
  await markup(page).fill('<p>Uma edição.</p>');
  await markup(page).fill(starter);
  await page.goto(root + '?status=draft');
  await expect(page.locator('.lesson-card:visible')).toHaveCount(0);
});

test('accent-insensitive filters combine and no-match states explain how to recover', async ({ page }) => {
  await page.goto(root + '#trilhas');
  const form = page.getByRole('search', { name: 'Oficinas' });
  await form.getByLabel('Buscar oficina').fill('hierarquia TITULOS');
  await form.getByLabel('Assunto').selectOption('Fundamentos');
  await form.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.locator('.lesson-card:visible').getByRole('heading')).toHaveText('Hierarquia de títulos');
  await page.reload();
  await expect(form.getByLabel('Buscar oficina')).toHaveValue('hierarquia TITULOS');
  await form.getByLabel('Assunto').selectOption('Conteúdo');
  await form.getByRole('button', { name: 'Aplicar' }).click();
  await expect(page.locator('#filter-status')).toContainText('Nenhuma oficina corresponde');
});

test('using the keyboard refreshes an explicitly stale preview and updates structural findings', async ({ page }) => {
  await page.goto(exercise('estrutura'));
  await expect(preview(page).getByText('Diário da praça')).toBeVisible();
  await markup(page).fill('<main id="praia"><h1>Outro dia</h1><button>Começar</button></main>');
  await expect(page.locator('#editor-status')).toContainText('Prévia desatualizada');
  await expect(preview(page).getByText('Outro dia')).toHaveCount(0);
  await markup(page).press('Control+Enter');
  await expect(preview(page).getByRole('heading', { name: 'Outro dia' })).toBeVisible();
  await page.getByText('Estrutura detectada no fragmento', { exact: true }).click();
  await expect(page.locator('[data-outline="headings"] li')).toHaveText('<h1> · Outro dia');
  await expect(page.locator('[data-outline="landmarks"] li')).toHaveText('<main> · praia');
  await expect(page.locator('[data-outline="controls"] li')).toHaveText('<button> · Começar');
});

test('diff lists both directions, changes in context and an exact reference match', async ({ page }) => {
  await page.goto(exercise('estrutura'));
  await page.getByText('Comparar alterações por linha', { exact: true }).click();
  const diff = page.locator('#diff');
  await expect(diff.getByRole('status')).toContainText('Nenhuma alteração');
  await expect(diff.locator('.diff-row')).toHaveCount(0);
  await diff.getByRole('checkbox').uncheck();
  await expect(diff.locator('.diff-same')).toHaveCount(5);

  await markup(page).fill(lessonById('estrutura').solution);
  await diff.getByRole('button', { name: 'Atualizar comparação' }).click();
  await expect(diff.locator('.diff-add').filter({ hasText: '<main>' })).toBeVisible();
  await expect(diff.locator('.diff-remove').filter({ hasText: '<div>Diário da praça</div>' })).toBeVisible();
  await expect(diff.locator('pre main')).toHaveCount(0);
  await diff.locator('select').selectOption('solution');
  await expect(diff.getByRole('status')).toContainText('Nenhuma alteração');
});

test('restoring the original requires confirmation, resets checks and returns to the editor', async ({ page }) => {
  await page.goto(exercise('figuras'));
  const lesson = lessonById('figuras');
  await markup(page).fill(lesson.solution);
  await check(page);
  await page.getByRole('button', { name: 'Restaurar início' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(markup(page)).toHaveValue(lesson.solution);
  await page.getByRole('button', { name: 'Restaurar início' }).click();
  await dialog.getByRole('button', { name: 'Restaurar', exact: true }).click();
  await expect(markup(page)).toHaveValue(lesson.initial);
  await expect(markup(page)).toBeFocused();
  await expect(page.locator('[data-result]:visible')).toHaveCount(0);
  await page.reload();
  await expect(markup(page)).toHaveValue(lesson.initial);
});

test('copy and download round-trip the draft without inserting markup into the parent page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(exercise('texto'));
  const source = '<blockquote>Citação de teste</blockquote>';
  await markup(page).fill(source);
  await page.getByRole('button', { name: 'Copiar HTML' }).click();
  await expect(page.locator('#editor-status')).toHaveText('HTML copiado.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar HTML' }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe('texto.html');
  expect(await readFile(await file.path(), 'utf8')).toBe(source);
  await expect(page.locator('blockquote')).toHaveCount(0);
});

test('historical links resolve from the project prefix and login remains an isolated example', async ({ page }) => {
  await page.goto(root + 'teste1.html?group=Fundamentos#trilhas');
  await expect(page).toHaveURL(/\/CODE\/\?group=Fundamentos#trilhas$/);
  await page.getByRole('link', { name: 'Login didático', exact: true }).click();
  await expect(page).toHaveURL(/\/CODE\/login-demo\.html$/);
  await expect(page.getByText('Exercício sem servidor. Não use credenciais reais.')).toBeVisible();
});

test('the old entry retains a manual link to the lab without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(root + 'teste1.html');
    await expect(page.getByRole('heading', { name: /mudaram de lugar/ })).toBeVisible();
    await page.getByRole('link', { name: 'Abrir laboratório de HTML' }).click();
    await expect(page).toHaveURL(/\/CODE\/$/);
  } finally {
    await context.close();
  }
});

test('grade catches duplicate fragment IDs, missing destinations and unsupported heading order', async ({ page }) => {
  await page.goto(exercise('navegacao'));
  await markup(page).fill('<nav><a href="#a">A</a><a href="#b">B</a></nav><section id="a"></section><div id="a"></div>');
  await check(page);
  await expect(page.locator('[data-check="links"] strong')).toHaveText('Atende');
  await expect(page.locator('[data-check="targets"] strong')).toHaveText('Revise');
  await expect(page.locator('[data-check="ids"] strong')).toHaveText('Revise');

  await page.goto(exercise('titulos'));
  await markup(page).fill('<h1>Começo</h1><h3>Subitem antecipado</h3><h2>Seção</h2>');
  await check(page);
  await expect(page.locator('[data-check="levels"] strong')).toHaveText('Revise');
});

test('a fragment link stays inside the preview document and scrolls to its destination', async ({ page }) => {
  await page.goto(exercise('navegacao'));
  await markup(page).fill('<a href="#mapa">Ir ao mapa</a>' +
    '<p>Linha de separação</p>'.repeat(32) + '<section id="mapa"><h2>Mapa</h2></section>');
  await page.getByRole('button', { name: 'Atualizar prévia' }).click();
  const sample = preview(page);
  await sample.getByRole('link', { name: 'Ir ao mapa' }).click();
  await expect(sample.locator('#mapa')).toBeInViewport();
  await expect(sample.locator('html')).toHaveJSProperty('lang', 'pt-BR');
  const inner = page.frames().find((frame) => frame.parentFrame() === page.mainFrame());
  expect(inner.url()).toMatch(/^blob:.*#mapa$/);
});

test('Unicode fragment IDs work in grading and navigation, raw or percent-encoded', async ({ page }) => {
  await page.goto(exercise('navegacao'));
  await markup(page).fill('<nav><a href="#horários">Horários</a><a href="#endere%C3%A7o">Endereço</a></nav>' +
    '<p>Espaço</p>'.repeat(32) + '<section id="horários">Agenda</section><section id="endereço">Local</section>');
  await check(page);
  await expect(page.locator('[data-check=targets] strong')).toHaveText('Atende');
  const sample = preview(page);
  await sample.getByRole('link', { name: 'Horários' }).click();
  await expect(sample.locator('[id="horários"]')).toBeInViewport();
  await sample.getByRole('link', { name: 'Endereço' }).click();
  await expect(sample.locator('[id="endereço"]')).toBeInViewport();
});

test('explicit labels reject ambiguous IDs and still accept an implicitly labeled field', async ({ page }) => {
  await page.goto(exercise('contato'));
  const solution = lessonById('contato').solution;
  const associated = page.locator('[data-check=labels] strong');
  await markup(page).fill(solution.replace('</form>', '<span id="contato"></span></form>'));
  await check(page);
  await expect(associated).toHaveText('Revise');
  await markup(page).fill(solution.replace(/<label for="contato">([^<]+)<\/label>\s*(<input[^>]+>)/, '<label>$1 $2</label>'));
  await check(page);
  await expect(associated).toHaveText('Atende');
});

test('a required selector must start with the empty option, not end with it', async ({ page }) => {
  await page.goto(exercise('seletor'));
  const source = lessonById('seletor').solution;
  const placeholder = '    <option value="">Escolha uma atividade</option>\n';
  await markup(page).fill(source.replace(placeholder, '').replace('  </select>', placeholder + '  </select>'));
  await check(page);
  await expect(page.locator('[data-check=empty] strong')).toHaveText('Revise');
});

test('the index requires two distinct destinations even when both links are valid', async ({ page }) => {
  await page.goto(exercise('navegacao'));
  const solution = lessonById('navegacao').solution;
  await markup(page).fill(solution.replace('href="#mapa"', 'href="#hor%61rios"'));
  await check(page);
  await expect(page.locator('[data-check=links] strong')).toHaveText('Atende');
  await expect(page.locator('[data-check=targets] strong')).toHaveText('Revise');
});

test('field constraints can be explored in the preview without any form submission', async ({ page }) => {
  const lesson = lessonById('validacao');
  await page.goto(exercise(lesson.id));
  await markup(page).fill(lesson.solution);
  await check(page);
  const sample = preview(page);
  const amount = sample.getByRole('spinbutton', { name: 'Quantidade (1 a 8)' });
  const submit = sample.getByRole('button', { name: 'Verificar exemplo' });
  await submit.click();
  await expect(amount).toBeFocused();
  expect(await amount.evaluate((input) => input.validity.valueMissing)).toBe(true);
  await amount.fill('0');
  expect(await amount.evaluate((input) => input.validity.rangeUnderflow)).toBe(true);
  await amount.fill('8');
  expect(await amount.evaluate((input) => input.validity.valid)).toBe(true);
  const inner = page.frames().find((frame) => frame.parentFrame() === page.mainFrame());
  const url = inner.url();
  await submit.click();
  expect(inner.url()).toBe(url);
  await expect(amount).toHaveValue('8');
  const note = sample.getByLabel('Nota de até 120 caracteres');
  await expect(note).toHaveAttribute('maxlength', '120');
  await expect(page.locator('#editor-status')).toContainText('3 de 3');
});

test('unsafe editor constructs are not executed or sent over the network', async ({ page }) => {
  const addresses = [];
  page.on('request', (request) => addresses.push(request.url()));
  await page.goto(exercise('estrutura'));
  await markup(page).fill([
    '<h1 onclick="window.bad=true">Prévia de teste</h1>',
    '<script>window.bad=true</script>',
    '<img src="https://example.test/pixel" alt="Substituição">',
    '<form action="https://example.test/upload"><button>Testar</button></form>',
    '<a href="https://example.test/next">Fora</a>',
    '<style>@import "https://example.test/style";</style>',
    '<iframe src="https://example.test/embed"></iframe>',
  ].join('\n'));
  await page.getByRole('button', { name: 'Atualizar prévia' }).click();
  const sample = preview(page);
  await expect(sample.getByRole('heading', { name: 'Prévia de teste' })).toBeVisible();
  await sample.getByRole('heading').click();
  await sample.getByRole('button', { name: 'Testar' }).click();
  await expect(sample.locator('iframe, script, h1[onclick]')).toHaveCount(0);
  await expect(sample.locator('a')).not.toHaveAttribute('href');
  await expect(sample.locator('form')).not.toHaveAttribute('action');
  await expect(sample.getByRole('img')).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await expect(page.locator('#preview iframe')).toHaveAttribute('sandbox', 'allow-forms');
  expect(addresses.some((url) => url.includes('example.test'))).toBe(false);
});
