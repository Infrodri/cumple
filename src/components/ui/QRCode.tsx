import { QRCodeSVG } from 'qrcode.react';

type Props = {
  value: string;
  title: string;
  size?: number;
  testId?: string;
};

export function QRCode({ value, title, size = 148, testId }: Props) {
  return (
    <span className="qr-frame" data-testid={testId} role="img" aria-label={title}>
      <QRCodeSVG
        value={value}
        size={size}
        level="M"
        marginSize={2}
        bgColor="#FFFFFF"
        fgColor="#000000"
        title={title}
      />
    </span>
  );
}
