import { seedInvitation } from '../data/seed';
import type { InvitationConfig, InvitationSource } from '../types/invitation';
import { isValidStoredConfig } from './validate';

export const LOCAL_KEY = 'cumple.invitation.v1';
export const API_PATH = '/api/invitation';

export type LoadResult = {
  config: InvitationConfig;
  source: InvitationSource;
  notice?: string;
  /** true cuando la API respondió con Postgres configurado. */
  shared: boolean;
};
export type SaveResult = { source: Exclude<InvitationSource, 'seed'> };
export type SaveOptions = { shared?: boolean };

export function cloneSeed(): InvitationConfig {
  return structuredClone(seedInvitation);
}

type LocalRead = { kind: 'empty' } | { kind: 'corrupt' } | { kind: 'data'; value: unknown };

function readLocalRaw(): LocalRead {
  try {
    const text = window.localStorage.getItem(LOCAL_KEY);
    if (!text) return { kind: 'empty' };
    return { kind: 'data', value: JSON.parse(text) as unknown };
  } catch {
    return { kind: 'corrupt' };
  }
}

function loadLocal(notice?: string): LoadResult {
  const local = readLocalRaw();
  if (local.kind === 'empty') return { config: cloneSeed(), source: 'seed', shared: false, ...(notice ? { notice } : {}) };
  if (local.kind === 'data' && isValidStoredConfig(local.value)) {
    return { config: local.value, source: 'local', shared: false, ...(notice ? { notice } : {}) };
  }
  return {
    config: cloneSeed(),
    source: 'seed',
    shared: false,
    notice:
      notice ??
      'Los datos guardados en este navegador no son válidos; se muestran los datos de ejemplo.',
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

type SharedLoad =
  | { kind: 'unconfigured' }
  | { kind: 'configured'; config: InvitationConfig | null; warning?: string }
  | { kind: 'error' };

async function fetchSharedConfig(): Promise<SharedLoad> {
  try {
    const res = await fetch(API_PATH, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    if (!res.ok) return { kind: 'error' };
    const body = (await res.json()) as unknown;
    if (!isRecord(body) || typeof body.configured !== 'boolean') return { kind: 'error' };
    if (!body.configured) return { kind: 'unconfigured' };
    if (body.config === null || body.config === undefined) {
      const warning = typeof body.warning === 'string' ? body.warning : undefined;
      return { kind: 'configured', config: null, ...(warning ? { warning } : {}) };
    }
    if (isValidStoredConfig(body.config)) return { kind: 'configured', config: body.config };
    return { kind: 'configured', config: null, warning: 'invalid_stored_config' };
  } catch {
    return { kind: 'error' };
  }
}

export async function loadInvitation(): Promise<LoadResult> {
  const shared = await fetchSharedConfig();

  if (shared.kind === 'unconfigured') return loadLocal();

  if (shared.kind === 'error') {
    const local = loadLocal();
    if (local.source === 'local') {
      return {
        ...local,
        notice: 'No se pudieron cargar los datos compartidos; se muestran los datos guardados en este navegador.',
      };
    }
    if (local.notice) return local;
    return {
      ...local,
      notice: 'No se pudieron cargar los datos compartidos; se muestran los datos de ejemplo.',
    };
  }

  if (shared.config === null) {
    return {
      config: cloneSeed(),
      source: 'seed',
      shared: true,
      ...(shared.warning === 'invalid_stored_config'
        ? { notice: 'Los datos guardados no son válidos; se muestran los datos de ejemplo.' }
        : {}),
    };
  }

  return { config: shared.config, source: 'postgres', shared: true };
}

function saveLocal(config: InvitationConfig): SaveResult {
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(config));
  return { source: 'local' };
}

export async function saveInvitation(
  config: InvitationConfig,
  options: SaveOptions = {},
): Promise<SaveResult> {
  let res: Response;
  try {
    res = await fetch(API_PATH, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ config }),
    });
  } catch {
    if (options.shared) {
      throw new Error('No se pudo conectar con el servidor para guardar los cambios.');
    }
    return saveLocal(config);
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  const record = isRecord(body) ? body : null;

  if (res.ok && record?.source === 'postgres') return { source: 'postgres' };

  if (res.status === 503 && record?.configured === false) return saveLocal(config);

  // La API no existe en este host (p. ej. preview estático): guardado local.
  if (!record && (res.ok || res.status === 404 || res.status === 405)) return saveLocal(config);

  if (record && typeof record.error === 'string' && record.error.trim()) {
    throw new Error(record.error);
  }

  if (!options.shared && (res.status === 404 || res.status === 405)) return saveLocal(config);

  throw new Error('No se pudieron guardar los cambios.');
}

export async function resetInvitation(options: SaveOptions = {}): Promise<SaveResult> {
  return saveInvitation(cloneSeed(), options);
}
