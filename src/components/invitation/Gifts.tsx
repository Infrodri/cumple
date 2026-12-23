import { useState } from 'react';
import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';

type Props = {
  gifts: InvitationConfig['gifts'];
};

export function Gifts({ gifts }: Props) {
  const [open, setOpen] = useState(false);
  const table = gifts.table;
  const bank = gifts.bank && gifts.bank.rows.length > 0 ? gifts.bank : undefined;
  if (!table && !bank) return null;

  return (
    <section className="inv-section inv-gifts" data-section="gifts" data-reveal>
      {table && (
        <article className="inv-gift-card" data-testid="gift-table">
          <p className="inv-kicker">Mesa de regalos</p>
          <h2 className="inv-heading">{table.storeName?.trim() || 'Mesa de regalos'}</h2>
          {table.note?.trim() && <p className="inv-body-text">{table.note}</p>}
          <a
            className="inv-btn inv-btn-outline inv-btn-sm"
            href={table.url}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="gift-table-link"
          >
            Ver mesa →
          </a>
        </article>
      )}
      {bank && (
        <div className="inv-bank" data-testid="bank-block">
          <button
            type="button"
            className="inv-bank-toggle"
            aria-expanded={open}
            aria-controls="inv-bank-panel"
            onClick={() => setOpen((value) => !value)}
            data-testid="bank-toggle"
          >
            <span>✦ Datos bancarios</span>
            <span className="inv-bank-hint">{open ? 'Toca para ocultar' : 'Toca para ver los datos'}</span>
            <span aria-hidden="true" className={`inv-bank-chevron${open ? ' is-open' : ''}`}>
              ›
            </span>
          </button>
          <div id="inv-bank-panel" className="inv-bank-panel" hidden={!open} data-testid="bank-panel">
            {bank.intro?.trim() && <p className="inv-body-text">{bank.intro}</p>}
            <dl className="inv-bank-rows">
              {bank.rows.map((row, index) => (
                <div className="inv-bank-row" key={index}>
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
      <Ornament variant="divider" />
    </section>
  );
}
