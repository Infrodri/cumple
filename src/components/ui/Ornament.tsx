type Props = {
  variant?: 'divider' | 'top';
};

/** Decorative gold flourish. Always aria-hidden. */
export function Ornament({ variant = 'divider' }: Props) {
  return (
    <svg
      className={`inv-ornament inv-ornament-${variant}`}
      viewBox="0 0 220 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M8 12 H92" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M128 12 H212" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M110 4 L119 12 L110 20 L101 12 Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="110" cy="12" r="2" fill="currentColor" />
      <circle cx="95" cy="12" r="1.4" fill="currentColor" />
      <circle cx="125" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}
