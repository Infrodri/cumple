import { THEME_TOKEN_KEYS } from '../data/themePresets';
import type { InvitationConfig } from '../types/invitation';

export type ValidationErrors = Record<string, string>;

const URL_MESSAGE = 'Debe ser un link válido (http://…, https://… o una ruta que empiece con /).';
const THEME_PRESET_IDS = [
  'ivory-gold',
  'burgundy-gold',
  'sage-gold',
  'midnight-gold',
  'blush-gold',
  'terracotta-gold',
  'custom',
] as const;
const TEMPLATE_IDS = ['clasica', 'editorial', 'minimal'] as const;
const TYPOGRAPHY_IDS = ['clasica', 'editorial', 'moderna', 'custom'] as const;
const PAPER_TEXTURE_IDS = ['ninguna', 'ruido', 'puntos', 'acuarela', 'glitter'] as const;
const ENVELOPE_IDS = ['con-sobre', 'sin-sobre'] as const;
const EVENT_TYPE_IDS = ['cumpleanos', 'boda', 'xv', 'bautizo', 'aniversario', 'graduacion', 'otro'] as const;

export const MAX_COVER_PHOTOS = 10;

export function isHexColor(value: string): boolean {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value.trim());
}

export function isValidUrlLike(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidImageSource(value: string): boolean {
  const trimmed = value.trim();
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(trimmed)) return true;
  return isValidUrlLike(trimmed);
}

