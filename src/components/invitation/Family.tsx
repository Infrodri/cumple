import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';

type Props = {
  family: InvitationConfig['family'];
};

export function Family({ family }: Props) {
  const { parents, padrinos } = family;
  if (parents.length === 0 && padrinos.length === 0) return null;

  return (
    <section className="inv-section inv-family" data-section="family" data-reveal>
      {parents.length > 0 && (
        <div className="inv-family-block" data-family="parents">
          <p className="inv-kicker">I</p>
          <h2 className="inv-heading-sm">Con el cariño de</h2>
          <ul className="inv-family-list">
            {parents.map((entry, index) => (
              <li key={index}>
                <span className="inv-role">{entry.role}</span>
                <span className="inv-person">{entry.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {padrinos.length > 0 && (
        <div className="inv-family-block" data-family="padrinos">
          <p className="inv-kicker">II</p>
          <h2 className="inv-heading-sm">Padrinos</h2>
          <ul className="inv-family-list">
            {padrinos.map((entry, index) => (
              <li key={index}>
                {entry.role.trim() && <span className="inv-role">{entry.role}</span>}
                <span className="inv-person">{entry.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Ornament variant="divider" />
    </section>
  );
}
