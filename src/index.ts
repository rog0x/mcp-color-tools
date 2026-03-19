#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { convertColor } from "./tools/color-converter.js";
import { generatePalette, type PaletteType } from "./tools/palette-generator.js";
import { checkContrast } from "./tools/contrast-checker.js";
import { colorMix, type MixOperation } from "./tools/color-mixer.js";
import { generateGradient, type GradientType, type ColorStop } from "./tools/css-gradient.js";

const server = new Server(
  {
    name: "mcp-color-tools",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "color_convert",
      description:
        "Convert a color between formats: HEX, RGB, HSL, HSV, CMYK. Accepts any format as input and returns all formats.",
      inputSchema: {
        type: "object" as const,
        properties: {
          color: {
            type: "string",
            description:
              "Color in any format: HEX (#ff0000), RGB (rgb(255,0,0)), HSL (hsl(0,100%,50%)), HSV (hsv(0,100%,100%)), CMYK (cmyk(0,100,100,0))",
          },
        },
        required: ["color"],
      },
    },
    {
      name: "palette_generate",
      description:
        "Generate a color palette from a base color. Types: complementary, analogous, triadic, split-complementary, monochromatic.",
      inputSchema: {
        type: "object" as const,
        properties: {
          color: {
            type: "string",
            description: "Base color in any supported format",
          },
          type: {
            type: "string",
            description:
              "Palette type: complementary, analogous, triadic, split-complementary, monochromatic",
            enum: [
              "complementary",
              "analogous",
              "triadic",
              "split-complementary",
              "monochromatic",
            ],
          },
        },
        required: ["color", "type"],
      },
    },
    {
      name: "contrast_check",
      description:
        "Check WCAG contrast ratio between two colors. Reports AA/AAA compliance for normal text, large text, and UI components.",
      inputSchema: {
        type: "object" as const,
        properties: {
          color1: {
            type: "string",
            description: "First color (foreground) in any supported format",
          },
          color2: {
            type: "string",
            description: "Second color (background) in any supported format",
          },
        },
        required: ["color1", "color2"],
      },
    },
    {
      name: "color_mix",
      description:
        "Mix, blend, lighten, darken, saturate, or desaturate colors. For mix/blend provide 2+ colors; for lighten/darken/saturate/desaturate provide 1 color and an amount.",
      inputSchema: {
        type: "object" as const,
        properties: {
          operation: {
            type: "string",
            description:
              "Operation: mix, blend, lighten, darken, saturate, desaturate",
            enum: [
              "mix",
              "blend",
              "lighten",
              "darken",
              "saturate",
              "desaturate",
            ],
          },
          colors: {
            type: "array",
            items: { type: "string" },
            description: "Array of colors in any supported format",
          },
          weights: {
            type: "array",
            items: { type: "number" },
            description:
              "Optional weights for mixing (same length as colors). Default: equal weights.",
          },
          ratio: {
            type: "number",
            description:
              "Blend ratio from 0 (first color) to 1 (second color). Default: 0.5.",
          },
          amount: {
            type: "number",
            description:
              "Amount for lighten/darken/saturate/desaturate (0-100). Default: 10.",
          },
        },
        required: ["operation", "colors"],
      },
    },
    {
      name: "css_gradient",
      description:
        "Generate CSS gradient code. Supports linear, radial, and conic gradients with direction, stops, and browser prefixes.",
      inputSchema: {
        type: "object" as const,
        properties: {
          type: {
            type: "string",
            description: "Gradient type: linear, radial, conic",
            enum: ["linear", "radial", "conic"],
          },
          colors: {
            type: "array",
            items: {
              oneOf: [
                { type: "string" },
                {
                  type: "object",
                  properties: {
                    color: { type: "string" },
                    position: {
                      type: "number",
                      description: "Stop position as percentage (0-100)",
                    },
                  },
                  required: ["color"],
                },
              ],
            },
            description:
              "Array of colors (strings) or color stops ({color, position}). Minimum 2.",
          },
          direction: {
            type: "string",
            description:
              "Direction/shape. Linear: 'to right', '45deg'. Radial: 'circle at center', 'ellipse at top'. Conic: 'from 0deg at center'.",
          },
          includePrefix: {
            type: "boolean",
            description:
              "Include -webkit- browser prefix. Default: true.",
          },
        },
        required: ["type", "colors"],
      },
    },
  ],
}));

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "color_convert": {
        const result = convertColor(args?.color as string);
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "palette_generate": {
        const result = generatePalette(
          args?.color as string,
          args?.type as PaletteType
        );
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "contrast_check": {
        const result = checkContrast(
          args?.color1 as string,
          args?.color2 as string
        );
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "color_mix": {
        const result = colorMix({
          operation: args?.operation as MixOperation,
          colors: args?.colors as string[],
          weights: args?.weights as number[] | undefined,
          ratio: args?.ratio as number | undefined,
          amount: args?.amount as number | undefined,
        });
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      case "css_gradient": {
        const result = generateGradient({
          type: args?.type as GradientType,
          colors: args?.colors as (string | ColorStop)[],
          direction: args?.direction as string | undefined,
          includePrefix: args?.includePrefix as boolean | undefined,
        });
        return {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: "text", text: `Error: ${message}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Color Tools server running on stdio");
}

main().catch(console.error);
