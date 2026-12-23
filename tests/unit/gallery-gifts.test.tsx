import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Gallery } from '../../src/components/invitation/Gallery';
import { Gifts } from '../../src/components/invitation/Gifts';
import { seedInvitation } from '../../src/data/seed';

afterEach(cleanup);

describe('Gallery', () => {
  it('navigates with buttons and wraps around', () => {
    render(<Gallery items={seedInvitation.gallery} />);
    expect(screen.getByTestId('gallery-counter').textContent).toBe('01 / 04');
    expect(screen.getByTestId('gallery-image').getAttribute('src')).toBe('/gallery/gallery-1.svg');

    fireEvent.click(screen.getByTestId('gallery-next'));
    expect(screen.getByTestId('gallery-counter').textContent).toBe('02 / 04');

    fireEvent.click(screen.getByTestId('gallery-prev'));
    fireEvent.click(screen.getByTestId('gallery-prev'));
    expect(screen.getByTestId('gallery-counter').textContent).toBe('04 / 04');
  });

  it('navigates with arrow keys', () => {
    render(<Gallery items={seedInvitation.gallery} />);
    const region = screen.getByRole('region', { name: 'Galería de fotos' });
    fireEvent.keyDown(region, { key: 'ArrowRight' });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('02 / 04');
    fireEvent.keyDown(region, { key: 'ArrowLeft' });
    expect(screen.getByTestId('gallery-counter').textContent).toBe('01 / 04');
  });

  it('renders nothing for an empty gallery', () => {
    const { container } = render(<Gallery items={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

describe('Gifts', () => {
  it('keeps bank details hidden until toggled', () => {
    render(<Gifts gifts={seedInvitation.gifts} />);
    const toggle = screen.getByTestId('bank-toggle');
    const panel = screen.getByTestId('bank-panel');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hasAttribute('hidden')).toBe(true);
    expect(within(panel).queryByText('Banco de Ejemplo')).not.toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hasAttribute('hidden')).toBe(false);

    fireEvent.click(toggle);
    expect(panel.hasAttribute('hidden')).toBe(true);
  });

  it('renders the gift table link with safe external attributes', () => {
    render(<Gifts gifts={seedInvitation.gifts} />);
    const link = screen.getByTestId('gift-table-link');
    expect(link.getAttribute('href')).toBe(seedInvitation.gifts.table!.url);
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
