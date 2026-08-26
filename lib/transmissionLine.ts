/**
 * transmissionLine.ts
 * -----------------------------------------------------------------------------
 * Deterministic engine for a balanced three-phase SHORT transmission line.
 *
 * SOURCE OF TRUTH. No AI, no randomness, no side effects — pure functions.
 * Every dashboard card, phasor, and graph point is derived from
 * `calculateTransmissionLine()`. Formulas are documented inline.
 *
 * Model & assumptions (short-line):
 *   • Balanced three-phase, sinusoidal steady state.
 *   • Per-phase series impedance Z = R + jX; shunt capacitance neglected.
 *   • ABCD: A = 1, B = Z, C = 0, D = 1.
 *   • Receiving-end phase voltage taken as the phasor reference (∠0°).
 *   • Load specified as total three-phase active power at the receiving end.
 *   • Internal math is SI (V, A, W, Ω, H, rad); conversions happen here only.
 */

import {
  add,
  angleDeg,
  complex,
  conjugate,
  fromPolarDeg,
  isFiniteComplex,
  magnitude,
  mul,
  scale,
  toPolar,
  type Complex,
} from "@/lib/complex";
import {
  kvToVolts,
  lineToPhaseVoltage,
  mhPerKmToHPerKm,
  mwToWatts,
  phaseToLineVoltage,
  SQRT3,
} from "@/lib/units";
import type {
  AbcdResult,
  PhasorReport,
  TransmissionLineInput,
  TransmissionLineResult,
} from "@/types/transmission";

/** Default assignment operating point. Loaded on first visit and by "Reset". */
export const DEFAULT_INPUT: TransmissionLineInput = {
  lineVoltageKV: 11,
  frequencyHz: 50,
  lengthKm: 40,
  resistanceOhmPerKm: 0.4,
  inductanceMhPerKm: 1.5,
  loadMW: 5,
  powerFactor: 0.8,
  powerFactorType: "lagging",
};

/** Numerical tolerance used for power-balance sanity checks (W). */
export const POWER_BALANCE_TOLERANCE_W = 1; // 1 W over MW-scale quantities

/** Wrap a complex value into a rectangular+polar report. */
function report(z: Complex): PhasorReport {
  return { rect: z, polar: toPolar(z) };
}

/**
 * Core deterministic calculation. Given engineering-unit inputs, returns the
 * full analytical result for a short transmission line.
 *
 * The function is defensive: degenerate inputs (e.g. zero power) produce
 * finite, physically-sensible values rather than NaN/Infinity, and the
 * `valid` flag summarises whether the whole result is safe to render.
 */
