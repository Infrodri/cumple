import { Ornament } from '../ui/Ornament';

type Props = {
  text: string;
};

export function Words({ text }: Props) {
  return (
    <section className="inv-section inv-words" data-section="words" data-reveal>
      <p className="inv-kicker">Palabras</p>
      <p className="inv-words-text">{text}</p>
      <Ornament variant="divider" />
    </section>
  );
}
