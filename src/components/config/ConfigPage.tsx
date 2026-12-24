import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { cloneSeed, loadInvitation, resetInvitation, saveInvitation } from '../../lib/repo';
import { resolveErrorTarget } from '../../lib/errorFocus';
import { themeWarnings } from '../../lib/theme';
import { isStructurallyValid, validateInvitation, type ValidationErrors } from '../../lib/validate';
import type { InvitationConfig, InvitationSource } from '../../types/invitation';
import { AlbumSection } from './AlbumSection';
import { CoverPhotoUploader } from './CoverPhotoUploader';
import { EventNameField, EventDetailsFields, GuestMessageField } from './CoreFields';
import { DressCodeSection } from './DressCodeSection';
import { EventSection } from './EventSection';
import { FamilySection } from './FamilySection';
import { GallerySection } from './GallerySection';
import { GiftsSection } from './GiftsSection';
import { GuidedMode } from './GuidedMode';
import { ItinerarySection } from './ItinerarySection';
import { MusicSection } from './MusicSection';
import { PassSection } from './PassSection';
import { PhonePreview } from './PhonePreview';
import { RsvpSection } from './RsvpSection';
import { ThemeSection } from './ThemeSection';
import { VenuesSection } from './VenuesSection';
import { DesignControls } from './DesignControls';
import { IconChevronDown, IconEye, IconInfo, IconSparkles } from './icons';
import type { Mutate } from './sectionProps';

const SOURCE_LABELS: Record<InvitationSource, string> = {
  seed: 'datos de ejemplo',
  local: 'guardado en este navegador',
  postgres: 'PostgreSQL (compartido)',
};