export function calculateTransmissionLine(
  input: TransmissionLineInput,
): TransmissionLineResult {
  // --- 0. Convert inputs to SI --------------------------------------------
  const Vll = kvToVolts(input.lineVoltageKV); // line-to-line volts
  const f = input.frequencyHz; // Hz
  const l = input.lengthKm; // km (per-km quantities keep km, cancels)
  const rPerKm = input.resistanceOhmPerKm; // Ω/km
  const Lperkm = mhPerKmToHPerKm(input.inductanceMhPerKm); // H/km
  const P = mwToWatts(input.loadMW); // W (3-phase)
  const PF = input.powerFactor; // unitless
  const leading = input.powerFactorType === "leading";

  // --- Part A: series impedance -------------------------------------------
  // R = r · l ; ω = 2πf ; X = ω · L(H/km) · l ; Z = R + jX
  const R = rPerKm * l;
  const omega = 2 * Math.PI * f;
  const reactancePerKm = omega * Lperkm; // Ω/km
  const X = reactancePerKm * l;
  const Z = complex(R, X);

  // --- Part B: ABCD constants (short line) --------------------------------
  // A = 1, B = Z, C = 0, D = 1
  const A = complex(1, 0);
  const B = Z;
  const C = complex(0, 0);
  const D = complex(1, 0);
  const abcd: AbcdResult = {
    A: report(A),
    B: report(B),
    C: report(C),
    D: report(D),
  };

  // --- Part C: receiving-end quantities -----------------------------------
  // Reference phasor: V_R(phase) = V_LL / √3 at ∠0°.
  const VrPhaseMag = lineToPhaseVoltage(Vll);
  const Vr = complex(VrPhaseMag, 0);

  // Load angle φ = arccos(PF). Lagging → current lags (−φ); leading → (+φ).
  const clampedPF = Math.min(Math.max(PF, -1), 1);
  const phi = Math.acos(clampedPF); // radians, 0..π/2 for valid PF
  const currentAngleDeg = (leading ? +phi : -phi) * (180 / Math.PI);

  // |I_R| = P / (√3 · V_LL · PF). Guard against divide-by-zero.
  const currentDenom = SQRT3 * Vll * PF;
  const IrMag = currentDenom !== 0 ? P / currentDenom : 0;
  const Ir = fromPolarDeg(IrMag, currentAngleDeg);

  // Receiving complex power S_R = 3 · V_R · conj(I_R) (V_R real ⇒ P recovers P).
  const Sr = scale(mul(Vr, conjugate(Ir)), 3);

  // --- Sending-end voltage: V_S = A·V_R + B·I_R = V_R + Z·I_R --------------
  const Vs = add(mul(A, Vr), mul(B, Ir));
  const VsPhaseMag = magnitude(Vs);
  const VsLineMag = phaseToLineVoltage(VsPhaseMag);

  // --- Sending-end current: I_S = C·V_R + D·I_R = I_R ----------------------
  const Is = add(mul(C, Vr), mul(D, Ir));

  // Sending complex power S_S = 3 · V_S · conj(I_S).
  const Ss = scale(mul(Vs, conjugate(Is)), 3);
  const SsMag = magnitude(Ss);
  const sendingPF = SsMag > 1e-9 ? Math.abs(Ss.re) / SsMag : 1;
  const sendingPFType = Ss.im >= 0 ? "lagging" : "leading";

  // --- Voltage drop ΔV = V_S − V_R (phase) --------------------------------
  const dV = complex(Vs.re - Vr.re, Vs.im - Vr.im);
  const dropPercent = VrPhaseMag !== 0 ? (magnitude(dV) / VrPhaseMag) * 100 : 0;

  // --- Part E: losses, powers, efficiency ---------------------------------
  // Copper loss P_loss = 3 · I² · R.
  const copperLoss = 3 * IrMag * IrMag * R;
  const Ps = Ss.re; // 3·Re(V_S·I_S*)
  const efficiency = Math.abs(Ps) > 1e-9 ? (P / Ps) * 100 : 100;
  const powerBalanceResidual = Math.abs(Ps - (P + copperLoss));

  // --- Part D: voltage regulation (short-line, A = 1) ---------------------
  // %VR = (|V_S|/|A| − |V_R|) / |V_R| × 100  (no-load ⇒ V_R,NL = V_S/A).
  const Amag = magnitude(A);
  const noLoadReceiving = Amag > 1e-12 ? VsPhaseMag / Amag : VsPhaseMag;
  const voltageRegulation =
    VrPhaseMag !== 0 ? ((noLoadReceiving - VrPhaseMag) / VrPhaseMag) * 100 : 0;

  const result: TransmissionLineResult = {
    input,
    impedance: {
      totalResistanceOhm: R,
      totalReactanceOhm: X,
      omega,
      reactancePerKmOhm: reactancePerKm,
      Z: report(Z),
    },
    abcd,
    receiving: {
      phaseVoltage: report(Vr),
      lineVoltageMagV: Vll,
      current: report(Ir),
      loadAngleDeg: phi * (180 / Math.PI),
      activePowerW: Sr.re,
      reactivePowerVar: Sr.im,
      apparentPowerVA: magnitude(Sr),
    },
    sending: {
      phaseVoltage: report(Vs),
      lineVoltageMagV: VsLineMag,
      current: report(Is),
      activePowerW: Ps,
      reactivePowerVar: Ss.im,
      apparentPowerVA: SsMag,
      powerFactor: sendingPF,
      powerFactorType: sendingPFType,
    },
    voltageDrop: {
      drop: report(dV),
      percentOfReceiving: dropPercent,
    },
    performance: {
      voltageRegulationPercent: voltageRegulation,
      copperLossW: copperLoss,
      efficiencyPercent: efficiency,
      powerBalanceResidualW: powerBalanceResidual,
    },
    valid: false,
  };

  result.valid = isResultValid(result);
  return result;
}

/** True when every reported quantity is a finite real number. */
function isResultValid(r: TransmissionLineResult): boolean {
  const phasors: PhasorReport[] = [
    r.impedance.Z,
    r.abcd.A,
    r.abcd.B,
    r.abcd.C,
    r.abcd.D,
    r.receiving.phaseVoltage,
    r.receiving.current,
    r.sending.phaseVoltage,
    r.sending.current,
    r.voltageDrop.drop,
  ];
  for (const p of phasors) {
    if (!isFiniteComplex(p.rect)) return false;
    if (!Number.isFinite(p.polar.magnitude) || !Number.isFinite(p.polar.angleDeg)) {
      return false;
    }
  }
  const scalars = [
    r.impedance.totalResistanceOhm,
    r.impedance.totalReactanceOhm,
    r.receiving.activePowerW,
    r.receiving.reactivePowerVar,
    r.receiving.apparentPowerVA,
    r.sending.activePowerW,
    r.sending.reactivePowerVar,
    r.sending.apparentPowerVA,
    r.sending.powerFactor,
    r.voltageDrop.percentOfReceiving,
    r.performance.voltageRegulationPercent,
    r.performance.copperLossW,
    r.performance.efficiencyPercent,
  ];
  return scalars.every((n) => Number.isFinite(n));
}
