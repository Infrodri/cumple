import { useEffect, useState } from 'react';
import { cloneSeed, loadInvitation } from '../lib/repo';
import type { InvitationConfig, InvitationSource } from '../types/invitation';

export type InvitationState = {
  state: 'loading' | 'ready';
  config: InvitationConfig;
  source: InvitationSource;
  notice?: string;
};

export function useInvitation(): InvitationState {
  const [result, setResult] = useState<InvitationState>({
    state: 'loading',
    config: cloneSeed(),
    source: 'seed',
  });

  useEffect(() => {
    let active = true;
    loadInvitation()
      .then((res) => {
        if (active) setResult({ state: 'ready', config: res.config, source: res.source, notice: res.notice });
      })
      .catch(() => {
        if (active) setResult({ state: 'ready', config: cloneSeed(), source: 'seed' });
      });
    return () => {
      active = false;
    };
  }, []);

  return result;
}
