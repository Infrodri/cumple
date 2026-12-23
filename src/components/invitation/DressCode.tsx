import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';

type Props = {
  dressCode: NonNullable<InvitationConfig['dressCode']>;
};

export function DressCode({ dressCode }: Props) {
  return (
    <section className="inv-section inv-dress" data-section="dresscode" data-reveal>
      <p className="inv-kicker">Dress code</p>
      <p className="inv-dress-text">{dressCode.text}</p>
      {dressCode.note?.trim() && <p className="inv-dress-note">{dressCode.note}</p>}
      {dressCode.palette.length > 0 && (
        <ul className="inv-palette" aria-label="Paleta de colores">
          {dressCode.palette.map((color, index) => (
            <li key={index} className="inv-swatch" style={{ backgroundColor: color }} title={color}>
              <span className="sr-only">{color}</span>
            </li>
          ))}
        </ul>
      )}
      <Ornament variant="divider" />
    </section>
  );
}
