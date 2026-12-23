import { beforeEach, describe, expect, it, vi } from 'vitest';
import { seedInvitation } from '../../src/data/seed';
import type { InvitationConfig } from '../../src/types/invitation';

vi.mock('../../src/lib/supabase', () => ({ getSupabaseClient: vi.fn() }));

import { getSupabaseClient } from '../../src/lib/supabase';
import { LOCAL_KEY, cloneSeed, loadInvitation, resetInvitation, saveInvitation } from '../../src/lib/repo';

const mockedClient = vi.mocked(getSupabaseClient);

function makeUpdated(): InvitationConfig {
  const config = cloneSeed();
  config.event.honoreeName = 'Camila';
  return config;
}

beforeEach(() => {
  mockedClient.mockReset();
  mockedClient.mockReturnValue(null);
  window.localStorage.clear();
});

describe('repo with local persistence', () => {
  it('returns the seed when nothing is stored', async () => {
    const result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.config).toEqual(seedInvitation);
    expect(result.notice).toBeUndefined();
  });

  it('saves to localStorage and loads it back', async () => {
    const updated = makeUpdated();
    const saved = await saveInvitation(updated);
    expect(saved).toEqual({ source: 'local' });
    expect(JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? 'null')).toEqual(updated);

    const result = await loadInvitation();
    expect(result.source).toBe('local');
    expect(result.config.event.honoreeName).toBe('Camila');
  });

  it('falls back to seed with a notice when stored data is corrupt or invalid', async () => {
    window.localStorage.setItem(LOCAL_KEY, '{not json');
    let result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.notice).toBeDefined();

    const invalid = makeUpdated();
    invalid.event.honoreeName = '';
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(invalid));
    result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.config.event.honoreeName).toBe('Valentina');
    expect(result.notice).toContain('no son válidos');
  });

  it('resets persisted data to the seed', async () => {
    await saveInvitation(makeUpdated());
    const saved = await resetInvitation();
    expect(saved).toEqual({ source: 'local' });
    const result = await loadInvitation();
    expect(result.config.event.honoreeName).toBe('Valentina');
  });
});

describe('repo with shared Supabase persistence', () => {
  function mockSupabase(result: { data?: unknown; error?: unknown }) {
    const maybeSingle = vi.fn().mockResolvedValue({ data: result.data ?? null, error: result.error ?? null });
    const eq = vi.fn(() => ({ maybeSingle }));
    const select = vi.fn(() => ({ eq }));
    const upsert = vi.fn().mockResolvedValue({ error: result.error ?? null });
    const from = vi.fn(() => ({ select, upsert }));
    mockedClient.mockReturnValue({ from } as never);
    return { from, select, upsert };
  }

  it('loads a valid shared config', async () => {
    const shared = makeUpdated();
    const { from } = mockSupabase({ data: { data: shared } });
    const result = await loadInvitation();
    expect(from).toHaveBeenCalledWith('invitations');
    expect(result.source).toBe('supabase');
    expect(result.config.event.honoreeName).toBe('Camila');
  });

  it('returns seed when no shared row exists yet', async () => {
    mockSupabase({ data: null });
    const result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.config).toEqual(seedInvitation);
  });

  it('returns seed with notice when shared data is invalid or the request fails', async () => {
    mockSupabase({ data: { data: { broken: true } } });
    let result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.notice).toContain('no son válidos');

    mockSupabase({ error: { message: 'network down' } });
    result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.notice).toContain('No se pudieron cargar');
  });

  it('saves through Supabase upsert and surfaces errors', async () => {
    const { upsert, from } = mockSupabase({});
    const saved = await saveInvitation(makeUpdated());
    expect(saved).toEqual({ source: 'supabase' });
    expect(from).toHaveBeenCalledWith('invitations');
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'default', data: expect.objectContaining({ event: expect.any(Object) }) }),
      { onConflict: 'id' },
    );

    mockSupabase({ error: { message: 'denied' } });
    await expect(saveInvitation(makeUpdated())).rejects.toThrow('denied');
  });
});
