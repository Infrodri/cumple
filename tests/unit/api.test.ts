import type { ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cloneSeed } from '../../src/lib/repo';
import type { InvitationConfig } from '../../src/types/invitation';

vi.mock('../../server/db', () => ({ isDatabaseConfigured: vi.fn() }));

vi.mock('../../server/invitations', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../server/invitations')>();
  return { ...actual, readInvitation: vi.fn(), writeInvitation: vi.fn() };
});

import handler, { type ApiRequest } from '../../api/invitation';
import { isDatabaseConfigured } from '../../server/db';
import { MAX_INVITATION_BYTES, readInvitation, writeInvitation } from '../../server/invitations';

const mockedConfigured = vi.mocked(isDatabaseConfigured);
const mockedRead = vi.mocked(readInvitation);
const mockedWrite = vi.mocked(writeInvitation);

function makeRes() {
  const headers: Record<string, string> = {};
  let text = '';
  const res = {
    statusCode: 200,
    headersSent: false,
    setHeader(name: string, value: string | number | readonly string[]) {
      headers[name.toLowerCase()] = String(value);
    },
    end(chunk?: string) {
      if (chunk) text += chunk;
    },
  } as unknown as ServerResponse;
  return {
    res,
    headers,
    text: () => text,
    json: () => JSON.parse(text) as Record<string, unknown>,
  };
}

function makeReq(method: string, body?: unknown): ApiRequest {
  return { method, body } as unknown as ApiRequest;
}

function validConfig(): InvitationConfig {
  return cloneSeed();
}

beforeEach(() => {
  mockedConfigured.mockReset();
  mockedConfigured.mockReturnValue(false);
  mockedRead.mockReset();
  mockedWrite.mockReset();
});

describe('api /api/invitation', () => {
  it('reports configured:false on GET without DATABASE_URL', async () => {
    const { res, json } = makeRes();
    await handler(makeReq('GET'), res);
    expect(res.statusCode).toBe(200);
    expect(json()).toEqual({ configured: false });
  });

  it('returns 503 on PUT without DATABASE_URL', async () => {
    const { res, json } = makeRes();
    await handler(makeReq('PUT', { config: validConfig() }), res);
    expect(res.statusCode).toBe(503);
    expect(json()).toEqual({ configured: false, error: 'La base de datos no está configurada.' });
  });

  it('rejects unsupported methods with 405 and Allow header', async () => {
    const { res, json, headers } = makeRes();
    await handler(makeReq('DELETE'), res);
    expect(res.statusCode).toBe(405);
    expect(headers.allow).toBe('GET, PUT');
    expect(json().error).toBeDefined();
  });

  it('returns the shared config on GET when configured', async () => {
    mockedConfigured.mockReturnValue(true);
    const config = validConfig();
    mockedRead.mockResolvedValue({ config, updatedAt: '2026-12-23T12:00:00.000Z' });
    const { res, json, headers } = makeRes();
    await handler(makeReq('GET'), res);
    expect(res.statusCode).toBe(200);
    expect(headers['cache-control']).toBe('no-store');
    expect(json()).toEqual({
      configured: true,
      config,
      updatedAt: '2026-12-23T12:00:00.000Z',
    });
  });

  it('returns warning when the stored document is invalid', async () => {
    mockedConfigured.mockReturnValue(true);
    mockedRead.mockResolvedValue({
      config: null,
      updatedAt: '2026-12-23T12:00:00.000Z',
      warning: 'invalid_stored_config',
    });
    const { res, json } = makeRes();
    await handler(makeReq('GET'), res);
    expect(res.statusCode).toBe(200);
    expect(json()).toEqual({
      configured: true,
      config: null,
      updatedAt: '2026-12-23T12:00:00.000Z',
      warning: 'invalid_stored_config',
    });
  });

  it('returns a generic 500 when reading fails', async () => {
    mockedConfigured.mockReturnValue(true);
    mockedRead.mockRejectedValue(new Error('connection refused: secret'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { res, json, text } = makeRes();
    await handler(makeReq('GET'), res);
    expect(res.statusCode).toBe(500);
    expect(json()).toEqual({ configured: true, error: 'No se pudieron cargar los datos compartidos.' });
    expect(text()).not.toContain('secret');
    errorSpy.mockRestore();
  });

  it('saves a valid invitation with PUT', async () => {
    mockedConfigured.mockReturnValue(true);
    mockedWrite.mockResolvedValue({ updatedAt: '2026-12-23T13:00:00.000Z' });
    const config = validConfig();
    const { res, json } = makeRes();
    await handler(makeReq('PUT', { config }), res);
    expect(res.statusCode).toBe(200);
    expect(json()).toEqual({
      configured: true,
      updatedAt: '2026-12-23T13:00:00.000Z',
      source: 'postgres',
    });
    expect(mockedWrite).toHaveBeenCalledWith(config);
  });

  it('accepts a JSON string body and a raw request stream', async () => {
    mockedConfigured.mockReturnValue(true);
    mockedWrite.mockResolvedValue({ updatedAt: '2026-12-23T13:00:00.000Z' });
    const config = validConfig();

    const fromString = makeRes();
    await handler(makeReq('PUT', JSON.stringify({ config })), fromString.res);
    expect(fromString.res.statusCode).toBe(200);

    const stream = Readable.from([Buffer.from(JSON.stringify({ config }), 'utf8')]);
    const streamedReq = Object.assign(stream, { method: 'PUT' }) as unknown as ApiRequest;
    const fromStream = makeRes();
    await handler(streamedReq, fromStream.res);
    expect(fromStream.res.statusCode).toBe(200);
    expect(mockedWrite).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid configs, missing bodies and malformed JSON with 400', async () => {
    mockedConfigured.mockReturnValue(true);

    const invalidConfig = validConfig();
    invalidConfig.event.honoreeName = '';
    const invalid = makeRes();
    await handler(makeReq('PUT', { config: invalidConfig }), invalid.res);
    expect(invalid.res.statusCode).toBe(400);
    expect(invalid.json().error).toContain('inválidos');

    const missing = makeRes();
    await handler(makeReq('PUT', {}), missing.res);
    expect(missing.res.statusCode).toBe(400);

    const malformed = makeRes();
    await handler(makeReq('PUT', '{not json'), malformed.res);
    expect(malformed.res.statusCode).toBe(400);
    expect(malformed.json().error).toContain('JSON');

    expect(mockedWrite).not.toHaveBeenCalled();
  });

  it('rejects documents above the 4 MB budget with 413', async () => {
    mockedConfigured.mockReturnValue(true);
    const huge = validConfig();
    huge.event.coverMessage = 'x'.repeat(MAX_INVITATION_BYTES);
    const { res, json } = makeRes();
    await handler(makeReq('PUT', { config: huge }), res);
    expect(res.statusCode).toBe(413);
    expect(json().error).toContain('demasiado grande');
    expect(mockedWrite).not.toHaveBeenCalled();
  });

  it('returns a generic 500 when saving fails', async () => {
    mockedConfigured.mockReturnValue(true);
    mockedWrite.mockRejectedValue(new Error('unique constraint secret details'));
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { res, json, text } = makeRes();
    await handler(makeReq('PUT', { config: validConfig() }), res);
    expect(res.statusCode).toBe(500);
    expect(json()).toEqual({ configured: true, error: 'No se pudieron guardar los cambios.' });
    expect(text()).not.toContain('secret');
    errorSpy.mockRestore();
  });
});