function focusElement(testId: string): void {
  const element = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`);
  if (!element) return;
  element.scrollIntoView({ block: 'center', behavior: 'smooth' });
  element.focus({ preventScroll: true });
  if (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && ['text', 'url', 'search', 'tel', 'password'].includes(element.type))
  ) {
    element.select();
  }
}

type SaveMessage = { kind: 'ok' | 'error'; text: string };

export function ConfigPage() {
  const [config, setConfig] = useState<InvitationConfig | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [source, setSource] = useState<InvitationSource>('seed');
  const [notice, setNotice] = useState<string | undefined>(undefined);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<SaveMessage | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [guided, setGuided] = useState(false);
  const [guideStep, setGuideStep] = useState(0);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [shared, setShared] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const openPreviewRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoadState('loading');
    setImportError(null);
    try {
      const res = await loadInvitation();
      setConfig(res.config);
      setSource(res.source);
      setShared(res.shared);
      setNotice(res.notice);
      setDirty(false);
      setShowSummary(false);
      setSaveMessage(null);
      setGuided(false);
      setGuideStep(0);
      setAdvancedOpen(false);
      setSheetOpen(false);
      setLoadState('ready');
    } catch {
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    document.title = 'Diseña tu invitación · Invitación';
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    if (isDesktop && sheetOpen) setSheetOpen(false);
  }, [isDesktop, sheetOpen]);

  useEffect(() => {
    if (!sheetOpen || isDesktop) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => {
      sheetRef.current?.querySelector<HTMLElement>('[data-testid="close-preview"]')?.focus();
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSheetOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      const target = previousFocus && previousFocus.isConnected ? previousFocus : openPreviewRef.current;
      target?.focus();
    };
  }, [sheetOpen, isDesktop]);

  const mutate: Mutate = useCallback((fn) => {
    setConfig((previous) => {
      if (!previous) return previous;
      const draft = structuredClone(previous);
      fn(draft);
      return draft;
    });
    setDirty(true);
    setSaveMessage(null);
  }, []);

  const errors = useMemo<ValidationErrors>(() => (config ? validateInvitation(config) : {}), [config]);
  const errorEntries = useMemo(() => Object.entries(errors), [errors]);
  const errorCount = errorEntries.length;
  const warnings = useMemo(() => (config ? themeWarnings(config.theme.tokens) : []), [config]);

  const focusError = useCallback((path: string) => {
    const target = resolveErrorTarget(path);
    if (!target) return;
    setGuided(false);
    setGuideStep(0);
    if (target.section === 'advanced') setAdvancedOpen(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (target.expandAddress) {
          const toggle = document.querySelector<HTMLButtonElement>('[data-testid="place-address-toggle"]');
          if (toggle?.getAttribute('aria-expanded') === 'false') toggle.click();
          window.requestAnimationFrame(() => focusElement(target.testId));
          return;
        }
        focusElement(target.testId);
      });
    });
  }, []);

  const handleSave = async () => {
    if (!config || saving) return;
    if (errorCount > 0) {
      setShowSummary(true);
      setAdvancedOpen(true);
      setSaveMessage({ kind: 'error', text: 'Revisa los campos marcados antes de guardar.' });
      return;
    }
    setShowSummary(false);
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await saveInvitation(config, { shared });
      setSource(res.source);
      setShared(res.source === 'postgres');
      setDirty(false);
      setSaveMessage({
        kind: 'ok',
        text:
          res.source === 'postgres'
            ? 'Cambios guardados. La invitación ya los muestra en todos los dispositivos.'
            : 'Cambios guardados en este navegador (vista previa local).',
      });
    } catch (error) {
      setSaveMessage({
        kind: 'error',
        text: `No se pudieron guardar los cambios: ${error instanceof Error ? error.message : 'error desconocido'}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setConfirmReset(false);
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await resetInvitation({ shared });
      setConfig(cloneSeed());
      setSource(res.source);
      setShared(res.source === 'postgres');
      setDirty(false);
      setShowSummary(false);
      setNotice(undefined);
      setImportError(null);
      setGuided(false);
      setGuideStep(0);
      setAdvancedOpen(false);
      setSaveMessage({ kind: 'ok', text: 'Datos de ejemplo restablecidos.' });
    } catch (error) {
      setSaveMessage({
        kind: 'error',
        text: `No se pudo restablecer: ${error instanceof Error ? error.message : 'error desconocido'}`,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    if (!config) return;
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'invitacion-datos.json';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const raw = JSON.parse(text) as unknown;
      if (!isStructurallyValid(raw)) {
        setImportError('El archivo no tiene el formato de datos esperado.');
        return;
      }
      setConfig(raw);
      setDirty(true);
      setShowSummary(false);
      setSaveMessage(null);
    } catch {
      setImportError('No se pudo leer el archivo JSON.');
    }
  };

  const handleReplay = () => setReplayToken((token) => token + 1);

  if (loadState === 'loading') {
    return (
      <div className="cfg-root bld-root">
        <div className="cfg-container">
          <p className="cfg-loading" role="status" data-testid="config-loading">
            Cargando datos…
          </p>
        </div>
      </div>
    );
  }

  if (loadState === 'error' || !config) {
    return (
      <div className="cfg-root bld-root">
        <div className="cfg-container">
          <p className="cfg-status error" role="alert">
            No se pudieron cargar los datos.
          </p>
          <button type="button" className="cfg-btn cfg-btn-primary" onClick={() => void load()} data-testid="config-retry">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cfg-root bld-root">
      <header className="bld-topbar">
        <div className="bld-topbar-inner">
          <div className="bld-brand">
            <span className="bld-brand-mark" aria-hidden="true">
              V
            </span>
            <span className="bld-brand-text">
              <span className="bld-brand-name">Invitación digital</span>
              <span className="bld-brand-sub">Editor de invitaciones</span>
            </span>
          </div>
          <a className="bld-topbar-link" href="/" data-testid="view-invitation-link">
            <IconEye />
            <span>Ver invitación</span>
          </a>
        </div>
      </header>

      <div className="bld-layout">
        <main className="bld-main">
          <div className="bld-hero">
            <p className="bld-eyebrow">Crea · Personaliza · Comparte</p>
            <h1 className="bld-title">Diseña tu invitación</h1>
            <p className="bld-subtitle">
              Elige el estilo, escribe los detalles y mira cada cambio en la vista previa.
            </p>
          </div>

          <div className="bld-notices">
            {notice && (
              <p className="cfg-notice" role="status" data-testid="load-notice">
                {notice}
              </p>
            )}
            {!shared && (
              <p className="cfg-notice" data-testid="local-only-notice">
                Sin base de datos compartida configurada: los cambios se guardan solo en este navegador (vista previa
                local).
              </p>
            )}
            <p className="cfg-source" data-testid="data-source">
              Origen de los datos: <strong>{SOURCE_LABELS[source]}</strong>
            </p>
          </div>

          <form
            className="bld-form"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              void handleSave();
            }}
          >
            {showSummary && errorCount > 0 && (
              <div className="cfg-summary" role="alert" data-testid="errors-summary">
                <p>
                  Hay {errorCount} campo{errorCount === 1 ? '' : 's'} por corregir antes de guardar:
                </p>
                <ul>
                  {errorEntries.map(([path, message], index) => {
                    const target = resolveErrorTarget(path);
                    return (
                      <li key={index}>
                        {target ? (
                          <button
                            type="button"
                            className="cfg-summary-link"
                            data-testid={`error-link-${path}`}
                            onClick={() => focusError(path)}
                          >
                            <span>{message}</span> <code>{path}</code>
                          </button>
                        ) : (
                          <span>
                            {message} <code>{path}</code>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {guided ? (
              <GuidedMode
                config={config}
                mutate={mutate}
                errors={errors}
                warnings={warnings}
                step={guideStep}
                onStepChange={setGuideStep}
                onExit={() => {
                  setGuided(false);
                  setGuideStep(0);
                }}
                onFinish={() => {
                  setGuided(false);
                  setGuideStep(0);
                }}
              />
            ) : (
              <>
                <div className="bld-paper">
                  <EventNameField config={config} mutate={mutate} errors={errors} />
                  <DesignControls config={config} mutate={mutate} warnings={warnings} />
                  <EventDetailsFields config={config} mutate={mutate} errors={errors} />
                  <CoverPhotoUploader
                    photos={config.event.coverPhotos ?? []}
                    errors={errors}
                    onChange={(photos) =>
                      mutate((draft) => {
                        draft.event.coverPhotos = photos;
                      })
                    }
                  />
                  <GuestMessageField config={config} mutate={mutate} errors={errors} />

                  <div className="bld-info">
                    <span className="bld-info-icon" aria-hidden="true">
                      <IconInfo />
                    </span>
                    <div className="bld-info-body">
                      <p className="bld-info-title">¿Quieres agregar más detalles?</p>
                      <p className="bld-info-text">
                        Itinerario, familia, lugares, regalos, álbum colaborativo, pase de acceso y música están en
                        las secciones avanzadas. También puedes recorrer lo esencial con la guía paso a paso.
                      </p>
                      <button
                        type="button"
                        className="bld-guide-btn"
                        data-testid="start-guided"
                        onClick={() => {
                          setGuided(true);
                          setGuideStep(0);
                        }}
                      >
                        <IconSparkles />
                        <span>Guíame paso a paso</span>
                      </button>
                    </div>
                  </div>
                </div>

                <details
                  className="bld-advanced"
                  open={advancedOpen}
                  onToggle={(event) => setAdvancedOpen(event.currentTarget.open)}
                  data-testid="advanced-details"
                >
                  <summary className="bld-advanced-summary" data-testid="advanced-toggle">
                    <span className="bld-advanced-summary-text">
                      <span className="bld-advanced-title">Secciones avanzadas</span>
                      <span className="bld-advanced-desc">
                        Itinerario, familia, lugares, regalos, álbum, pase y música.
                      </span>
                    </span>
                    <IconChevronDown className="bld-advanced-chevron" />
                  </summary>
                  <div className="bld-advanced-body">
                    <EventSection config={config} mutate={mutate} errors={errors} />
                    <ThemeSection config={config} mutate={mutate} errors={errors} />
                    <FamilySection config={config} mutate={mutate} errors={errors} />
                    <VenuesSection config={config} mutate={mutate} errors={errors} />
                    <ItinerarySection config={config} mutate={mutate} errors={errors} />
                    <DressCodeSection config={config} mutate={mutate} errors={errors} />
                    <GallerySection config={config} mutate={mutate} errors={errors} />
                    <RsvpSection config={config} mutate={mutate} errors={errors} />
                    <GiftsSection config={config} mutate={mutate} errors={errors} />
                    <AlbumSection config={config} mutate={mutate} errors={errors} />
                    <PassSection config={config} mutate={mutate} errors={errors} />
                    <MusicSection config={config} mutate={mutate} errors={errors} />
                  </div>
                </details>
              </>
            )}

            <div className="bld-actions">
              <div className="bld-actions-status">
                {dirty && (
                  <span className="cfg-dirty" data-testid="dirty-indicator">
                    Cambios sin guardar
                  </span>
                )}
                {saveMessage && (
                  <p className={`cfg-status ${saveMessage.kind}`} role="status" data-testid="save-status">
                    {saveMessage.text}
                  </p>
                )}
              </div>
              <div className="bld-actions-buttons">
                {!isDesktop && (
                  <button
                    ref={openPreviewRef}
                    type="button"
                    className="bld-btn bld-btn-outline bld-preview-btn"
                    data-testid="open-preview"
                    onClick={() => setSheetOpen(true)}
                  >
                    <IconEye />
                    <span>Vista previa</span>
                  </button>
                )}
                <button type="submit" className="bld-btn bld-btn-primary" disabled={saving} data-testid="save-button">
                  {saving ? 'Guardando…' : 'Guardar invitación'}
                </button>
              </div>
            </div>
          </form>

          <section className="cfg-section bld-data" aria-labelledby="cfg-data-heading" data-testid="section-data">
            <h2 id="cfg-data-heading" className="cfg-section-title">
              Datos
            </h2>
            <p className="cfg-help">
              Exporta o importa el documento completo en JSON, o vuelve a los datos de ejemplo.
            </p>
            <div className="cfg-data-buttons">
              <button type="button" className="cfg-btn cfg-btn-outline" onClick={handleExport} data-testid="export-button">
                Exportar JSON
              </button>
              <button
                type="button"
                className="cfg-btn cfg-btn-outline"
                onClick={() => fileInputRef.current?.click()}
                data-testid="import-button"
              >
                Importar JSON
              </button>
              <button
                type="button"
                className="cfg-btn cfg-btn-ghost"
                onClick={() => setConfirmReset(true)}
                data-testid="reset-button"
              >
                Restablecer datos de ejemplo
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              data-testid="import-input"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleImportFile(file);
                event.target.value = '';
              }}
            />
            {importError && (
              <p className="cfg-status error" role="alert" data-testid="import-error">
                {importError}
              </p>
            )}
            {confirmReset && (
              <div className="cfg-confirm" role="alertdialog" aria-label="Confirmar restablecimiento">
                <p>¿Restablecer los datos de ejemplo? Se reemplazan los datos guardados.</p>
                <div className="cfg-data-buttons">
                  <button
                    type="button"
                    className="cfg-btn cfg-btn-primary"
                    onClick={() => void handleReset()}
                    data-testid="reset-confirm"
                  >
                    Sí, restablecer
                  </button>
                  <button
                    type="button"
                    className="cfg-btn cfg-btn-outline"
                    onClick={() => setConfirmReset(false)}
                    data-testid="reset-cancel"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </section>
        </main>

        {isDesktop && (
          <aside className="bld-aside" aria-label="Vista previa de la invitación">
            <div className="bld-aside-sticky">
              <PhonePreview config={config} replayToken={replayToken} onReplay={handleReplay} />
            </div>
          </aside>
        )}
      </div>

      {!isDesktop && sheetOpen && (
        <div
          className="bld-sheet-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSheetOpen(false);
          }}
        >
          <div
            className="bld-sheet"
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Vista previa de la invitación"
            data-testid="preview-sheet"
          >
            <PhonePreview
              config={config}
              replayToken={replayToken}
              onReplay={handleReplay}
              onClose={() => setSheetOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
