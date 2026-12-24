import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeSection } from '../../src/components/config/ThemeSection';
import type { Mutate } from '../../src/components/config/sectionProps';
import { BURGUNDY_GOLD, IVORY_GOLD, THEME_TOKEN_KEYS } from '../../src/data/themePresets';
import { seedInvitation } from '../../src/data/seed';
import type { InvitationConfig } from '../../src/types/invitation';

afterEach(cleanup);

function Harness({ initial }: { initial: InvitationConfig }) {
  const [config, setConfig] = useState(initial);
  const mutate: Mutate = (fn) =>
    setConfig((previous) => {
      const draft = structuredClone(previous);
      fn(draft);
      return draft;
    });
  return (
    <>
      <ThemeSection config={config} mutate={mutate} errors={{}} />
      <output data-testid="theme-json">{JSON.stringify(config.theme)}</output>
    </>
  );
}

function readTheme(): InvitationConfig['theme'] {
  return JSON.parse(screen.getByTestId('theme-json').textContent ?? '{}') as InvitationConfig['theme'];
}

describe('ThemeSection', () => {
  it('renders grouped swatches and every token input', () => {
    render(<Harness initial={structuredClone(seedInvitation)} />);
    for (const token of THEME_TOKEN_KEYS) {
      expect(screen.getByTestId(`theme-token-${token}`)).toBeTruthy();
      expect(screen.getByTestId(`theme-token-item-${token}`)).toBeTruthy();
    }
    expect(screen.getByTestId('theme-tokens-reset')).toBeTruthy();
    expect(screen.getByText('Colores')).toBeTruthy();
    expect(screen.getByText('Tipografía')).toBeTruthy();
  });

  it('edits a color token, marks the palette custom and restores it with the reset button', () => {
    render(<Harness initial={structuredClone(seedInvitation)} />);
    const bg = screen.getByTestId('theme-token-bg') as HTMLInputElement;
    fireEvent.change(bg, { target: { value: '#123456' } });
    expect(readTheme().tokens.bg).toBe('#123456');
    expect(readTheme().preset).toBe('custom');

    fireEvent.click(screen.getByTestId('theme-tokens-reset'));
    const theme = readTheme();
    expect(theme.tokens.bg).toBe(IVORY_GOLD.bg);
    expect(theme.preset).toBe('ivory-gold');
  });

  it('restores the last named palette instead of falling back to ivory when the preset became custom', () => {
    const initial = structuredClone(seedInvitation);
    initial.theme.preset = 'burgundy-gold';
    initial.theme.tokens = { ...BURGUNDY_GOLD };
    render(<Harness initial={initial} />);

    const primary = screen.getByTestId('theme-token-primary') as HTMLInputElement;
    fireEvent.change(primary, { target: { value: '#123456' } });
    expect(readTheme().preset).toBe('custom');
    expect(readTheme().tokens.primary).toBe('#123456');

    fireEvent.click(screen.getByTestId('theme-tokens-reset'));
    const theme = readTheme();
    expect(theme.preset).toBe('burgundy-gold');
    expect(theme.tokens.primary).toBe(BURGUNDY_GOLD.primary);
  });

  it('keeps typography tokens when restoring the palette', () => {
    render(<Harness initial={structuredClone(seedInvitation)} />);
    const display = screen.getByTestId('theme-token-fontDisplay') as HTMLInputElement;
    fireEvent.change(display, { target: { value: '"Georgia", serif' } });
    expect(readTheme().typography).toBe('custom');

    fireEvent.click(screen.getByTestId('theme-tokens-reset'));
    const theme = readTheme();
    expect(theme.tokens.fontDisplay).toBe('"Georgia", serif');
    expect(theme.typography).toBe('custom');
  });
});
