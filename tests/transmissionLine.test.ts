import { describe, it, expect } from "vitest";
import {
  calculateTransmissionLine,
  DEFAULT_INPUT,
  POWER_BALANCE_TOLERANCE_W,
} from "@/lib/transmissionLine";
import { validateInput, isValidInput } from "@/lib/validation";
import { wattsToMw, voltsToKv } from "@/lib/units";
import type { TransmissionLineInput } from "@/types/transmission";

describe("transmission line engine — default assignment case (§35)", () => {
  const r = calculateTransmissionLine(DEFAULT_INPUT);

  it("Part A: series impedance", () => {
    expect(r.impedance.totalResistanceOhm).toBeCloseTo(16, 6);
    expect(r.impedance.totalReactanceOhm).toBeCloseTo(18.8496, 3);
    expect(r.impedance.Z.rect.re).toBeCloseTo(16, 6);
    expect(r.impedance.Z.rect.im).toBeCloseTo(18.8496, 3);
    expect(r.impedance.Z.polar.magnitude).toBeCloseTo(24.7246, 3);
    expect(r.impedance.Z.polar.angleDeg).toBeCloseTo(49.6745, 3);
  });

  it("Part B: ABCD constants for a short line", () => {
    expect(r.abcd.A.rect).toEqual({ re: 1, im: 0 });
    expect(r.abcd.B.rect.re).toBeCloseTo(16, 6);
    expect(r.abcd.B.rect.im).toBeCloseTo(18.8496, 3);
    expect(r.abcd.C.rect).toEqual({ re: 0, im: 0 });
    expect(r.abcd.D.rect).toEqual({ re: 1, im: 0 });
  });

  it("Part C: receiving-end voltage & current", () => {
    expect(r.receiving.phaseVoltage.polar.magnitude).toBeCloseTo(6350.853, 2);
    expect(r.receiving.phaseVoltage.rect.im).toBeCloseTo(0, 9); // reference ∠0°
    expect(r.receiving.current.polar.magnitude).toBeCloseTo(328.04, 2);
    expect(r.receiving.current.polar.angleDeg).toBeCloseTo(-36.8699, 3);
    expect(r.receiving.loadAngleDeg).toBeCloseTo(36.8699, 3);
    expect(wattsToMw(r.receiving.activePowerW)).toBeCloseTo(5, 6); // recovers P_R
  });

  it("sending-end voltage (phase, magnitude, angle) and L-L", () => {
    expect(r.sending.phaseVoltage.rect.re).toBeCloseTo(14259.808, 1);
    expect(r.sending.phaseVoltage.rect.im).toBeCloseTo(1797.542, 1);
    expect(r.sending.phaseVoltage.polar.magnitude).toBeCloseTo(14372.658, 1);
    expect(r.sending.phaseVoltage.polar.angleDeg).toBeCloseTo(7.1846, 3);
    expect(voltsToKv(r.sending.lineVoltageMagV)).toBeCloseTo(24.894, 2);
  });

  it("sending-end current equals receiving current (short line)", () => {
    expect(r.sending.current.polar.magnitude).toBeCloseTo(328.04, 2);
    expect(r.sending.current.polar.angleDeg).toBeCloseTo(-36.8699, 3);
  });

  it("Part E: losses, sending power, efficiency, power balance", () => {
    expect(wattsToMw(r.performance.copperLossW)).toBeCloseTo(5.1653, 3);
    expect(wattsToMw(r.sending.activePowerW)).toBeCloseTo(10.1653, 3);
    expect(r.performance.efficiencyPercent).toBeCloseTo(49.19, 1);
    // P_S ≈ P_R + P_loss within tolerance
    expect(r.performance.powerBalanceResidualW).toBeLessThan(POWER_BALANCE_TOLERANCE_W);
  });

  it("Part D: voltage regulation (short-line convention)", () => {
    expect(r.performance.voltageRegulationPercent).toBeCloseTo(126.31, 1);
  });

  it("voltage drop is a large complex phasor", () => {
    expect(r.voltageDrop.drop.rect.re).toBeCloseTo(14259.808 - 6350.853, 0);
    expect(r.voltageDrop.drop.rect.im).toBeCloseTo(1797.542, 0);
  });

  it("reports a fully finite/valid result", () => {
    expect(r.valid).toBe(true);
  });
});