export function validateInvitation(config: InvitationConfig): ValidationErrors {
  const errors: ValidationErrors = {};
  const event = config.event;

  if (!event.kicker.trim()) errors['event.kicker'] = 'El texto de apertura es obligatorio.';
  if (!event.honoreeName.trim()) errors['event.honoreeName'] = 'El nombre es obligatorio.';
  if (!event.motive.trim()) errors['event.motive'] = 'El motivo es obligatorio.';
  if (!event.coverMessage.trim()) errors['event.coverMessage'] = 'El mensaje de portada es obligatorio.';
  if (event.coverPhotos) {
    if (event.coverPhotos.length > MAX_COVER_PHOTOS) {
      errors['event.coverPhotos'] = `Puedes subir hasta ${MAX_COVER_PHOTOS} fotos de portada.`;
    }
    event.coverPhotos.forEach((photo, index) => {
      if (!photo.src.trim()) errors[`event.coverPhotos.${index}.src`] = 'La foto es obligatoria.';
      else if (!isValidImageSource(photo.src)) {
        errors[`event.coverPhotos.${index}.src`] = 'La foto debe ser una imagen válida.';
      }
    });
  }

  const startMs = new Date(event.dateTime).getTime();
  if (!event.dateTime.trim()) {
    errors['event.dateTime'] = 'La fecha y hora son obligatorias.';
  } else if (!Number.isFinite(startMs)) {
    errors['event.dateTime'] = 'La fecha y hora no son válidas.';
  }
  if (event.endDateTime?.trim()) {
    const endMs = new Date(event.endDateTime).getTime();
    if (!Number.isFinite(endMs)) {
      errors['event.endDateTime'] = 'La fecha de fin no es válida.';
    } else if (Number.isFinite(startMs) && endMs <= startMs) {
      errors['event.endDateTime'] = 'La fecha de fin debe ser posterior al inicio.';
    }
  }

  if (event.dedication) {
    if (!event.dedication.kicker.trim()) errors['event.dedication.kicker'] = 'El texto superior es obligatorio.';
    if (!event.dedication.label.trim()) errors['event.dedication.label'] = 'La dedicatoria es obligatoria.';
  }

  config.family.parents.forEach((entry, index) => {
    if (!entry.role.trim()) errors[`family.parents.${index}.role`] = 'El parentesco es obligatorio.';
    if (!entry.name.trim()) errors[`family.parents.${index}.name`] = 'El nombre es obligatorio.';
  });
  config.family.padrinos.forEach((entry, index) => {
    if (!entry.name.trim()) errors[`family.padrinos.${index}.name`] = 'El nombre es obligatorio.';
  });

  config.venues.forEach((venue, index) => {
    if (!venue.label.trim()) errors[`venues.${index}.label`] = 'La etiqueta es obligatoria.';
    if (!venue.name.trim()) errors[`venues.${index}.name`] = 'El nombre del lugar es obligatorio.';
    if (!venue.mapQuery.trim()) errors[`venues.${index}.mapQuery`] = 'Indica la búsqueda del mapa.';
    if (venue.mapUrl?.trim() && !isValidUrlLike(venue.mapUrl)) errors[`venues.${index}.mapUrl`] = URL_MESSAGE;
  });

  config.itinerary.forEach((item, index) => {
    if (!item.time.trim()) errors[`itinerary.${index}.time`] = 'La hora es obligatoria.';
    if (!item.title.trim()) errors[`itinerary.${index}.title`] = 'El título es obligatorio.';
  });

  if (config.dressCode) {
    if (!config.dressCode.text.trim()) errors['dressCode.text'] = 'El texto del dress code es obligatorio.';
    config.dressCode.palette.forEach((color, index) => {
      if (!isHexColor(color)) errors[`dressCode.palette.${index}`] = 'Usa un color hexadecimal válido (ej. #C9A961).';
    });
  }

  config.gallery.forEach((item, index) => {
    if (!item.src.trim()) errors[`gallery.${index}.src`] = 'La imagen es obligatoria.';
    else if (!isValidUrlLike(item.src)) errors[`gallery.${index}.src`] = URL_MESSAGE;
    if (!item.alt.trim()) errors[`gallery.${index}.alt`] = 'Describe la imagen (texto alternativo).';
  });

  if (config.rsvp && !config.rsvp.deadlineText.trim()) {
    errors['rsvp.deadlineText'] = 'La fecha límite es obligatoria.';
  }

  if (config.gifts.table) {
    if (!config.gifts.table.url.trim()) errors['gifts.table.url'] = 'El link de la mesa de regalos es obligatorio.';
    else if (!isValidUrlLike(config.gifts.table.url)) errors['gifts.table.url'] = URL_MESSAGE;
  }
  if (config.gifts.bank) {
    config.gifts.bank.rows.forEach((row, index) => {
      if (!row.label.trim()) errors[`gifts.bank.rows.${index}.label`] = 'La etiqueta es obligatoria.';
      if (!row.value.trim()) errors[`gifts.bank.rows.${index}.value`] = 'El dato es obligatorio.';
    });
  }

  if (config.album) {
    if (!config.album.url.trim()) errors['album.url'] = 'El link del álbum es obligatorio.';
    else if (!isValidUrlLike(config.album.url)) errors['album.url'] = URL_MESSAGE;
  }

  if (config.accessPass) {
    if (!config.accessPass.title.trim()) errors['accessPass.title'] = 'El título es obligatorio.';
    if (!config.accessPass.code.trim()) errors['accessPass.code'] = 'El código es obligatorio.';
  }

  if (config.music) {
    if (!config.music.audioUrl.trim()) errors['music.audioUrl'] = 'El archivo de música es obligatorio.';
    else if (!isValidUrlLike(config.music.audioUrl)) errors['music.audioUrl'] = URL_MESSAGE;
  }

  return errors;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Structural guard for data coming from storage or an imported JSON file.
 * Ensures the document has the expected shape before it reaches the views.
 */
export function isStructurallyValid(raw: unknown): raw is InvitationConfig {
  if (!isRecord(raw)) return false;

  const event = raw.event;
  if (!isRecord(event)) return false;
  for (const key of ['kicker', 'monogram', 'honoreeName', 'motive', 'dateTime', 'coverMessage'] as const) {
    if (typeof event[key] !== 'string') return false;
  }
  if (event.endDateTime !== undefined && typeof event.endDateTime !== 'string') return false;
  if (event.closingMessage !== undefined && typeof event.closingMessage !== 'string') return false;
  if (event.eventType !== undefined) {
    if (typeof event.eventType !== 'string' || !(EVENT_TYPE_IDS as readonly string[]).includes(event.eventType)) {
      return false;
    }
  }
  if (event.coverPhotos !== undefined) {
    if (!Array.isArray(event.coverPhotos) || event.coverPhotos.length > MAX_COVER_PHOTOS) return false;
    for (const photo of event.coverPhotos) {
      if (!isRecord(photo) || typeof photo.src !== 'string' || typeof photo.alt !== 'string') return false;
    }
  }
  if (event.dedication !== undefined) {
    if (
      !isRecord(event.dedication) ||
      typeof event.dedication.kicker !== 'string' ||
      typeof event.dedication.label !== 'string'
    ) {
      return false;
    }
  }

  const theme = raw.theme;
  if (!isRecord(theme) || typeof theme.preset !== 'string' || !isRecord(theme.tokens)) return false;
  if (!(THEME_PRESET_IDS as readonly string[]).includes(theme.preset)) return false;
  for (const token of THEME_TOKEN_KEYS) {
    if (typeof theme.tokens[token] !== 'string') return false;
  }
  if (
    theme.template !== undefined &&
    (typeof theme.template !== 'string' || !(TEMPLATE_IDS as readonly string[]).includes(theme.template))
  ) {
    return false;
  }
  if (
    theme.typography !== undefined &&
    (typeof theme.typography !== 'string' || !(TYPOGRAPHY_IDS as readonly string[]).includes(theme.typography))
  ) {
    return false;
  }
  if (
    theme.paperTexture !== undefined &&
    (typeof theme.paperTexture !== 'string' || !(PAPER_TEXTURE_IDS as readonly string[]).includes(theme.paperTexture))
  ) {
    return false;
  }
  if (
    theme.envelope !== undefined &&
    (typeof theme.envelope !== 'string' || !(ENVELOPE_IDS as readonly string[]).includes(theme.envelope))
  ) {
    return false;
  }

  const family = raw.family;
  if (!isRecord(family) || !Array.isArray(family.parents) || !Array.isArray(family.padrinos)) return false;
  for (const list of [family.parents, family.padrinos]) {
    for (const entry of list) {
      if (!isRecord(entry) || typeof entry.role !== 'string' || typeof entry.name !== 'string') return false;
    }
  }

  const venues = raw.venues;
  const itinerary = raw.itinerary;
  const gallery = raw.gallery;
  if (!Array.isArray(venues) || !Array.isArray(itinerary) || !Array.isArray(gallery)) return false;
  for (const venue of venues) {
    if (
      !isRecord(venue) ||
      typeof venue.kind !== 'string' ||
      typeof venue.label !== 'string' ||
      typeof venue.name !== 'string' ||
      typeof venue.address !== 'string' ||
      typeof venue.mapQuery !== 'string'
    ) {
      return false;
    }
    if (venue.time !== undefined && typeof venue.time !== 'string') return false;
    if (venue.mapUrl !== undefined && typeof venue.mapUrl !== 'string') return false;
  }
  for (const item of itinerary) {
    if (!isRecord(item) || typeof item.time !== 'string' || typeof item.title !== 'string') return false;
    if (item.detail !== undefined && typeof item.detail !== 'string') return false;
    if (item.icon !== undefined && typeof item.icon !== 'string') return false;
  }
  for (const item of gallery) {
    if (!isRecord(item) || typeof item.src !== 'string' || typeof item.alt !== 'string') return false;
  }

  if (raw.dressCode !== undefined) {
    const dc = raw.dressCode;
    if (
      !isRecord(dc) ||
      typeof dc.text !== 'string' ||
      !Array.isArray(dc.palette) ||
      dc.palette.some((color) => typeof color !== 'string')
    ) {
      return false;
    }
    if (dc.note !== undefined && typeof dc.note !== 'string') return false;
  }

  if (raw.rsvp !== undefined) {
    const rsvp = raw.rsvp;
    if (!isRecord(rsvp) || typeof rsvp.deadlineText !== 'string') return false;
    if (rsvp.message !== undefined && typeof rsvp.message !== 'string') return false;
    if (rsvp.note !== undefined && typeof rsvp.note !== 'string') return false;
  }

  const gifts = raw.gifts;
  if (!isRecord(gifts)) return false;
  if (gifts.table !== undefined) {
    const table = gifts.table;
    if (!isRecord(table) || typeof table.url !== 'string') return false;
    if (table.storeName !== undefined && typeof table.storeName !== 'string') return false;
    if (table.note !== undefined && typeof table.note !== 'string') return false;
  }
  if (gifts.bank !== undefined) {
    const bank = gifts.bank;
    if (!isRecord(bank) || !Array.isArray(bank.rows)) return false;
    if (bank.intro !== undefined && typeof bank.intro !== 'string') return false;
    for (const row of bank.rows) {
      if (!isRecord(row) || typeof row.label !== 'string' || typeof row.value !== 'string') return false;
    }
  }

  if (raw.album !== undefined) {
    const album = raw.album;
    if (!isRecord(album) || typeof album.url !== 'string') return false;
    if (album.caption !== undefined && typeof album.caption !== 'string') return false;
  }

  if (raw.accessPass !== undefined) {
    const pass = raw.accessPass;
    if (
      !isRecord(pass) ||
      typeof pass.title !== 'string' ||
      typeof pass.subtitle !== 'string' ||
      typeof pass.code !== 'string'
    ) {
      return false;
    }
    if (pass.qrValue !== undefined && typeof pass.qrValue !== 'string') return false;
  }

  if (raw.music !== undefined) {
    const music = raw.music;
    if (!isRecord(music) || typeof music.audioUrl !== 'string' || typeof music.autoplayOnContinue !== 'boolean') {
      return false;
    }
    if (music.title !== undefined && typeof music.title !== 'string') return false;
  }

  return true;
}

export function isValidStoredConfig(raw: unknown): raw is InvitationConfig {
  if (!isStructurallyValid(raw)) return false;
  return Object.keys(validateInvitation(raw)).length === 0;
}
