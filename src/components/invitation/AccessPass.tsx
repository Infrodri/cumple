import type { InvitationConfig } from '../../types/invitation';
import { Ornament } from '../ui/Ornament';
import { QRCode } from '../ui/QRCode';

type Props = {
  pass: NonNullable<InvitationConfig['accessPass']>;
};

export function AccessPass({ pass }: Props) {
  const qrValue = pass.qrValue?.trim() || `${window.location.origin}/`;
  return (
    <section className="inv-section inv-pass" data-section="pass" data-reveal>
      <p className="inv-kicker">Tu pase de acceso</p>
      <article className="inv-pass-card">
        <p className="inv-pass-title">{pass.title}</p>
        <p className="inv-pass-subtitle">{pass.subtitle}</p>
        <QRCode value={qrValue} title={`Código QR del pase de acceso ${pass.code}`} testId="qr-pass" />
        <p className="inv-pass-code" data-testid="pass-code">
          Código · <strong>{pass.code}</strong>
        </p>
      </article>
      <Ornament variant="divider" />
    </section>
  );
}
