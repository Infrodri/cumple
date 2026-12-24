import type { Prisma } from '@prisma/client';
import { isValidStoredConfig } from '../src/lib/validate';
import type { InvitationConfig } from '../src/types/invitation';
import { getPrisma } from './db';

export const INVITATION_ID = 'default';
// Margen bajo el límite de 4.5 MB de Vercel para el body completo.
export const MAX_INVITATION_BYTES = 4 * 1024 * 1024;

export type ReadInvitationResult = {
  config: InvitationConfig | null;
  updatedAt: string | null;
  warning?: 'invalid_stored_config';
};

export type WriteInvitationResult = { updatedAt: string };

export function serializeConfig(config: InvitationConfig): string {
  return JSON.stringify(config);
}

function toJson(config: InvitationConfig): Prisma.InputJsonValue {
  return JSON.parse(serializeConfig(config)) as Prisma.InputJsonValue;
}

function metadata(config: InvitationConfig) {
  // Los datetime con formato "YYYY-MM-DDTHH:mm[:ss]" (sin offset) son hora de
  // pared del evento. Se interpretan como UTC para que la columna metadata sea
  // igual en local y en Vercel sin importar la zona horaria del servidor.
  const raw = config.event.dateTime;
  const wallClock = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(raw) ? `${raw}Z` : raw;
  const eventDateTime = new Date(wallClock);
  if (!Number.isFinite(eventDateTime.getTime())) {
    throw new Error('La fecha del evento no es válida.');
  }
  return {
    honoreeName: config.event.honoreeName,
    motive: config.event.motive,
    eventType: config.event.eventType ?? null,
    eventDateTime,
  };
}

export async function readInvitation(): Promise<ReadInvitationResult> {
  const prisma = getPrisma();
  const row = await prisma.invitation.findUnique({ where: { id: INVITATION_ID } });
  if (!row) return { config: null, updatedAt: null };
  const updatedAt = row.updatedAt.toISOString();
  if (!isValidStoredConfig(row.data)) {
    return { config: null, updatedAt, warning: 'invalid_stored_config' };
  }
  return { config: row.data, updatedAt };
}

export async function writeInvitation(config: InvitationConfig): Promise<WriteInvitationResult> {
  const prisma = getPrisma();
  const data = toJson(config);
  const meta = metadata(config);
  const row = await prisma.invitation.upsert({
    where: { id: INVITATION_ID },
    create: { id: INVITATION_ID, data, ...meta },
    update: { data, ...meta },
  });
  return { updatedAt: row.updatedAt.toISOString() };
}