describe("edge cases (§49)", () => {
  it("unity power factor: current is purely real, Q_R ≈ 0", () => {
    const r = calculateTransmissionLine({ ...DEFAULT_INPUT, powerFactor: 1 });
    expect(r.receiving.current.polar.angleDeg).toBeCloseTo(0, 9);
    expect(r.receiving.reactivePowerVar).toBeCloseTo(0, 3);
    expect(r.valid).toBe(true);
  });

  it("zero load: no current, no drop, no loss, 100% efficiency, 0% VR", () => {
    const r = calculateTransmissionLine({ ...DEFAULT_INPUT, loadMW: 0 });
    expect(r.receiving.current.polar.magnitude).toBeCloseTo(0, 9);
    expect(r.voltageDrop.drop.polar.magnitude).toBeCloseTo(0, 6);
    expect(r.performance.copperLossW).toBeCloseTo(0, 6);
    expect(r.performance.efficiencyPercent).toBeCloseTo(100, 6);
    expect(r.performance.voltageRegulationPercent).toBeCloseTo(0, 6);
    expect(r.valid).toBe(true);
  });

  it("zero line length: impedance is zero, V_S = V_R", () => {
    const r = calculateTransmissionLine({ ...DEFAULT_INPUT, lengthKm: 0 });
    expect(r.impedance.Z.polar.magnitude).toBeCloseTo(0, 9);
    expect(r.abcd.B.polar.magnitude).toBeCloseTo(0, 9);
    expect(r.sending.phaseVoltage.polar.magnitude).toBeCloseTo(
      r.receiving.phaseVoltage.polar.magnitude,
      6,
    );
    expect(r.performance.efficiencyPercent).toBeCloseTo(100, 6);
    expect(r.performance.voltageRegulationPercent).toBeCloseTo(0, 6);
    expect(r.valid).toBe(true);
  });

  it("leading power factor: current angle is positive", () => {
    const r = calculateTransmissionLine({ ...DEFAULT_INPUT, powerFactorType: "leading" });
    expect(r.receiving.current.polar.angleDeg).toBeCloseTo(36.8699, 3);
    expect(r.receiving.reactivePowerVar).toBeLessThan(0); // leading ⇒ negative Q
    // Leading PF reduces the sending voltage relative to lagging at same load.
    const lag = calculateTransmissionLine(DEFAULT_INPUT);
    expect(r.sending.phaseVoltage.polar.magnitude).toBeLessThan(
      lag.sending.phaseVoltage.polar.magnitude,
    );
    expect(r.valid).toBe(true);
  });

  it("stays finite/valid across an extreme sweep", () => {
    for (let len = 0; len <= 500; len += 25) {
      for (const pf of [0.5, 0.8, 1]) {
        const r = calculateTransmissionLine({ ...DEFAULT_INPUT, lengthKm: len, powerFactor: pf });
        expect(r.valid).toBe(true);
      }
    }
  });
});

describe("input validation (§17, §49)", () => {
  const base: TransmissionLineInput = { ...DEFAULT_INPUT };

  it("accepts the default assignment input", () => {
    expect(validateInput(base)).toEqual({});
    expect(isValidInput(base)).toBe(true);
  });

  it("rejects PF = 0, PF > 1, and negative PF", () => {
    expect(validateInput({ ...base, powerFactor: 0 }).powerFactor).toBeTruthy();
    expect(validateInput({ ...base, powerFactor: 1.2 }).powerFactor).toBeTruthy();
    expect(validateInput({ ...base, powerFactor: -0.5 }).powerFactor).toBeTruthy();
  });

  it("rejects negative length, resistance, inductance, and load", () => {
    expect(validateInput({ ...base, lengthKm: -1 }).lengthKm).toBeTruthy();
    expect(validateInput({ ...base, resistanceOhmPerKm: -0.1 }).resistanceOhmPerKm).toBeTruthy();
    expect(validateInput({ ...base, inductanceMhPerKm: -0.1 }).inductanceMhPerKm).toBeTruthy();
    expect(validateInput({ ...base, loadMW: -2 }).loadMW).toBeTruthy();
  });

  it("rejects zero/negative frequency and voltage", () => {
    expect(validateInput({ ...base, frequencyHz: 0 }).frequencyHz).toBeTruthy();
    expect(validateInput({ ...base, lineVoltageKV: 0 }).lineVoltageKV).toBeTruthy();
    expect(validateInput({ ...base, frequencyHz: -50 }).frequencyHz).toBeTruthy();
  });

  it("rejects NaN and Infinity", () => {
    expect(validateInput({ ...base, loadMW: NaN }).loadMW).toBeTruthy();
    expect(validateInput({ ...base, lengthKm: Infinity }).lengthKm).toBeTruthy();
  });

  it("allows zero load and zero length (physically valid)", () => {
    expect(validateInput({ ...base, loadMW: 0 })).toEqual({});
    expect(validateInput({ ...base, lengthKm: 0 })).toEqual({});
  });
});
