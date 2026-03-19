// Palette Generator — generate color palettes from a base color.
// Supports: complementary, analogous, triadic, split-complementary, monochromatic.

import {
  parseColor,
  rgbToHsl,
  hslToRgb,
  rgbToHex,
  type RGB,
  type HSL,
} from "./color-converter.js";

export type PaletteType =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split-complementary"
  | "monochromatic";

interface PaletteColor {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  role: string;
}

interface PaletteResult {
  type: PaletteType;
  base: string;
  colors: PaletteColor[];
}

function hslColor(h: number, s: number, l: number, role: string): PaletteColor {
  const hNorm = ((h % 360) + 360) % 360;
  const sNorm = Math.max(0, Math.min(100, s));
  const lNorm = Math.max(0, Math.min(100, l));
  const hsl: HSL = { h: Math.round(hNorm * 100) / 100, s: Math.round(sNorm * 100) / 100, l: Math.round(lNorm * 100) / 100 };
  const rgb = hslToRgb(hsl);
  return {
    hex: rgbToHex(rgb),
    rgb,
    hsl,
    role,
  };
}

function generateComplementary(hsl: HSL): PaletteColor[] {
  return [
    hslColor(hsl.h, hsl.s, hsl.l, "base"),
    hslColor(hsl.h + 180, hsl.s, hsl.l, "complementary"),
  ];
}

function generateAnalogous(hsl: HSL): PaletteColor[] {
  return [
    hslColor(hsl.h - 30, hsl.s, hsl.l, "analogous -30"),
    hslColor(hsl.h - 15, hsl.s, hsl.l, "analogous -15"),
    hslColor(hsl.h, hsl.s, hsl.l, "base"),
    hslColor(hsl.h + 15, hsl.s, hsl.l, "analogous +15"),
    hslColor(hsl.h + 30, hsl.s, hsl.l, "analogous +30"),
  ];
}

function generateTriadic(hsl: HSL): PaletteColor[] {
  return [
    hslColor(hsl.h, hsl.s, hsl.l, "base"),
    hslColor(hsl.h + 120, hsl.s, hsl.l, "triadic +120"),
    hslColor(hsl.h + 240, hsl.s, hsl.l, "triadic +240"),
  ];
}

function generateSplitComplementary(hsl: HSL): PaletteColor[] {
  return [
    hslColor(hsl.h, hsl.s, hsl.l, "base"),
    hslColor(hsl.h + 150, hsl.s, hsl.l, "split-complementary +150"),
    hslColor(hsl.h + 210, hsl.s, hsl.l, "split-complementary +210"),
  ];
}

function generateMonochromatic(hsl: HSL): PaletteColor[] {
  return [
    hslColor(hsl.h, hsl.s, Math.max(hsl.l - 30, 5), "darkest"),
    hslColor(hsl.h, hsl.s, Math.max(hsl.l - 15, 10), "darker"),
    hslColor(hsl.h, hsl.s, hsl.l, "base"),
    hslColor(hsl.h, hsl.s, Math.min(hsl.l + 15, 90), "lighter"),
    hslColor(hsl.h, hsl.s, Math.min(hsl.l + 30, 95), "lightest"),
  ];
}

export function generatePalette(
  color: string,
  type: PaletteType
): PaletteResult {
  const rgb = parseColor(color);
  const hsl = rgbToHsl(rgb);

  let colors: PaletteColor[];

  switch (type) {
    case "complementary":
      colors = generateComplementary(hsl);
      break;
    case "analogous":
      colors = generateAnalogous(hsl);
      break;
    case "triadic":
      colors = generateTriadic(hsl);
      break;
    case "split-complementary":
      colors = generateSplitComplementary(hsl);
      break;
    case "monochromatic":
      colors = generateMonochromatic(hsl);
      break;
    default:
      throw new Error(
        `Unknown palette type: "${type}". Use: complementary, analogous, triadic, split-complementary, monochromatic`
      );
  }

  return {
    type,
    base: rgbToHex(rgb),
    colors,
  };
}
