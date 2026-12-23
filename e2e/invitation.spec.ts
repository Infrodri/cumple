import { expect, test, type Page } from '@playwright/test';

const SECTION_ORDER = [
  'cover',
  'dedication',
  'family',
  'when',
  'where',
  'itinerary',
  'dresscode',
  'words',
  'gallery',
  'rsvp',
  'album',
  'gifts',
  'pass',
  'footer',
  'music',
];

async function openInvitation(page: Page) {
  await page.goto('/');
  const envelope = page.getByTestId('invitation-envelope');
  await expect(envelope).toBeVisible();
  await page.getByTestId('open-envelope').click();
  await expect(envelope).toHaveCount(0);
  await expect(page.locator('h1.inv-name')).toHaveText('Valentina');
}

test.describe('invitation view', () => {
  test('shows the envelope seal first and reveals the invitation after opening', async ({ page }) => {
    await page.goto('/');
    const envelope = page.getByTestId('invitation-envelope');
    await expect(envelope).toBeVisible();
    await expect(envelope).toContainText('Toca el sello para abrir tu invitación');
    const seal = page.getByTestId('open-envelope');
    await expect(seal).toHaveAccessibleName('Abrir invitación de Valentina');
    await expect(seal).toBeVisible();
    await seal.click();
    await expect(envelope).toHaveCount(0);
    await expect(page.locator('h1.inv-name')).toHaveText('Valentina');
  });

  test('renders cover and every configured section in order', async ({ page }) => {
    await openInvitation(page);
    const coverDate = page.getByTestId('cover-date');
    await expect(coverDate).toContainText('ABRIL');
    await expect(coverDate).toContainText('17');
    await expect(coverDate).toContainText('2027');
    await expect(page.locator('.inv-motive')).toHaveText('Mis 30 años');

    const sections = await page
      .locator('[data-section]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-section')));
    expect(sections).toEqual(SECTION_ORDER);

    await expect(page.locator('.inv-cover')).toHaveClass(/is-visible/);
  });

  test('continue scrolls down and music toggle plays the audio', async ({ page }) => {
    await openInvitation(page);
    const audio = page.getByTestId('music-audio');
    await expect(audio).toHaveAttribute('src', '/audio/music.wav');

    const toggle = page.getByTestId('music-toggle');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveAttribute('aria-label', 'Activar música');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(toggle).toHaveAttribute('aria-label', 'Silenciar música');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await page.getByTestId('continue-button').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  });

  test('countdown shows four units and ticks every second', async ({ page }) => {
    await openInvitation(page);
    const days = page.getByTestId('countdown-días');
    const hours = page.getByTestId('countdown-horas');
    const minutes = page.getByTestId('countdown-min');
    const seconds = page.getByTestId('countdown-seg');

    await expect(days).toHaveText(/^\d+$/);
    expect(Number(await days.textContent())).toBeGreaterThan(0);
    await expect(hours).toHaveText(/^\d{2}$/);
    await expect(minutes).toHaveText(/^\d{2}$/);
    const firstSeconds = await seconds.textContent();
    expect(firstSeconds).toMatch(/^\d{2}$/);
    await expect(seconds).not.toHaveText(firstSeconds ?? '', { timeout: 3000 });
  });

  test('shows when details with a Google Calendar link', async ({ page }) => {
    await openInvitation(page);
    const when = page.locator('[data-section="when"]');
    await expect(when).toContainText('sábado');
    await expect(when).toContainText('19:00 hrs');
    await expect(when).toContainText('17 de abril de 2027');

    const calendar = page.getByTestId('calendar-link');
    await expect(calendar).toHaveAttribute('target', '_blank');
    await expect(calendar).toHaveAttribute('rel', 'noopener noreferrer');
    const href = await calendar.getAttribute('href');
    expect(href).toContain('https://calendar.google.com/calendar/render?');
    expect(href).toContain('action=TEMPLATE');
    expect(href).toContain('text=Mis+30+a%C3%B1os+%C2%B7+Valentina');
    expect(href).toMatch(/dates=\d{8}T\d{6}Z%2F\d{8}T\d{6}Z/);
  });

  test('renders venues with embedded maps and directions links', async ({ page }) => {
    await openInvitation(page);
    await expect(page.locator('.inv-venue')).toHaveCount(2);

    const firstIframe = page.locator('iframe.inv-map').first();
    await expect(firstIframe).toHaveAttribute('title', 'Mapa de Parroquia de San Jacinto');
    await expect(firstIframe).toHaveAttribute('loading', 'lazy');
    const iframeSrc = await firstIframe.getAttribute('src');
    expect(iframeSrc).toContain('https://maps.google.com/maps?q=');
    expect(iframeSrc).toContain('output=embed');

    const directions = page.getByRole('link', { name: 'Cómo llegar a Parroquia de San Jacinto' });
    await expect(directions).toHaveAttribute('target', '_blank');
    await expect(directions).toHaveAttribute('rel', 'noopener noreferrer');
    expect(await directions.getAttribute('href')).toContain('https://maps.google.com/maps?q=');
  });

  test('gallery navigates with buttons, dots and keyboard', async ({ page }) => {
    await openInvitation(page);
    const counter = page.getByTestId('gallery-counter');
    const image = page.getByTestId('gallery-image');
    await expect(counter).toHaveText('01 / 04');
    await expect(image).toHaveAttribute('src', '/gallery/gallery-1.svg');

    await page.getByTestId('gallery-next').click();
    await expect(counter).toHaveText('02 / 04');
    await expect(image).toHaveAttribute('src', '/gallery/gallery-2.svg');

    await page.getByTestId('gallery-prev').click();
    await expect(counter).toHaveText('01 / 04');

    await page.locator('.inv-carousel').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(counter).toHaveText('04 / 04');
    await expect(image).toHaveAttribute('src', '/gallery/gallery-4.svg');

    await page.getByRole('tab', { name: 'Ir a la foto 3' }).click();
    await expect(counter).toHaveText('03 / 04');
  });

  test('gift table links out and bank details expand on toggle', async ({ page }) => {
    await openInvitation(page);
    const tableLink = page.getByTestId('gift-table-link');
    await expect(tableLink).toHaveAttribute(
      'href',
      'https://mesaderegalos.liverpool.com.mx/milistaderegalos/87654321',
    );
    await expect(tableLink).toHaveAttribute('rel', 'noopener noreferrer');

    const toggle = page.getByTestId('bank-toggle');
    const panel = page.getByTestId('bank-panel');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Banco de Ejemplo');
    await expect(panel).toContainText('0000 0000 0000 0000 00');
    await toggle.click();
    await expect(panel).toBeHidden();
  });

  test('shows album and access pass QR codes with the pass code', async ({ page }) => {
    await openInvitation(page);
    const albumQr = page.getByTestId('qr-album');
    await expect(albumQr).toBeVisible();
    await expect(albumQr).toHaveAttribute('role', 'img');
    await expect(albumQr).toHaveAttribute('aria-label', 'Código QR del álbum del evento');
    await expect(albumQr.locator('svg')).toHaveCount(1);
    await expect(page.getByTestId('album-link')).toHaveAttribute(
      'href',
      'https://photos.google.com/share/ejemplo-album-compartido',
    );

    const passQr = page.getByTestId('qr-pass');
    await expect(passQr).toBeVisible();
    await expect(passQr.locator('svg')).toHaveCount(1);
    await expect(page.getByTestId('pass-code')).toContainText('DEMO0001');
  });

  test('reveals sections while scrolling and does not link to /config', async ({ page }) => {
    await openInvitation(page);
    expect(await page.locator('a[href^="/config"]').count()).toBe(0);

    const footer = page.locator('[data-section="footer"]');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toHaveClass(/is-visible/);
  });

  test('respects reduced motion by revealing all sections immediately', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openInvitation(page);
    await expect(page.locator('[data-reveal]:not(.is-visible)')).toHaveCount(0);
  });

  for (const width of [360, 390, 430]) {
    test(`has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await openInvitation(page);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        innerWidth: window.innerWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.innerWidth);
      expect(metrics.clientWidth).toBe(metrics.innerWidth);
    });
  }
});
