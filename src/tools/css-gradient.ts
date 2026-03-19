// CSS Gradient Generator — generate CSS gradient code from colors.
// Supports linear, radial, and conic gradients with direction, stops, and browser prefixes.

import { parseColor, rgbToHex } from "./color-converter.js";

export type GradientType = "linear" | "radial" | "conic";

export interface ColorStop {
  color: string;
  position?: number; // percentage 0-100
}

export interface GradientRequest {
  type: GradientType;
  colors: (string | ColorStop)[];
  direction?: string;       // e.g. "to right", "45deg", "circle", "from 0deg"
  includePrefix?: boolean;  // include -webkit- prefix (default true)
}

interface GradientResult {
  type: GradientType;
  css: string;
  cssWithPrefix: string;
  cssProperty: string;
  stops: { hex: string; position: string }[];
}

function normalizeStops(
  colors: (string | ColorStop)[]
): { hex: string; position: string }[] {
  if (colors.length < 2) {
    throw new Error("Gradient requires at least 2 colors");
  }

  return colors.map((entry, index) => {
    let colorStr: string;
    let pos: number | undefined;

    if (typeof entry === "string") {
      colorStr = entry;
    } else {
      colorStr = entry.color;
      pos = entry.position;
    }

    const rgb = parseColor(colorStr);
    const hex = rgbToHex(rgb);

    // Auto-distribute if no position given
    if (pos === undefined) {
      pos = colors.length === 1 ? 0 : (index / (colors.length - 1)) * 100;
    }

    return {
      hex,
      position: `${Math.round(pos)}%`,
    };
  });
}

function buildStopsString(stops: { hex: string; position: string }[]): string {
  return stops.map((s) => `${s.hex} ${s.position}`).join(", ");
}

function buildLinearGradient(
  stops: { hex: string; position: string }[],
  direction: string
): { standard: string; prefixed: string } {
  const stopsStr = buildStopsString(stops);
  const standard = `linear-gradient(${direction}, ${stopsStr})`;
  const prefixed = `-webkit-linear-gradient(${direction}, ${stopsStr})`;
  return { standard, prefixed };
}

function buildRadialGradient(
  stops: { hex: string; position: string }[],
  shape: string
): { standard: string; prefixed: string } {
  const stopsStr = buildStopsString(stops);
  const standard = `radial-gradient(${shape}, ${stopsStr})`;
  const prefixed = `-webkit-radial-gradient(${shape}, ${stopsStr})`;
  return { standard, prefixed };
}

function buildConicGradient(
  stops: { hex: string; position: string }[],
  direction: string
): { standard: string; prefixed: string } {
  const stopsStr = buildStopsString(stops);
  const standard = `conic-gradient(${direction}, ${stopsStr})`;
  // conic-gradient has limited prefix support but include for completeness
  const prefixed = `-webkit-conic-gradient(${direction}, ${stopsStr})`;
  return { standard, prefixed };
}

export function generateGradient(req: GradientRequest): GradientResult {
  const stops = normalizeStops(req.colors);
  const includePrefix = req.includePrefix !== false;

  let standard: string;
  let prefixed: string;

  switch (req.type) {
    case "linear": {
      const direction = req.direction || "to right";
      const result = buildLinearGradient(stops, direction);
      standard = result.standard;
      prefixed = result.prefixed;
      break;
    }
    case "radial": {
      const shape = req.direction || "circle at center";
      const result = buildRadialGradient(stops, shape);
      standard = result.standard;
      prefixed = result.prefixed;
      break;
    }
    case "conic": {
      const direction = req.direction || "from 0deg at center";
      const result = buildConicGradient(stops, direction);
      standard = result.standard;
      prefixed = result.prefixed;
      break;
    }
    default:
      throw new Error(
        `Unknown gradient type: "${req.type}". Use: linear, radial, conic`
      );
  }

  const cssProperty = `background: ${standard};`;
  const cssWithPrefix = includePrefix
    ? `background: ${prefixed};\nbackground: ${standard};`
    : cssProperty;

  return {
    type: req.type,
    css: standard,
    cssWithPrefix,
    cssProperty,
    stops,
  };
}
