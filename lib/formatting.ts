/**
 * formatting.ts
 * -----------------------------------------------------------------------------
 * Display-only number & phasor formatting. Rounding happens HERE, never inside
 * the engine. Every formatter is NaN/Infinity-safe and falls back to an em dash
 * so the UI can never render "NaN"/"undefined"/"Infinity".
 */

import { type Complex } from "@/lib/complex";
import { varToMvar, vaToMva, voltsToKv, wattsToKw, wattsToMw } from "@/lib/units";

const EMDASH = "—";

/** Safe fixed-decimal formatting with thousands separators. */
export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return EMDASH;
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** A value paired with its (possibly auto-scaled) unit. */
export interface ScaledValue {
  value: string;
  unit: string;
  /** Numeric value in the scaled unit (for aria-labels / exports). */
  raw: number;
}

/** Format a plain value with a fixed unit, no scaling. */
export function withUnit(value: number, unit: string, decimals = 2): ScaledValue {
  return { value: formatNumber(value, decimals), unit, raw: value };
}

/** Auto-scale real power (W) to W / kW / MW. */
export function formatPower(watts: number, decimals = 3): ScaledValue {
  if (!Number.isFinite(watts)) return { value: EMDASH, unit: "MW", raw: NaN };
  const abs = Math.abs(watts);
  if (abs >= 1_000_000 || abs === 0) {
    return { value: formatNumber(wattsToMw(watts), decimals), unit: "MW", raw: wattsToMw(watts) };
  }
  if (abs >= 1_000) {
    return { value: formatNumber(wattsToKw(watts), decimals), unit: "kW", raw: wattsToKw(watts) };
  }
  return { value: formatNumber(watts, decimals), unit: "W", raw: watts };
}

/** Reactive power (var) shown in Mvar. */
export function formatReactive(vars: number, decimals = 3): ScaledValue {
  return { value: formatNumber(varToMvar(vars), decimals), unit: "Mvar", raw: varToMvar(vars) };
}

/** Apparent power (VA) shown in MVA. */
export function formatApparent(va: number, decimals = 3): ScaledValue {
  return { value: formatNumber(vaToMva(va), decimals), unit: "MVA", raw: vaToMva(va) };
}

/** Voltage (V) auto-scaled to V / kV. */
export function formatVoltage(volts: number, decimals = 3): ScaledValue {
  if (!Number.isFinite(volts)) return { value: EMDASH, unit: "kV", raw: NaN };
  if (Math.abs(volts) >= 1_000) {
    return { value: formatNumber(voltsToKv(volts), decimals), unit: "kV", raw: voltsToKv(volts) };
  }
  return { value: formatNumber(volts, decimals), unit: "V", raw: volts };
}

/** Current (A) with fixed unit. */
export function formatCurrent(amps: number, decimals = 3): ScaledValue {
  return withUnit(amps, "A", decimals);
}

/** Impedance / resistance / reactance (Ω). */
export function formatOhm(ohms: number, decimals = 4): ScaledValue {
  return withUnit(ohms, "Ω", decimals);
}

/** Angle in degrees, e.g. "49.6745°". */
export function formatAngle(deg: number, decimals = 4): string {
  if (!Number.isFinite(deg)) return EMDASH;
  return `${formatNumber(deg, decimals)}°`;
}

/** Percentage, e.g. "126.31 %". */
export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return EMDASH;
  return `${formatNumber(value, decimals)} %`;
}

/**
 * Rectangular complex string: "16.0000 + j18.8496".
 * Uses a proper unicode minus for the imaginary sign when negative.
 */
export function formatRect(z: Complex, decimals = 4, unit = ""): string {
  if (!Number.isFinite(z.re) || !Number.isFinite(z.im)) return EMDASH;
  const sign = z.im >= 0 ? "+" : "−";
  const suffix = unit ? ` ${unit}` : "";
  return `${formatNumber(z.re, decimals)} ${sign} j${formatNumber(Math.abs(z.im), decimals)}${suffix}`;
}

/**
 * Polar complex string: "24.7246 ∠ 49.6745°".
 */
export function formatPolar(
  magnitude: number,
  angleDeg: number,
  magDecimals = 4,
  angDecimals = 4,
  unit = "",
): string {
  if (!Number.isFinite(magnitude) || !Number.isFinite(angleDeg)) return EMDASH;
  const suffix = unit ? ` ${unit}` : "";
  return `${formatNumber(magnitude, magDecimals)} ∠ ${formatNumber(angleDeg, angDecimals)}°${suffix}`;
}

/** Compact number for chart axis ticks (auto precision). */
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 0.01 || abs >= 100_000)) {
    return value.toExponential(1);
  }
  if (abs >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (abs >= 10) return value.toFixed(1);
  return value.toFixed(2);
}
