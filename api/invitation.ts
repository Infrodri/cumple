import type { IncomingMessage, ServerResponse } from 'node:http';
import { isDatabaseConfigured } from '../server/db';
import { MAX_INVITATION_BYTES, readInvitation, writeInvitation } from '../server/invitations';
import { isValidStoredConfig } from '../src/lib/validate';

export type ApiRequest = IncomingMessage & { body?: unknown };

const MAX_BODY_BYTES = MAX_INVITATION_BYTES + 128 * 1024;

class PayloadTooLargeError extends Error {}

function sendJson(res: ServerResponse, status: number, payload: unknown, headers: Record<string, string> = {}): void {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(body);
}

function parseBodyText(text: string): unknown {
  if (!text.trim()) return undefined;
  return JSON.parse(text) as unknown;
}

async function readRawBody(req: ApiRequest): Promise<string> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : (chunk as Buffer);
    total += buffer.length;
    if (total > MAX_BODY_BYTES) throw new PayloadTooLargeError();
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function extractBody(req: ApiRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') return parseBodyText(req.body);
    if (Buffer.isBuffer(req.body)) return parseBodyText(req.body.toString('utf8'));
    return req.body;
  }
  return parseBodyText(await readRawBody(req));
}

export default async function handler(req: ApiRequest, res: ServerResponse): Promise<void> {
  const method = (req.method ?? 'GET').toUpperCase();

  if (method !== 'GET' && method !== 'PUT') {
    sendJson(res, 405, { error: 'Método no permitido.' }, { Allow: 'GET, PUT' });
    return;
  }

  if (!isDatabaseConfigured()) {
    if (method === 'GET') {
      sendJson(res, 200, { configured: false });
      return;
    }
    sendJson(res, 503, { configured: false, error: 'La base de datos no está configurada.' });
    return;
  }

  if (method === 'GET') {
    try {
      const result = await readInvitation();
      sendJson(res, 200, {
        configured: true,
        config: result.config,
        updatedAt: result.updatedAt,
        ...(result.warning ? { warning: result.warning } : {}),
      });
    } catch (error) {
      console.error('[api/invitation] GET failed', error);
      sendJson(res, 500, { configured: true, error: 'No se pudieron cargar los datos compartidos.' });
    }
    return;
  }

  let body: unknown;
  try {
    body = await extractBody(req);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      sendJson(res, 413, { configured: true, error: 'La invitación es demasiado grande para guardarse.' });
      return;
    }
    sendJson(res, 400, { configured: true, error: 'El cuerpo de la solicitud no es JSON válido.' });
    return;
  }

  const rawConfig =
    typeof body === 'object' && body !== null && !Array.isArray(body)
      ? (body as { config?: unknown }).config
      : undefined;

  if (rawConfig === undefined) {
    sendJson(res, 400, { configured: true, error: 'Falta el documento de la invitación.' });
    return;
  }

  let serialized: string;
  try {
    serialized = JSON.stringify(rawConfig);
  } catch {
    sendJson(res, 400, { configured: true, error: 'El documento de la invitación no se puede serializar.' });
    return;
  }

  if (Buffer.byteLength(serialized, 'utf8') > MAX_INVITATION_BYTES) {
    sendJson(res, 413, { configured: true, error: 'La invitación es demasiado grande para guardarse.' });
    return;
  }

  if (!isValidStoredConfig(rawConfig)) {
    sendJson(res, 400, { configured: true, error: 'La invitación tiene campos inválidos o incompletos.' });
    return;
  }

  try {
    const saved = await writeInvitation(rawConfig);
    sendJson(res, 200, { configured: true, updatedAt: saved.updatedAt, source: 'postgres' });
  } catch (error) {
    console.error('[api/invitation] PUT failed', error);
    sendJson(res, 500, { configured: true, error: 'No se pudieron guardar los cambios.' });
  }
}
