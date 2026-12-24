import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { seedInvitation } from '../../src/data/seed';
import type { InvitationConfig } from '../../src/types/invitation';
import { API_PATH, LOCAL_KEY, cloneSeed, loadInvitation, resetInvitation, saveInvitation } from '../../src/lib/repo';

function makeUpdated(): InvitationConfig {
  const config = cloneSeed();
  config.event.honoreeName = 'Camila';
  return config;
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function mockFetchOnce(response: unknown, options?: { textError?: boolean }) {
  const fetchMock = vi.fn().mockResolvedValueOnce(
    options?.textError
      ? {
          ok: true,
          status: 200,
          json: async () => {
            throw new SyntaxError('Unexpected token <');
          },
        }
      : response,
  );
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('repo with local fallback (API unconfigured)', () => {
  it('returns the seed when the API has no database and localStorage is empty', async () => {
    const fetchMock = mockFetchOnce(jsonResponse({ configured: false }));
    const result = await loadInvitation();
    expect(fetchMock).toHaveBeenCalledWith(
      API_PATH,
      expect.objectContaining({ method: 'GET', cache: 'no-store' }),
    );
    expect(result.source).toBe('seed');
    expect(result.shared).toBe(false);
    expect(result.config).toEqual(seedInvitation);
    expect(result.notice).toBeUndefined();
  });

  it('saves to localStorage through the unconfigured API and loads it back', async () => {
    const updated = makeUpdated();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ configured: false, error: 'La base de datos no está configurada.' }, 503))
      .mockResolvedValueOnce(jsonResponse({ configured: false }));
    vi.stubGlobal('fetch', fetchMock);

    const saved = await saveInvitation(updated);
    expect(saved).toEqual({ source: 'local' });
    expect(JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? 'null')).toEqual(updated);
    expect(fetchMock).toHaveBeenLastCalledWith(
      API_PATH,
      expect.objectContaining({ method: 'PUT' }),
    );

    const result = await loadInvitation();
    expect(result.source).toBe('local');
    expect(result.shared).toBe(false);
    expect(result.config.event.honoreeName).toBe('Camila');
  });

  it('falls back to seed with a notice when stored data is corrupt or invalid', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation(async () => jsonResponse({ configured: false })));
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
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(async () => jsonResponse({ configured: false, error: 'sin base' }, 503)),
    );
    await saveInvitation(makeUpdated());
    const saved = await resetInvitation();
    expect(saved).toEqual({ source: 'local' });
    const result = await loadInvitation();
    expect(result.config.event.honoreeName).toBe('Valentina');
  });

  it('falls back to local when the API is missing (static preview returns HTML)', async () => {
    mockFetchOnce(jsonResponse('', 200), { textError: true });
    const result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.shared).toBe(false);
    expect(result.notice).toContain('No se pudieron cargar los datos compartidos');
  });
});

describe('repo with shared Postgres persistence', () => {
  it('loads a valid shared config', async () => {
    const shared = makeUpdated();
    const fetchMock = mockFetchOnce(jsonResponse({ configured: true, config: shared, updatedAt: '2026-12-23T12:00:00.000Z' }));
    const result = await loadInvitation();
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(result.source).toBe('postgres');
    expect(result.shared).toBe(true);
    expect(result.config.event.honoreeName).toBe('Camila');
  });

  it('returns seed (shared) when the database has no row yet', async () => {
    mockFetchOnce(jsonResponse({ configured: true, config: null, updatedAt: null }));
    const result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.shared).toBe(true);
    expect(result.config).toEqual(seedInvitation);
    expect(result.notice).toBeUndefined();
  });

  it('returns seed with a notice when the shared document is invalid or the API fails', async () => {
    mockFetchOnce(jsonResponse({ configured: true, config: null, warning: 'invalid_stored_config' }));
    let result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.shared).toBe(true);
    expect(result.notice).toContain('no son válidos');

    mockFetchOnce(jsonResponse({ configured: true, error: 'boom' }, 500));
    result = await loadInvitation();
    expect(result.source).toBe('seed');
    expect(result.shared).toBe(false);
    expect(result.notice).toContain('No se pudieron cargar');
  });

  it('keeps local data when the shared API fails to respond', async () => {
    const local = makeUpdated();
    local.event.honoreeName = 'Local';
    window.localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
    mockFetchOnce(jsonResponse({ configured: true, error: 'boom' }, 500));
    const result = await loadInvitation();
    expect(result.source).toBe('local');
    expect(result.config.event.honoreeName).toBe('Local');
    expect(result.notice).toContain('datos guardados en este navegador');
  });

  it('saves through PUT and reports postgres source', async () => {
    const updated = makeUpdated();
    const fetchMock = mockFetchOnce(
      jsonResponse({ configured: true, updatedAt: '2026-12-23T12:00:00.000Z', source: 'postgres' }),
    );
    const saved = await saveInvitation(updated, { shared: true });
    expect(saved).toEqual({ source: 'postgres' });
    expect(fetchMock).toHaveBeenCalledWith(
      API_PATH,
      expect.objectContaining({
        method: 'PUT',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ config: updated }),
      }),
    );
  });

  it('surfaces server validation and size errors instead of saving locally', async () => {
    mockFetchOnce(jsonResponse({ configured: true, error: 'La invitación tiene campos inválidos o incompletos.' }, 400));
    await expect(saveInvitation(makeUpdated(), { shared: true })).rejects.toThrow('campos inválidos');

    mockFetchOnce(jsonResponse({ configured: true, error: 'La invitación es demasiado grande para guardarse.' }, 413));
    await expect(saveInvitation(makeUpdated(), { shared: true })).rejects.toThrow('demasiado grande');
    expect(window.localStorage.getItem(LOCAL_KEY)).toBeNull();
  });

  it('throws a clear error when the shared server is unreachable during save', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(saveInvitation(makeUpdated(), { shared: true })).rejects.toThrow('No se pudo conectar con el servidor');
  });

  it('resets through PUT with the seed document', async () => {
    const fetchMock = mockFetchOnce(jsonResponse({ configured: true, updatedAt: null, source: 'postgres' }));
    const saved = await resetInvitation({ shared: true });
    expect(saved).toEqual({ source: 'postgres' });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string) as { config: InvitationConfig };
    expect(body.config).toEqual(seedInvitation);
  });
});
