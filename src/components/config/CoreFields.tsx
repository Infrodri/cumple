import { useId, useState } from 'react';
import { EVENT_TYPE_OPTIONS } from '../../data/themePresets';
import type { InvitationConfig } from '../../types/invitation';
import type { ValidationErrors } from '../../lib/validate';
import { IconCalendar, IconChevronDown, IconClock, IconPin } from './icons';
import type { Mutate } from './sectionProps';

type FieldProps = {
  config: InvitationConfig;
  mutate: Mutate;
  errors: ValidationErrors;
};

function splitDateTime(value: string): { date: string; time: string } {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(value);
  if (!match) return { date: '', time: '' };
  return { date: match[1], time: match[2] };
}

function combineDateTime(date: string, time: string): string {
  if (!date) return '';
  return `${date}T${time || '00:00'}:00`;
}

function ensureFirstVenue(draft: InvitationConfig) {
  if (draft.venues.length === 0) {
    draft.venues.push({ kind: 'recepcion', label: 'El lugar', name: '', address: '', mapQuery: '' });
  }
  return draft.venues[0];
}

function syncVenueMapQuery(draft: InvitationConfig) {
  const venue = ensureFirstVenue(draft);
  venue.mapQuery = [venue.name, venue.address].filter((part) => part.trim()).join(', ');
}

