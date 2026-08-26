/**
 * theme.ts
 * -----------------------------------------------------------------------------
 * Literal color values for charts & the phasor diagram. Kept as concrete hsl()
 * strings (not CSS variables) because SVG presentation attributes used by
 * Recharts don't reliably resolve `var(--x)`. These mirror the --signal-* tokens
 * in globals.css.
 */

export const CHART_COLORS = {
  cyan: "hsl(190, 90%, 55%)",
  blue: "hsl(212, 90%, 63%)",
  indigo: "hsl(245, 78%, 70%)",
  amber: "hsl(38, 95%, 58%)",
  green: "hsl(150, 68%, 50%)",
  red: "hsl(0, 80%, 64%)",
  violet: "hsl(270, 75%, 70%)",
} as const;

export const AXIS_COLOR = "hsl(215, 20%, 68%)";
export const GRID_COLOR = "hsl(215, 28%, 26%)";
export const MARKER_COLOR = "hsl(48, 100%, 67%)"; // operating-point highlight

/** Semantic phasor colors (shared by phasor diagram & related displays). */
export const PHASOR_COLORS = {
  Vr: CHART_COLORS.cyan,
  Ir: CHART_COLORS.amber,
  Vs: CHART_COLORS.indigo,
  dV: CHART_COLORS.red,
} as const;
