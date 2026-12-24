import { expect, test, type Page } from '@playwright/test';

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function openDesktopConfig(page: Page) {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/config');
  await expect(page.getByTestId('phone-preview')).toBeVisible();
  await expect(page.getByTestId('save-button')).toBeVisible();
}

test.describe('invitation builder', () => {
  test('shows the two-column builder with a live phone preview on desktop', async ({ page }) => {
    await openDesktopConfig(page);
    await expect(page.locator('.bld-title')).toHaveText('Diseña tu invitación');
    await expect(page.getByTestId('view-invitation-link')).toHaveAttribute('href', '/');

    const preview = page.getByTestId('phone-preview');
    const screen = page.getByTestId('phone-screen');
    await expect(preview).toContainText('Vista previa en vivo');
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();
    await expect(preview).toContainText('Cada invitado verá su propio nombre aquí');
    await expect(preview).toContainText('Vista previa · La invitación final puede variar ligeramente.');

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
  });

  test('design pickers update the live preview and show the selected check badge', async ({ page }) => {
    await openDesktopConfig(page);
    const screen = page.getByTestId('phone-screen');
    const invRoot = screen.locator('.inv-root');

    const editorial = page.getByTestId('template-editorial');
    await editorial.scrollIntoViewIfNeeded();
    await expect(page.getByTestId('template-clasica')).toHaveAttribute('aria-checked', 'true');
    await editorial.click();
    await expect(editorial).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('template-clasica')).toHaveAttribute('aria-checked', 'false');
    await expect(invRoot).toHaveAttribute('data-template', 'editorial');

    const burgundy = page.getByTestId('palette-burgundy-gold');
    await burgundy.scrollIntoViewIfNeeded();
    await burgundy.click();
    await expect(burgundy).toHaveAttribute('aria-checked', 'true');
    await expect
      .poll(() => invRoot.evaluate((el) => getComputedStyle(el).getPropertyValue('--inv-bg').trim()))
      .toBe('#1A0B12');

    const typography = page.getByTestId('typography-editorial');
    await typography.scrollIntoViewIfNeeded();
    await typography.click();
    await expect(typography).toHaveAttribute('aria-checked', 'true');
    await expect
      .poll(() => invRoot.evaluate((el) => getComputedStyle(el).getPropertyValue('--inv-font-display').trim()))
      .toContain('Playfair Display');

    // Switching palette keeps the chosen typography.
    const sage = page.getByTestId('palette-sage-gold');
    await sage.scrollIntoViewIfNeeded();
    await sage.click();
    await expect(sage).toHaveAttribute('aria-checked', 'true');
    await expect
      .poll(() => invRoot.evaluate((el) => getComputedStyle(el).getPropertyValue('--inv-font-display').trim()))
      .toContain('Playfair Display');

    const paper = page.getByTestId('paper-puntos');
    await paper.scrollIntoViewIfNeeded();
    await paper.click();
    await expect(paper).toHaveAttribute('aria-checked', 'true');
    await expect(invRoot).toHaveAttribute('data-paper', 'puntos');

    const sinSobre = page.getByTestId('envelope-sin-sobre');
    await sinSobre.scrollIntoViewIfNeeded();
    await sinSobre.click();
    await expect(sinSobre).toHaveAttribute('aria-checked', 'true');
    await expect(screen.getByTestId('preview-envelope')).toHaveCount(0);
    await expect(page.getByTestId('replay-envelope')).toHaveCount(0);

    const conSobre = page.getByTestId('envelope-con-sobre');
    await conSobre.scrollIntoViewIfNeeded();
    await conSobre.click();
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();
    await expect(page.getByTestId('replay-envelope')).toBeVisible();

    // Custom colors mark the palette as custom and repaint the preview.
    await page.getByTestId('color-bg').scrollIntoViewIfNeeded();
    await page.getByTestId('color-bg').fill('#fdf0dd');
    await expect(page.locator('.bld-badge')).toHaveText('Personalizada');
    await expect(page.locator('.bld-picker--palettes [aria-checked="true"]')).toHaveCount(0);
    await expect
      .poll(() => invRoot.evaluate((el) => getComputedStyle(el).getPropertyValue('--inv-bg').trim()))
      .toBe('#FDF0DD');
  });

  test('shows the empty preview state when the essentials are missing', async ({ page }) => {
    await openDesktopConfig(page);
    const empty = page.getByTestId('preview-empty');
    const screen = page.getByTestId('phone-screen');
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();

    await page.getByTestId('event-name').fill('');
    await expect(empty).toBeVisible();
    await expect(empty).toContainText('Completa los detalles del evento');
    await expect(empty).toContainText('El nombre del evento');
    await expect(screen.locator('.inv-root')).toHaveCount(0);

    await page.getByTestId('event-name').fill('Sofía');
    await expect(empty).toHaveCount(0);
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();

    await page.getByTestId('event-motive').fill('');
    await expect(empty).toContainText('El título de la invitación');

    await page.getByTestId('event-motive').fill('Mis XV');
    await expect(empty).toHaveCount(0);

    await page.getByTestId('event-date').fill('');
    await expect(empty).toContainText('La fecha del evento');
  });

  test('replays the envelope opening inside the preview', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openDesktopConfig(page);
    const screen = page.getByTestId('phone-screen');
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();

    await screen.getByTestId('preview-open-envelope').click();
    await expect(screen.getByTestId('preview-envelope')).toHaveCount(0);
    await expect(page.getByTestId('replay-envelope')).toBeVisible();

    await page.getByTestId('replay-envelope').click();
    await expect(screen.getByTestId('preview-envelope')).toBeVisible();
  });

  test('guides through the three steps and returns to the full builder', async ({ page }) => {
    await openDesktopConfig(page);
    await page.getByTestId('start-guided').click();
    const guide = page.getByTestId('guided-mode');
    await expect(guide).toBeVisible();
    await expect(guide).toContainText('Paso 1 de 3');
    await expect(guide.getByTestId('event-name')).toBeVisible();
    await expect(page.getByTestId('event-cover-message')).toHaveCount(0);

    await page.getByTestId('guide-next').click();
    await expect(guide).toContainText('Paso 2 de 3');
    await expect(guide.getByTestId('template-editorial')).toBeVisible();

    await page.getByTestId('guide-next').click();
    await expect(guide).toContainText('Paso 3 de 3');
    await expect(guide.getByTestId('cover-photo-uploader')).toBeVisible();

    await page.getByTestId('guide-back').click();
    await expect(guide).toContainText('Paso 2 de 3');
    await page.getByTestId('guide-next').click();
    await page.getByTestId('guide-next').click();
    await expect(guide).toHaveCount(0);
    await expect(page.getByTestId('event-cover-message')).toBeVisible();
    await expect(page.getByTestId('advanced-details')).toBeVisible();

    await page.getByTestId('start-guided').click();
    await expect(page.getByTestId('guided-mode')).toBeVisible();
    await page.getByTestId('guide-exit').click();
    await expect(page.getByTestId('guided-mode')).toHaveCount(0);
    await expect(page.getByTestId('event-cover-message')).toBeVisible();
  });

  test('toggles the optional venue address and syncs the map query on save', async ({ page }) => {
    await openDesktopConfig(page);
    const toggle = page.getByTestId('place-address-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByTestId('place-address')).toHaveValue('Plaza San Jacinto 18-bis, San Ángel, CDMX');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('place-address')).toHaveCount(0);

    await toggle.click();
    await page.getByTestId('place-address').fill('Av. Reforma 1, CDMX');
    await page.getByTestId('place-name').fill('Salón Real');

    await page.getByTestId('event-name').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('phone-preview')).toContainText('Salón Real');

    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');

    const stored = await page.evaluate(() => {
      const raw = window.localStorage.getItem('cumple.invitation.v1');
      return raw ? (JSON.parse(raw) as { venues: Array<{ name: string; address: string; mapQuery: string }> }).venues[0] : null;
    });
    expect(stored).not.toBeNull();
    expect(stored?.name).toBe('Salón Real');
    expect(stored?.address).toBe('Av. Reforma 1, CDMX');
    expect(stored?.mapQuery).toBe('Salón Real, Av. Reforma 1, CDMX');
  });

  test('uploads, lists, reflects and removes cover photos', async ({ page }) => {
    await openDesktopConfig(page);
    const uploader = page.getByTestId('cover-photo-uploader');
    await expect(page.getByTestId('cover-photo-count')).toHaveText('0/10');

    await page.getByTestId('cover-photo-input').setInputFiles([
      { name: 'fiesta.png', mimeType: 'image/png', buffer: PNG_1X1 },
    ]);
    await expect(page.getByTestId('cover-photo-count')).toHaveText('1/10');
    await expect(uploader.locator('img')).toHaveCount(1);
    await expect(uploader.locator('img')).toHaveAttribute('alt', 'Foto de portada: fiesta');
    await expect(uploader.locator('img')).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
    await expect(page.getByTestId('phone-screen').locator('.inv-cover-photo-img')).toHaveCount(1);

    await page.getByTestId('cover-photo-remove-0').click();
    await expect(page.getByTestId('cover-photo-count')).toHaveText('0/10');
    await expect(uploader.locator('img')).toHaveCount(0);

    await page.getByTestId('cover-photo-input').setInputFiles([
      { name: 'notas.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') },
    ]);
    await expect(page.getByTestId('cover-photo-error')).toContainText('El archivo no es una imagen');
    await expect(page.getByTestId('cover-photo-count')).toHaveText('0/10');
  });

  test('shows inline errors and opens the advanced sections when saving is blocked', async ({ page }) => {
    await openDesktopConfig(page);
    await page.getByTestId('event-motive').fill('');
    await page.getByTestId('save-button').click();

    await expect(page.getByTestId('save-status')).toContainText('Revisa los campos marcados');
    await expect(page.getByTestId('errors-summary')).toContainText('event.motive');
    await expect(page.getByTestId('event-motive')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByTestId('advanced-details')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => window.localStorage.getItem('cumple.invitation.v1'))).toBeNull();
  });

  test('focuses the offending field from a clicked error summary entry', async ({ page }) => {
    await openDesktopConfig(page);
    await page.getByTestId('advanced-toggle').scrollIntoViewIfNeeded();
    await page.getByTestId('advanced-toggle').click();
    const albumUrl = page.getByTestId('album-url');
    await albumUrl.scrollIntoViewIfNeeded();
    await albumUrl.fill('no-es-un-link');

    await page.getByTestId('save-button').click();
    const summary = page.getByTestId('errors-summary');
    await expect(summary).toContainText('album.url');

    await page.getByTestId('advanced-toggle').scrollIntoViewIfNeeded();
    await page.getByTestId('advanced-toggle').click();
    await expect(page.getByTestId('advanced-details')).not.toHaveAttribute('open', '');

    await page.getByTestId('error-link-album.url').click();
    await expect(page.getByTestId('advanced-details')).toHaveAttribute('open', '');
    await expect(albumUrl).toBeFocused();
    await expect(albumUrl).toHaveAttribute('aria-invalid', 'true');
  });

  test('restores the active palette with the theme reset button', async ({ page }) => {
    await openDesktopConfig(page);
    const burgundy = page.getByTestId('palette-burgundy-gold');
    await burgundy.scrollIntoViewIfNeeded();
    await burgundy.click();
    await expect(burgundy).toHaveAttribute('aria-checked', 'true');

    await page.getByTestId('advanced-toggle').scrollIntoViewIfNeeded();
    await page.getByTestId('advanced-toggle').click();
    const primary = page.getByTestId('theme-token-primary');
    await primary.scrollIntoViewIfNeeded();
    await expect(primary).toHaveValue('#7B1E3A');

    await primary.fill('#123456');
    const swatch = page.getByTestId('theme-token-item-primary').locator('.cfg-token-swatch');
    await expect(swatch).toHaveCSS('background-color', 'rgb(18, 52, 86)');

    await page.getByTestId('theme-tokens-reset').click();
    await expect(primary).toHaveValue('#7B1E3A');
    await expect(burgundy).toHaveAttribute('aria-checked', 'true');
    await expect(swatch).toHaveCSS('background-color', 'rgb(123, 30, 58)');
  });

  test('saving "Sin sobre" opens the public invitation without the envelope', async ({ page }) => {
    await openDesktopConfig(page);
    const sinSobre = page.getByTestId('envelope-sin-sobre');
    await sinSobre.scrollIntoViewIfNeeded();
    await sinSobre.click();
    await page.getByTestId('event-name').scrollIntoViewIfNeeded();
    await page.getByTestId('save-button').click();
    await expect(page.getByTestId('save-status')).toContainText('Cambios guardados');

    await page.getByTestId('view-invitation-link').click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('invitation-envelope')).toHaveCount(0);
    await expect(page.locator('h1.inv-name')).toHaveText('Valentina');
  });

  test('opens the preview sheet on mobile and closes it with Escape and the close button', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/config');
    await expect(page.getByTestId('save-button')).toBeVisible();
    await expect(page.getByTestId('phone-preview')).toHaveCount(0);

    const open = page.getByTestId('open-preview');
    await expect(open).toBeVisible();
    await open.click();
    const sheet = page.getByTestId('preview-sheet');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByTestId('phone-preview')).toBeVisible();
    await expect(sheet.getByTestId('preview-envelope')).toBeVisible();
    await expect(sheet.getByTestId('close-preview')).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(open).toBeFocused();

    await open.click();
    await expect(sheet).toBeVisible();
    await sheet.getByTestId('close-preview').click();
    await expect(sheet).toHaveCount(0);

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
  });
});
