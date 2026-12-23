import { expect, test, type Page } from '@playwright/test';

async function openConfig(page: Page) {
  await page.goto('/config');
  await expect(page.getByTestId('save-button')).toBeVisible();
}

async function openAdvanced(page: Page) {
  const toggle = page.getByTestId('advanced-toggle');
  await toggle.scrollIntoViewIfNeeded();
  await toggle.click();
  await expect(page.getByTestId('advanced-details')).toHaveAttribute('open', '');
  await expect(page.getByTestId('section-album')).toBeVisible();
}

test.describe('configuration view', () => {
  test('loads the seed data with local-only notice', async ({ page }) => {
    await openConfig(page);
    await expect(page.getByTestId('data-source')).toContainText('datos de ejemplo');
    await expect(page.getByTestId('local-only-notice')).toBeVisible();
    await expect(page.getByTestId('event-name')).toHaveValue('Valentina');
    await expect(page.getByTestId('save-button')).toBeVisible();
    await expect(page.getByTestId('reset-confirm')).toHaveCount(0);
  });

  test('edits the honoree name, saves locally and reflects it on the invitation', async ({ page }) => {
    await openConfig(page);
    await page.getByTestId('event-name').fill('Camila');
    await expect(page.getByTestId('dirty-indicator')).toBeVisible();

    await page.getByTestId('save-button').click();
    const status = page.getByTestId('save-status');
    await expect(status).toContainText('Cambios guardados en este navegador');
    await expect(page.getByTestId('data-source')).toContainText('guardado en este navegador');
    await expect(page.getByTestId('dirty-indicator')).toHaveCount(0);

    await page.getByTestId('view-invitation-link').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1.inv-name')).toHaveText('Camila');
    await expect(page.locator('.inv-footer')).toContainText('Con cariño, Camila');
  });

  test('adds and removes family entries and hides the section when empty', async ({ page }) => {
    await openConfig(page);
    await openAdvanced(page);
    await page.getByTestId('add-padrino').click();
    await page.getByTestId('padrino-1-name').fill('Familia Pérez');
    await page.getByTestId('add-parent').click();
    await page.getByTestId('parent-2-role').fill('Tía');
    await page.getByTestId('parent-2-name').fill('Lucía Gómez');

    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');

    await page.goto('/');
    const family = page.locator('[data-section="family"]');
    await expect(family).toBeVisible();
    await expect(family).toContainText('Familia Castillo Mendoza');
    await expect(family).toContainText('Familia Pérez');
    await expect(family).toContainText('Lucía Gómez');

    await openConfig(page);
    await openAdvanced(page);
    await page.getByTestId('remove-padrino-0').click();
    await page.getByTestId('remove-padrino-0').click();
    await page.getByTestId('remove-parent-0').click();
    await page.getByTestId('remove-parent-0').click();
    await page.getByTestId('remove-parent-0').click();
    await expect(page.getByTestId('padrinos-list').locator('.cfg-list-row')).toHaveCount(0);
    await expect(page.getByTestId('parents-list').locator('.cfg-list-row')).toHaveCount(0);

    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');
    await page.goto('/');
    await expect(page.locator('h1.inv-name')).toBeVisible();
    await expect(page.locator('[data-section="family"]')).toHaveCount(0);
  });

  test('blocks save on an invalid album URL with inline and summary errors', async ({ page }) => {
    await openConfig(page);
    await openAdvanced(page);
    const albumUrl = page.getByTestId('album-url');
    await albumUrl.fill('esto no es un link');

    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Revisa los campos marcados');
    await expect(page.getByTestId('errors-summary')).toBeVisible();
    await expect(page.getByTestId('errors-summary')).toContainText('album.url');
    await expect(albumUrl).toHaveAttribute('aria-invalid', 'true');
    const inlineError = page.getByTestId('section-album').locator('.field-error');
    await expect(inlineError).toContainText('Debe ser un link válido');
    await expect(page.getByTestId('data-source')).toContainText('datos de ejemplo');

    expect(await page.evaluate(() => window.localStorage.getItem('cumple.invitation.v1'))).toBeNull();

    await albumUrl.fill('https://photos.google.com/share/album-real');
    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');
    await expect(page.getByTestId('errors-summary')).toHaveCount(0);
    await expect(albumUrl).not.toHaveAttribute('aria-invalid', 'true');

    await page.goto('/');
    await expect(page.getByTestId('album-link')).toHaveAttribute(
      'href',
      'https://photos.google.com/share/album-real',
    );
    await expect(page.locator('[data-section="album"]')).toContainText('Código QR');
  });

  test('exports JSON and imports it back into the form', async ({ page }, testInfo) => {
    await openConfig(page);
    await page.getByTestId('event-name').fill('Renata');
    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');

    const downloadPromise = page.waitForEvent('download');
    await page.getByTestId('export-button').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('invitacion-datos.json');
    const exportPath = testInfo.outputPath('invitacion-datos.json');
    await download.saveAs(exportPath);

    await page.getByTestId('event-name').fill('Otro nombre');
    await page.getByTestId('import-input').setInputFiles(exportPath);
    await expect(page.getByTestId('event-name')).toHaveValue('Renata');
    await expect(page.getByTestId('dirty-indicator')).toBeVisible();

    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');
    await page.goto('/');
    await expect(page.locator('h1.inv-name')).toHaveText('Renata');
  });

  test('rejects malformed import files with an error and keeps current data', async ({ page }) => {
    await openConfig(page);
    await page.getByTestId('import-input').setInputFiles({
      name: 'roto.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ no es json'),
    });
    await expect(page.getByTestId('import-error')).toContainText('No se pudo leer el archivo JSON');
    await expect(page.getByTestId('event-name')).toHaveValue('Valentina');

    await page.getByTestId('import-input').setInputFiles({
      name: 'forma.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ hola: 'mundo' })),
    });
    await expect(page.getByTestId('import-error')).toContainText('no tiene el formato de datos esperado');
    await expect(page.getByTestId('event-name')).toHaveValue('Valentina');
  });

  test('reset asks for confirmation and restores seed data', async ({ page }) => {
    await openConfig(page);
    await page.getByTestId('event-name').fill('Temporal');
    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');

    await page.getByTestId('reset-button').click();
    await expect(page.getByTestId('reset-confirm')).toBeVisible();
    await page.getByTestId('reset-cancel').click();
    await expect(page.getByTestId('reset-confirm')).toHaveCount(0);
    await expect(page.getByTestId('event-name')).toHaveValue('Temporal');

    await page.getByTestId('reset-button').click();
    await page.getByTestId('reset-confirm').click();
    await expect(page.getByTestId('save-status')).toContainText('Datos de ejemplo restablecidos');
    await expect(page.getByTestId('event-name')).toHaveValue('Valentina');

    await page.goto('/');
    await expect(page.locator('h1.inv-name')).toHaveText('Valentina');
  });

  test('does not overflow on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openConfig(page);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
  });
});
