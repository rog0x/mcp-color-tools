// Color Mixer — mix colors, blend, lighten, darken, saturate, desaturate.

import {
  parseColor,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  type RGB,
  type HSL,
} from "./color-converter.js";

interface MixedColor {
  hex: string;
  rgb: RGB;
  hsl: HSL;
}

function formatResult(rgb: RGB): MixedColor {
  return {
    hex: rgbToHex(rgb),
    rgb,
    hsl: rgbToHsl(rgb),
  };
}

function clampRgb(rgb: RGB): RGB {
  return {
    r: Math.max(0, Math.min(255, Math.round(rgb.r))),
    g: Math.max(0, Math.min(255, Math.round(rgb.g))),
    b: Math.max(0, Math.min(255, Math.round(rgb.b))),
  };
}

function clampHsl(hsl: HSL): HSL {
  return {
    h: ((hsl.h % 360) + 360) % 360,
    s: Math.max(0, Math.min(100, hsl.s)),
    l: Math.max(0, Math.min(100, hsl.l)),
  };
}

// Mix two or more colors in specified ratios (weighted average in RGB space)
export function mixColors(
  colors: string[],
  weights?: number[]
): MixedColor {
  if (colors.length < 2) {
    throw new Error("Provide at least 2 colors to mix");
  }

  const rgbColors = colors.map((c) => parseColor(c));

  // Default to equal weights
  const w = weights && weights.length === colors.length
    ? weights
    : colors.map(() => 1);

  const totalWeight = w.reduce((sum, v) => sum + v, 0);
  if (totalWeight === 0) throw new Error("Total weight cannot be zero");

  let r = 0, g = 0, b = 0;
  for (let i = 0; i < rgbColors.length; i++) {
    const ratio = w[i] / totalWeight;
    r += rgbColors[i].r * ratio;
    g += rgbColors[i].g * ratio;
    b += rgbColors[i].b * ratio;
  }

  const result = clampRgb({ r, g, b });
  return formatResult(result);
}

// Blend two colors at a given ratio (0 = color1, 1 = color2)
export function blendColors(
  color1: string,
  color2: string,
  ratio: number = 0.5
): MixedColor {
  const t = Math.max(0, Math.min(1, ratio));
  const rgb1 = parseColor(color1);
  const rgb2 = parseColor(color2);

  const result = clampRgb({
    r: rgb1.r + (rgb2.r - rgb1.r) * t,
    g: rgb1.g + (rgb2.g - rgb1.g) * t,
    b: rgb1.b + (rgb2.b - rgb1.b) * t,
  });

  return formatResult(result);
}

// Lighten a color by a percentage (0-100)
export function lightenColor(color: string, amount: number = 10): MixedColor {
  const rgb = parseColor(color);
  const hsl = rgbToHsl(rgb);
  const adjusted = clampHsl({ ...hsl, l: hsl.l + amount });
  const result = hslToRgb(adjusted);
  return formatResult(result);
}

// Darken a color by a percentage (0-100)
export function darkenColor(color: string, amount: number = 10): MixedColor {
  const rgb = parseColor(color);
  const hsl = rgbToHsl(rgb);
  const adjusted = clampHsl({ ...hsl, l: hsl.l - amount });
  const result = hslToRgb(adjusted);
  return formatResult(result);
}

// Saturate a color by a percentage (0-100)
export function saturateColor(color: string, amount: number = 10): MixedColor {
  const rgb = parseColor(color);
  const hsl = rgbToHsl(rgb);
  const adjusted = clampHsl({ ...hsl, s: hsl.s + amount });
  const result = hslToRgb(adjusted);
  return formatResult(result);
}

// Desaturate a color by a percentage (0-100)
export function desaturateColor(color: string, amount: number = 10): MixedColor {
  const rgb = parseColor(color);
  const hsl = rgbToHsl(rgb);
  const adjusted = clampHsl({ ...hsl, s: hsl.s - amount });
  const result = hslToRgb(adjusted);
  return formatResult(result);
}

export type MixOperation =
  | "mix"
  | "blend"
  | "lighten"
  | "darken"
  | "saturate"
  | "desaturate";

export interface MixRequest {
  operation: MixOperation;
  colors: string[];
  weights?: number[];
  ratio?: number;
  amount?: number;
}

export function colorMix(req: MixRequest): MixedColor {
  switch (req.operation) {
    case "mix":
      return mixColors(req.colors, req.weights);
    case "blend":
      if (req.colors.length < 2)
        throw new Error("Blend requires exactly 2 colors");
      return blendColors(req.colors[0], req.colors[1], req.ratio ?? 0.5);
    case "lighten":
      return lightenColor(req.colors[0], req.amount ?? 10);
    case "darken":
      return darkenColor(req.colors[0], req.amount ?? 10);
    case "saturate":
      return saturateColor(req.colors[0], req.amount ?? 10);
    case "desaturate":
      return desaturateColor(req.colors[0], req.amount ?? 10);
    default:
      throw new Error(
        `Unknown operation: "${req.operation}". Use: mix, blend, lighten, darken, saturate, desaturate`
      );
  }
}
