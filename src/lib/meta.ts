import type { InvitationConfig } from '../types/invitation';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function applyDocumentMeta(config: InvitationConfig): void {
  const { honoreeName, motive, coverMessage } = config.event;
  const title = `${honoreeName} · ${motive}`;
  const description = coverMessage.trim() || `Invitación para ${motive.trim() || 'una celebración especial'}.`;
  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
}
