// Contrast Checker — check WCAG contrast ratio between two colors.
// Reports AA/AAA compliance for normal and large text.

import { parseColor, rgbToHex, type RGB } from "./color-converter.js";

interface ContrastResult {
  color1: { hex: string; rgb: RGB };
  color2: { hex: string; rgb: RGB };
  ratio: number;
  ratioString: string;
  wcag: {
    aa: {
      normalText: boolean;
      largeText: boolean;
      uiComponents: boolean;
    };
    aaa: {
      normalText: boolean;
      largeText: boolean;
    };
  };
  rating: string;
}

function relativeLuminance(rgb: RGB): number {
  const toLinear = (c: number): number => {
    const srgb = c / 255;
    return srgb <= 0.04045
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  };

  const r = toLinear(rgb.r);
  const g = toLinear(rgb.g);
  const b = toLinear(rgb.b);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(lum1: number, lum2: number): number {
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

function getRating(ratio: number): string {
  if (ratio >= 7) return "Excellent (AAA)";
  if (ratio >= 4.5) return "Good (AA normal text)";
  if (ratio >= 3) return "Acceptable (AA large text only)";
  return "Poor (fails WCAG AA)";
}

export function checkContrast(color1: string, color2: string): ContrastResult {
  const rgb1 = parseColor(color1);
  const rgb2 = parseColor(color2);

  const lum1 = relativeLuminance(rgb1);
  const lum2 = relativeLuminance(rgb2);
  const ratio = contrastRatio(lum1, lum2);
  const rounded = Math.round(ratio * 100) / 100;

  return {
    color1: { hex: rgbToHex(rgb1), rgb: rgb1 },
    color2: { hex: rgbToHex(rgb2), rgb: rgb2 },
    ratio: rounded,
    ratioString: `${rounded}:1`,
    wcag: {
      aa: {
        normalText: ratio >= 4.5,
        largeText: ratio >= 3,
        uiComponents: ratio >= 3,
      },
      aaa: {
        normalText: ratio >= 7,
        largeText: ratio >= 4.5,
      },
    },
    rating: getRating(ratio),
  };
}
