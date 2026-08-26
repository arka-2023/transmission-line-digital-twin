/**
 * units.ts
 * -----------------------------------------------------------------------------
 * Unit-conversion helpers. The engine computes exclusively in SI units
 * (V, A, W, Ω, H, rad, S). Convert at the UI boundary only — never mix
 * kV/MW/mH inside a calculation.
 */

export const SQRT3 = Math.sqrt(3);

// Voltage --------------------------------------------------------------------
export const kvToVolts = (kv: number): number => kv * 1_000;
export const voltsToKv = (v: number): number => v / 1_000;

// Power ----------------------------------------------------------------------
export const mwToWatts = (mw: number): number => mw * 1_000_000;
export const wattsToMw = (w: number): number => w / 1_000_000;
export const varToMvar = (v: number): number => v / 1_000_000;
export const vaToMva = (va: number): number => va / 1_000_000;
export const wattsToKw = (w: number): number => w / 1_000;

// Inductance -----------------------------------------------------------------
/** milli-henry per km -> henry per km. */
export const mhPerKmToHPerKm = (mh: number): number => mh / 1_000;

// Angles ---------------------------------------------------------------------
export const degToRad = (deg: number): number => (deg * Math.PI) / 180;
export const radToDeg = (rad: number): number => (rad * 180) / Math.PI;

/**
 * Three-phase line-to-line voltage -> phase (line-to-neutral) voltage.
 * V_phase = V_LL / √3
 */
export const lineToPhaseVoltage = (lineToLineV: number): number => lineToLineV / SQRT3;

/**
 * Phase (line-to-neutral) voltage -> line-to-line voltage.
 * V_LL = √3 · V_phase
 */
export const phaseToLineVoltage = (phaseV: number): number => phaseV * SQRT3;
