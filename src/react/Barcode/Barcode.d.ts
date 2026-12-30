import * as React from 'react';

/** Bar and space widths (narrow 1, wide 3), alternating, starting with a bar. */
export declare function encodeITF(value: string): number[];

export interface BarcodeProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** The digits to encode (Interleaved 2 of 5). */
  value: string;
  /** Text under the bars, e.g. the Boleto typable line. */
  caption?: React.ReactNode;
  /** Accessible name of the bars. Default "Barcode". */
  label?: string;
  /** Bar height in px. Default 64. */
  height?: number;
  /** State on top (e.g. a Pill "Expired"): fades the bars, strikes the caption. */
  overlay?: React.ReactNode;
}

/** Scannable ITF barcode (Boleto) with caption and optional state overlay. */
export declare const Barcode: React.FC<BarcodeProps>;
export default Barcode;
