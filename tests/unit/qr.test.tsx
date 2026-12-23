import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { QRCode } from '../../src/components/ui/QRCode';

afterEach(cleanup);

describe('QRCode', () => {
  it('renders an accessible frame with an SVG QR', () => {
    render(<QRCode value="https://example.com/album" title="Código QR del álbum" testId="qr-album" />);
    const frame = screen.getByTestId('qr-album');
    expect(frame.getAttribute('role')).toBe('img');
    expect(frame.getAttribute('aria-label')).toBe('Código QR del álbum');
    expect(frame.querySelector('svg')).not.toBeNull();
  });
});
