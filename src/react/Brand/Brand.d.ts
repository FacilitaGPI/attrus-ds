import * as React from 'react';
export type BrandTone = 'dark' | 'light' | 'auto';
export interface BrandMarkProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'height'> {
  /** dark = logo ink for light grounds · light = white for dark grounds · auto = follows [data-theme]. Default 'auto'. */
  tone?: BrandTone;
  /** Rendered height in px; width follows the artwork's ratio. Default 20. */
  height?: number;
  /** Accessible name. Default "ATTRUS". Pass "" when the mark sits beside the same name in text. */
  label?: string;
}
/** ATTRUS wordmark (L-47), inline SVG in currentColor. */
export declare const Wordmark: React.FC<BrandMarkProps>;
/** ATTRUS apex glyph (L-47), inline SVG in currentColor. */
export declare const Glyph: React.FC<BrandMarkProps>;
export declare const Brand: { Wordmark: typeof Wordmark; Glyph: typeof Glyph };
export default Brand;
