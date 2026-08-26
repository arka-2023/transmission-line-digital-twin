/**
 * graphGenerators.ts
 * -----------------------------------------------------------------------------
 * Dataset builders for the interactive graph gallery. Per the digital-twin
 * architecture, every curve is produced by the SAME engine:
 *
 *     clone the current input → change ONE parameter → recalculate → extract y
 *
 * This guarantees all graphs stay mathematically consistent with the dashboard.
 * Non-finite y-values become `null` so a single bad point cannot crash a chart
 * (Recharts renders a gap instead).
 */

import { calculateTransmissionLine } from "@/lib/transmissionLine";
import { magnitude } from "@/lib/complex";
import { wattsToMw, voltsToKv } from "@/lib/units";
import type { TransmissionLineInput, TransmissionLineResult } from "@/types/transmission";

export interface ChartPoint {
  x: number;
  [series: string]: number | null;
}

export interface GeneratedChart {
  points: ChartPoint[];
  /** The current operating point, for an exact on-curve marker. */
  operating: { x: number; values: Record<string, number> };
}

/** Inclusive linear range of `steps` samples from `from` to `to`. */
function linspace(from: number, to: number, steps: number): number[] {
  if (steps < 2) return [from];
  const out: number[] = [];
  const dx = (to - from) / (steps - 1);
  for (let i = 0; i < steps; i += 1) out.push(from + dx * i);
  return out;
}

/** Coerce a computed y to a finite number or null (chart-safe). */
function safe(y: number): number | null {
  return Number.isFinite(y) ? y : null;
}

const DEFAULT_STEPS = 81;

type Extractor = (r: TransmissionLineResult) => Record<string, number>;

/**
 * Generic single-parameter sweep. Clones `base`, overrides `key` across the
 * range, recalculates, and applies `extract` to build each point.
 */
function sweep(
  base: TransmissionLineInput,
  key: keyof TransmissionLineInput,
  from: number,
  to: number,
  extract: Extractor,
  steps = DEFAULT_STEPS,
): GeneratedChart {
  const xs = linspace(from, to, steps);
  const points: ChartPoint[] = xs.map((x) => {
    const trial = { ...base, [key]: x } as TransmissionLineInput;
    const values = extract(calculateTransmissionLine(trial));
    const point: ChartPoint = { x };
    for (const [k, v] of Object.entries(values)) point[k] = safe(v);
    return point;
  });
  const operatingResult = calculateTransmissionLine(base);
  return {
    points,
    operating: { x: base[key] as number, values: extract(operatingResult) },
  };
}

// --- Range helpers (per spec §21) -------------------------------------------
const lengthRange = (i: TransmissionLineInput): [number, number] => [1, Math.max(100, 2 * i.lengthKm)];
const loadRange = (i: TransmissionLineInput): [number, number] => [0.1, Math.max(10, 2 * i.loadMW)];
const pfRange = (): [number, number] => [0.5, 1.0];
const resistanceRange = (i: TransmissionLineInput): [number, number] => [0.05, Math.max(1, 2 * i.resistanceOhmPerKm)];
const inductanceRange = (i: TransmissionLineInput): [number, number] => [0.1, Math.max(3, 2 * i.inductanceMhPerKm)];

// --- Extractors --------------------------------------------------------------
const vrPercent: Extractor = (r) => ({ vr: r.performance.voltageRegulationPercent });
const efficiencyPercent: Extractor = (r) => ({ eta: r.performance.efficiencyPercent });
const sendingVoltageKv: Extractor = (r) => ({ vsLL: voltsToKv(r.sending.lineVoltageMagV) });
const lossMw: Extractor = (r) => ({ loss: wattsToMw(r.performance.copperLossW) });
const abcdMagnitudes: Extractor = (r) => ({
  A: magnitude(r.abcd.A.rect),
  B: magnitude(r.abcd.B.rect),
  C: magnitude(r.abcd.C.rect),
  D: magnitude(r.abcd.D.rect),
});
const bComponents: Extractor = (r) => ({
  reB: r.abcd.B.rect.re,
  imB: r.abcd.B.rect.im,
  magB: magnitude(r.abcd.B.rect),
});

// --- Public generators (§20) -------------------------------------------------

/** Graph 1: Voltage Regulation vs Line Length. */
export const vrVsLength = (i: TransmissionLineInput) =>
  sweep(i, "lengthKm", ...lengthRange(i), vrPercent);

/** Graph 2: Voltage Regulation vs Load Power. */
export const vrVsLoad = (i: TransmissionLineInput) =>
  sweep(i, "loadMW", ...loadRange(i), vrPercent);

/** Graph 3: Voltage Regulation vs Power Factor. */
export const vrVsPowerFactor = (i: TransmissionLineInput) =>
  sweep(i, "powerFactor", ...pfRange(), vrPercent);

/** Graph 4: Voltage Regulation vs Resistance (Ω/km). */
export const vrVsResistance = (i: TransmissionLineInput) =>
  sweep(i, "resistanceOhmPerKm", ...resistanceRange(i), vrPercent);

/** Graph 5: Voltage Regulation vs Inductance (mH/km). */
export const vrVsInductance = (i: TransmissionLineInput) =>
  sweep(i, "inductanceMhPerKm", ...inductanceRange(i), vrPercent);

/** Graph 6: Sending-end line-to-line Voltage vs Load. */
export const sendingVoltageVsLoad = (i: TransmissionLineInput) =>
  sweep(i, "loadMW", ...loadRange(i), sendingVoltageKv);

/** Graph 7: Transmission Efficiency vs Load. */
export const efficiencyVsLoad = (i: TransmissionLineInput) =>
  sweep(i, "loadMW", ...loadRange(i), efficiencyPercent);

/** Graph 8: Power Loss vs Line Length. */
export const lossVsLength = (i: TransmissionLineInput) =>
  sweep(i, "lengthKm", ...lengthRange(i), lossMw);

/**
 * Graph 9: Power Loss vs Current. Loss = 3·I²·R with the operating R held
 * fixed — this IS the engine's copper-loss law, parameterised by current
 * (current is a derived quantity, not a direct input). Range: 0 → ~2·I_op.
 */
export function lossVsCurrent(i: TransmissionLineInput): GeneratedChart {
  const op = calculateTransmissionLine(i);
  const R = op.impedance.totalResistanceOhm;
  const Iop = op.receiving.current.polar.magnitude;
  const iMax = Iop > 0 ? 2 * Iop : 500;
  const xs = linspace(0, iMax, DEFAULT_STEPS);
  const points: ChartPoint[] = xs.map((I) => ({ x: I, loss: safe(wattsToMw(3 * I * I * R)) }));
  return { points, operating: { x: Iop, values: { loss: wattsToMw(3 * Iop * Iop * R) } } };
}

/** Graph 10: ABCD parameter magnitudes vs Line Length. */
export const abcdVsLength = (i: TransmissionLineInput) =>
  sweep(i, "lengthKm", ...lengthRange(i), abcdMagnitudes);

/** Graph 10 (variant): B-parameter components Re(B), Im(B), |B| vs Line Length. */
export const bParamVsLength = (i: TransmissionLineInput) =>
  sweep(i, "lengthKm", ...lengthRange(i), bComponents);
