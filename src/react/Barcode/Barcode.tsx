import * as React from 'react';

/**
 * ATTRUS Barcode — Interleaved 2 of 5 (the Boleto code), with the typable line
 * underneath and an optional state on top (src/components/barcode.css,
 * preview/barcode.html). L-199.
 *
 * `value` is the number the code carries (Boleto: the 44-digit barcode
 * number, not the 47-digit typable line). Anything that is not a digit is
 * dropped; an odd count gets a leading zero, as ITF encodes digit pairs.
 * Bars stay ink on white in both themes so scanners read them.
 */
const NARROW = 1;
const WIDE = 3;
/** n = narrow, w = wide, for digits 0–9 */
const ITF = ['nnwwn', 'wnnnw', 'nwnnw', 'wwnnn', 'nnwnw', 'wnwnn', 'nwwnn', 'nnnww', 'wnnwn', 'nwnwn'];

/** Bar and space widths, alternating, starting with a bar (start + pairs + stop). */
export function encodeITF(value: string): number[] {
  let digits = value.replace(/\D/g, '');
  if (!digits) return [];
  if (digits.length % 2) digits = '0' + digits;
  const w = (c: string) => (c === 'w' ? WIDE : NARROW);
  const out: number[] = [NARROW, NARROW, NARROW, NARROW];
  for (let i = 0; i < digits.length; i += 2) {
    const bars = ITF[+digits[i]];
    const spaces = ITF[+digits[i + 1]];
    for (let k = 0; k < 5; k++) out.push(w(bars[k]), w(spaces[k]));
  }
  out.push(WIDE, NARROW, NARROW);
  return out;
}

export interface BarcodeProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** The digits to encode (ITF). */
  value: string;
  /** Text under the bars, e.g. the Boleto typable line. Omit for none. */
  caption?: React.ReactNode;
  /** Accessible name of the bars. Default "Barcode". */
  label?: string;
  /** Bar height in px. Default 64. */
  height?: number;
  /** State on top of the code (e.g. a <Pill> "Expired"): fades the bars and strikes the caption. */
  overlay?: React.ReactNode;
}

export const Barcode: React.FC<BarcodeProps> = ({ value, caption, label = 'Barcode', height, overlay, className, style, ...rest }) => {
  const widths = React.useMemo(() => encodeITF(value), [value]);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 0;
  const rects: React.ReactNode[] = [];
  widths.forEach((wd, i) => {
    if (i % 2 === 0) rects.push(<rect key={i} x={x} y={0} width={wd} height={1} />);
    x += wd;
  });
  const void_ = overlay != null && overlay !== false;
  return (
    <figure
      className={['barcode', void_ ? 'is-void' : '', className || ''].filter(Boolean).join(' ')}
      style={height ? ({ ['--barcode-h' as string]: height + 'px', ...style } as React.CSSProperties) : style}
      {...rest}
    >
      <div className="barcode-code">
        <svg className="barcode-bars" viewBox={`0 0 ${total || 1} 1`} preserveAspectRatio="none" role="img" aria-label={label}>
          {rects}
        </svg>
        {void_ && <div className="barcode-overlay">{overlay}</div>}
      </div>
      {caption != null && caption !== false && <figcaption className="barcode-caption">{caption}</figcaption>}
    </figure>
  );
};

export default Barcode;