export function EventNameField({ config, mutate, errors }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const error = errors['event.honoreeName'];

  return (
    <div className={`bld-block bld-block--name${error ? ' has-error' : ''}`}>
      <div className="field bld-name-field">
        <label htmlFor={id}>Nombre del evento</label>
        <input
          id={id}
          type="text"
          className="bld-name-input"
          value={config.event.honoreeName}
          placeholder="Ej. Valentina"
          autoComplete="off"
          data-testid="event-name"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            const value = event.target.value;
            mutate((draft) => {
              draft.event.honoreeName = value;
              if (!draft.event.monogram.trim() && value.trim()) {
                draft.event.monogram = value.trim().charAt(0).toUpperCase();
              }
            });
          }}
        />
        {error && (
          <p className="field-error" id={errorId} role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export function EventDetailsFields({ config, mutate, errors }: FieldProps) {
  const typeId = useId();
  const titleId = useId();
  const dateId = useId();
  const timeId = useId();
  const placeId = useId();
  const addressId = useId();
  const addressPanelId = `${addressId}-panel`;

  const { event, venues } = config;
  const venue = venues[0];
  const { date, time } = splitDateTime(event.dateTime);
  const [addressOpen, setAddressOpen] = useState(() => Boolean(venue?.address.trim()));
  const dateError = errors['event.dateTime'];
  const dateErrorId = `${dateId}-error`;
  const titleError = errors['event.motive'];
  const placeError = errors['venues.0.name'];
  const addressError = errors['venues.0.address'];

  const setDate = (value: string) =>
    mutate((draft) => {
      const current = splitDateTime(draft.event.dateTime);
      draft.event.dateTime = combineDateTime(value, current.time);
    });

  const setTime = (value: string) =>
    mutate((draft) => {
      const current = splitDateTime(draft.event.dateTime);
      draft.event.dateTime = combineDateTime(current.date, value);
    });

  const setPlaceName = (value: string) =>
    mutate((draft) => {
      ensureFirstVenue(draft).name = value;
      syncVenueMapQuery(draft);
    });

  const setPlaceAddress = (value: string) =>
    mutate((draft) => {
      ensureFirstVenue(draft).address = value;
      syncVenueMapQuery(draft);
    });

  return (
    <>
      <div className="bld-field-grid">
        <div className="field">
          <label htmlFor={typeId}>Tipo de evento</label>
          <div className="bld-select-wrap">
            <select
              id={typeId}
              value={event.eventType ?? 'cumpleanos'}
              data-testid="event-type"
              onChange={(changeEvent) => {
                const value = changeEvent.target.value as NonNullable<InvitationConfig['event']['eventType']>;
                mutate((draft) => {
                  draft.event.eventType = value;
                });
              }}
            >
              {EVENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <IconChevronDown className="bld-select-chevron" />
          </div>
        </div>

        <div className={`field${titleError ? ' has-error' : ''}`}>
          <label htmlFor={titleId}>Título de la invitación</label>
          <input
            id={titleId}
            type="text"
            value={event.motive}
            placeholder="Mis 30 años"
            data-testid="event-motive"
            aria-invalid={titleError ? true : undefined}
            onChange={(inputEvent) => {
              const value = inputEvent.target.value;
              mutate((draft) => {
                draft.event.motive = value;
              });
            }}
          />
          {titleError && (
            <p className="field-error" role="alert">
              {titleError}
            </p>
          )}
        </div>
      </div>

      <div className="bld-datetime">
        <div className="bld-datetime-grid">
          <div className={`field${dateError ? ' has-error' : ''}`}>
            <label htmlFor={dateId}>Fecha del evento</label>
            <div className="bld-input-icon">
              <IconCalendar />
              <input
                id={dateId}
                type="date"
                value={date}
                data-testid="event-date"
                aria-invalid={dateError ? true : undefined}
                aria-describedby={dateError ? dateErrorId : undefined}
                onChange={(inputEvent) => setDate(inputEvent.target.value)}
              />
            </div>
          </div>
          <div className={`field${dateError ? ' has-error' : ''}`}>
            <label htmlFor={timeId}>Hora</label>
            <div className="bld-input-icon">
              <IconClock />
              <input
                id={timeId}
                type="time"
                value={time}
                data-testid="event-time"
                aria-invalid={dateError ? true : undefined}
                aria-describedby={dateError ? dateErrorId : undefined}
                onChange={(inputEvent) => setTime(inputEvent.target.value)}
              />
            </div>
          </div>
        </div>
        {dateError && (
          <p className="field-error" id={dateErrorId} role="alert">
            {dateError}
          </p>
        )}
      </div>

      <div className={`field bld-place${placeError ? ' has-error' : ''}`}>
        <label htmlFor={placeId}>Lugar del evento</label>
        <div className="bld-input-icon">
          <IconPin />
          <input
            id={placeId}
            type="text"
            value={venue?.name ?? ''}
            placeholder="Ej. Hacienda San Gabriel"
            data-testid="place-name"
            aria-invalid={placeError ? true : undefined}
            onChange={(inputEvent) => setPlaceName(inputEvent.target.value)}
          />
        </div>
        {placeError && (
          <p className="field-error" role="alert">
            {placeError}
          </p>
        )}
        <button
          type="button"
          className="bld-address-toggle"
          aria-expanded={addressOpen}
          aria-controls={addressPanelId}
          data-testid="place-address-toggle"
          onClick={() => setAddressOpen((open) => !open)}
        >
          <IconChevronDown className={`bld-address-chevron${addressOpen ? ' is-open' : ''}`} />
          {addressOpen ? 'Ocultar dirección' : venue?.address.trim() ? 'Mostrar dirección' : 'Agregar dirección (opcional)'}
        </button>
        {addressOpen && (
          <div className="bld-address-panel" id={addressPanelId}>
            <div className={`field${addressError ? ' has-error' : ''}`}>
              <label htmlFor={addressId}>
                Dirección completa <span className="bld-optional">(opcional)</span>
              </label>
              <input
                id={addressId}
                type="text"
                value={venue?.address ?? ''}
                placeholder="Calle, número, colonia, ciudad"
                data-testid="place-address"
                onChange={(inputEvent) => setPlaceAddress(inputEvent.target.value)}
              />
              {addressError && (
                <p className="field-error" role="alert">
                  {addressError}
                </p>
              )}
            </div>
            <p className="field-hint">La búsqueda del mapa se actualiza sola con el nombre y la dirección.</p>
          </div>
        )}
      </div>
    </>
  );
}

export function GuestMessageField({ config, mutate, errors }: FieldProps) {
  const id = useId();
  const error = errors['event.coverMessage'];
  const errorId = `${id}-error`;

  return (
    <div className={`bld-block${error ? ' has-error' : ''}`}>
      <div className="bld-block-head">
        <h2 className="bld-block-title" id={`${id}-title`}>
          Mensaje para tus invitados
        </h2>
        <p className="bld-block-desc">Aparece en la portada, debajo de la fecha.</p>
      </div>
      <div className={`field${error ? ' has-error' : ''}`}>
        <label htmlFor={id} className="sr-only">
          Mensaje para tus invitados
        </label>
        <textarea
          id={id}
          rows={4}
          value={config.event.coverMessage}
          placeholder="Escribe unas palabras para tus invitados…"
          data-testid="event-cover-message"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(inputEvent) => {
            const value = inputEvent.target.value;
            mutate((draft) => {
              draft.event.coverMessage = value;
            });
          }}
        />
        {error && (
          <p className="field-error" id={errorId} role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
