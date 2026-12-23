import { Ornament } from '../ui/Ornament';

type Props = {
  dedication: { kicker: string; label: string };
};

export function Dedication({ dedication }: Props) {
  return (
    <section className="inv-section inv-dedication" data-section="dedication" data-reveal>
      <p className="inv-kicker">{dedication.kicker}</p>
      <p className="inv-dedication-label">{dedication.label}</p>
      <Ornament variant="divider" />
    </section>
  );
}
