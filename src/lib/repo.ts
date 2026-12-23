import { seedInvitation } from '../data/seed';
import type { InvitationConfig, InvitationSource } from '../types/invitation';
import { getSupabaseClient } from './supabase';
import { isValidStoredConfig } from './validate';

export const LOCAL_KEY = 'cumple.invitation.v1';
const TABLE = 'invitations';
const ROW_ID = 'default';

export type LoadResult = { config: InvitationConfig; source: InvitationSource; notice?: string };
export type SaveResult = { source: Exclude<InvitationSource, 'seed'> };

export function cloneSeed(): InvitationConfig {
  return structuredClone(seedInvitation);
}

export function isSharedStoreConfigured(): boolean {
  return getSupabaseClient() !== null;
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

export async function loadInvitation(): Promise<LoadResult> {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase.from(TABLE).select('data').eq('id', ROW_ID).maybeSingle();
      if (error) throw error;
      const stored = (data as { data?: unknown } | null)?.data;
      if (stored == null) return { config: cloneSeed(), source: 'seed' };
      if (isValidStoredConfig(stored)) return { config: stored, source: 'supabase' };
      return {
        config: cloneSeed(),
        source: 'seed',
        notice: 'Los datos guardados no son válidos; se muestran los datos de ejemplo.',
      };
    } catch {
      return {
        config: cloneSeed(),
        source: 'seed',
        notice: 'No se pudieron cargar los datos compartidos; se muestran los datos de ejemplo.',
      };
    }
  }

  const local = readLocalRaw();
  if (local.kind === 'empty') return { config: cloneSeed(), source: 'seed' };
  if (local.kind === 'data' && isValidStoredConfig(local.value)) {
    return { config: local.value, source: 'local' };
  }
  return {
    config: cloneSeed(),
    source: 'seed',
    notice: 'Los datos guardados en este navegador no son válidos; se muestran los datos de ejemplo.',
  };
}

export async function saveInvitation(config: InvitationConfig): Promise<SaveResult> {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase
      .from(TABLE)
      .upsert({ id: ROW_ID, data: config, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    return { source: 'supabase' };
  }
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(config));
  return { source: 'local' };
}

export async function resetInvitation(): Promise<SaveResult> {
  return saveInvitation(cloneSeed());
}
