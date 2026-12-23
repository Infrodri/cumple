import type { InvitationConfig } from '../../types/invitation';
import type { ValidationErrors } from '../../lib/validate';

export type Mutate = (fn: (draft: InvitationConfig) => void) => void;

export type SectionProps = {
  config: InvitationConfig;
  mutate: Mutate;
  errors: ValidationErrors;
};

export function moveItem<T>(list: T[], from: number, to: number): void {
  if (to < 0 || to >= list.length || from === to) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
}
