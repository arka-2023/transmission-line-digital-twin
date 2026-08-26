/**
 * types/transmission.ts
 * -----------------------------------------------------------------------------
 * Strong types shared by the deterministic transmission-line engine and the UI.
 * The engine works internally in SI units; inputs are given in engineering
 * units (kV, MW, mH/km, ...) and converted at the boundary.
 */

import type { Complex, Polar } from "@/lib/complex";

export type PowerFactorType = "lagging" | "leading";

/** User-facing input, expressed in convenient engineering units. */
export interface TransmissionLineInput {
  /** Receiving-end line-to-line voltage, kV. */
  lineVoltageKV: number;
  /** System frequency, Hz. */
  frequencyHz: number;
  /** Line length, km. */
  lengthKm: number;
  /** Series resistance per unit length, Ω/km. */
  resistanceOhmPerKm: number;
  /** Series inductance per unit length, mH/km. */
  inductanceMhPerKm: number;
  /** Three-phase real load power at the receiving end, MW. */
  loadMW: number;
  /** Load power factor, 0 < PF <= 1. */
  powerFactor: number;
  /** Whether the load PF is lagging (inductive) or leading (capacitive). */
  powerFactorType: PowerFactorType;
}

/** A phasor reported in both rectangular and polar form (SI units). */
export interface PhasorReport {
  rect: Complex;
  polar: Polar;
}

/** Series impedance block (Part A). */
export interface ImpedanceResult {
  /** Total resistance R = r·l, Ω. */
  totalResistanceOhm: number;
  /** Total reactance X = ω·L·l, Ω. */
  totalReactanceOhm: number;
  /** Angular frequency ω = 2πf, rad/s. */
  omega: number;
  /** Per-km reactance, Ω/km. */
  reactancePerKmOhm: number;
  /** Series impedance Z = R + jX, Ω. */
  Z: PhasorReport;
}

/** ABCD two-port constants (Part B). */
export interface AbcdResult {
  A: PhasorReport; // dimensionless
  B: PhasorReport; // Ω
  C: PhasorReport; // S
  D: PhasorReport; // dimensionless
}

/** Receiving-end quantities (Part C). */
export interface ReceivingEndResult {
  /** Phase (line-to-neutral) voltage, V, used as the phasor reference (∠0°). */
  phaseVoltage: PhasorReport;
  /** Line-to-line voltage magnitude, V. */
  lineVoltageMagV: number;
  /** Receiving-end current phasor, A. */
  current: PhasorReport;
  /** Load angle φ = arccos(PF), degrees (sign per PF type). */
  loadAngleDeg: number;
  /** Three-phase active power P_R, W. */
  activePowerW: number;
  /** Three-phase reactive power Q_R, var (positive = absorbed/lagging). */
  reactivePowerVar: number;
  /** Three-phase apparent power |S_R|, VA. */
  apparentPowerVA: number;
}

/** Sending-end quantities (Part C / voltage & current). */
export interface SendingEndResult {
  /** Phase (line-to-neutral) voltage phasor, V. */
  phaseVoltage: PhasorReport;
  /** Line-to-line voltage magnitude, V (= √3 · |V_phase|). */
  lineVoltageMagV: number;
  /** Sending-end current phasor, A. */
  current: PhasorReport;
  /** Three-phase sending active power P_S, W. */
  activePowerW: number;
  /** Three-phase sending reactive power Q_S, var. */
  reactivePowerVar: number;
  /** Three-phase sending apparent power |S_S|, VA. */
  apparentPowerVA: number;
  /** Sending-end power factor (0..1). */
  powerFactor: number;
  /** Sending-end PF nature. */
  powerFactorType: PowerFactorType;
}

/** Voltage drop across the line (Part C). */
export interface VoltageDropResult {
  /** ΔV = V_S − V_R (phase), V. */
  drop: PhasorReport;
  /** Percentage relative to receiving phase-voltage magnitude, %. */
  percentOfReceiving: number;
}

/** Performance metrics (Parts D & E). */
export interface PerformanceResult {
  /** Voltage regulation, % (short-line convention, A = 1). */
  voltageRegulationPercent: number;
  /** Line copper loss P_loss = 3·I²·R, W. */
  copperLossW: number;
  /** Transmission efficiency η = P_R / P_S · 100, %. */
  efficiencyPercent: number;
  /** Power-balance residual |P_S − (P_R + P_loss)|, W (should be ~0). */
  powerBalanceResidualW: number;
}

/** Complete engine output for one operating point. */
export interface TransmissionLineResult {
  input: TransmissionLineInput;
  impedance: ImpedanceResult;
  abcd: AbcdResult;
  receiving: ReceivingEndResult;
  sending: SendingEndResult;
  voltageDrop: VoltageDropResult;
  performance: PerformanceResult;
  /** True when every reported value is finite (safe to render). */
  valid: boolean;
}

/** Field-level validation error keyed by input field. */
export type ValidationErrors = Partial<Record<keyof TransmissionLineInput, string>>;
