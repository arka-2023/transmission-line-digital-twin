"use client";

import * as React from "react";
import { ChevronRight, FunctionSquare, TriangleAlert } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { MathBlock } from "@/components/ui/math";
import { InfoTip } from "./InfoTip";
import type { Complex } from "@/lib/complex";

/** Plain fixed formatter for TeX (no thousands separators). */
const fx = (x: number, d = 2): string => (Number.isFinite(x) ? x.toFixed(d) : "—");
/** Compact input echo — strips trailing zeros. */
const g = (x: number): string => (Number.isFinite(x) ? String(+x.toFixed(6)) : "—");
/** Rectangular complex in TeX with a proper sign. */
const cxTex = (z: Complex, d = 2): string => {
  if (!Number.isFinite(z.re) || !Number.isFinite(z.im)) return "—";
  const sign = z.im >= 0 ? "+" : "-";
  return `${fx(z.re, d)} ${sign} j${fx(Math.abs(z.im), d)}`;
};

function Step({ caption, tex }: { caption?: string; tex: string }) {
  return (
    <div className="py-1">
      {caption ? <p className="mb-0.5 text-xs text-muted-foreground">{caption}</p> : null}
      <div className="rounded-md bg-black/20 px-2">
        <MathBlock tex={tex} />
      </div>
    </div>
  );
}

function Part({
  letter,
  title,
  children,
  defaultOpen = true,
}: {
  letter: string;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-lg border border-white/10 bg-secondary/15 [&[open]_.chevron]:rotate-90"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3.5 py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <ChevronRight className="chevron h-4 w-4 text-muted-foreground transition-transform" aria-hidden />
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-xs font-bold text-primary">
          {letter}
        </span>
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </summary>
      <div className="space-y-1 px-3.5 pb-3.5 pt-1">{children}</div>
    </details>
  );
}

export function DetailedCalculations() {
  const { input, result } = useTwin();
  const { impedance, receiving, sending, voltageDrop, performance } = result;

  const f = input.frequencyHz;
  const l = input.lengthKm;
  const rpk = input.resistanceOhmPerKm;
  const LpkH = input.inductanceMhPerKm / 1000;
  const R = impedance.totalResistanceOhm;
  const omega = impedance.omega;
  const X = impedance.totalReactanceOhm;
  const Zmag = impedance.Z.polar.magnitude;
  const Zang = impedance.Z.polar.angleDeg;

  const Vll = input.lineVoltageKV * 1000;
  const VrPh = receiving.phaseVoltage.polar.magnitude;
  const PF = input.powerFactor;
  const phi = receiving.loadAngleDeg;
  const Imag = receiving.current.polar.magnitude;
  const Iang = receiving.current.polar.angleDeg;
  const P = input.loadMW * 1e6;

  const VsRect = sending.phaseVoltage.rect;
  const VsPh = sending.phaseVoltage.polar.magnitude;
  const VsAng = sending.phaseVoltage.polar.angleDeg;
  const VsLL = sending.lineVoltageMagV;

  const dV = voltageDrop.drop;
  const loss = performance.copperLossW;
  const Ps = sending.activePowerW;
  const eff = performance.efficiencyPercent;
  const VR = performance.voltageRegulationPercent;

  return (
    <section aria-labelledby="calc-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <FunctionSquare className="h-4 w-4 text-primary" />
        <h2 id="calc-title" className="text-base font-semibold">
          Step-by-Step Analytical Solution
        </h2>
        <InfoTip label="About the analytical solution">
          Every line updates live from the deterministic engine. The receiving-end phase voltage is
          the reference phasor at ∠0°; all quantities are SI internally.
        </InfoTip>
      </div>

      {!result.valid ? (
        <p className="mb-3 flex items-center gap-2 rounded-md border border-signal-amber/30 bg-signal-amber/10 px-3 py-2 text-xs text-signal-amber">
          <TriangleAlert className="h-4 w-4" />
          Some quantities are non-finite for the current inputs; substituted values may show “—”.
        </p>
      ) : null}

      <div className="space-y-3">
        <Part letter="A" title="Series Impedance  (Z = R + jX)">
          <Step
            caption="Total resistance from resistance per km × length:"
            tex={`R = r\\,\\ell = ${g(rpk)} \\times ${g(l)} = ${fx(R, 2)}\\ \\Omega`}
          />
          <Step
            caption="Angular frequency:"
            tex={`\\omega = 2\\pi f = 2\\pi \\times ${g(f)} = ${fx(omega, 2)}\\ \\text{rad/s}`}
          />
          <Step
            caption="Total reactance (L converted to H/km):"
            tex={`X = \\omega L \\ell = ${fx(omega, 2)} \\times ${g(LpkH)} \\times ${g(l)} = ${fx(X, 2)}\\ \\Omega`}
          />
          <Step
            caption="Series impedance:"
            tex={`Z = R + jX = ${fx(R, 2)} + j${fx(X, 2)} = ${fx(Zmag, 2)}\\,\\angle\\,${fx(Zang, 2)}^\\circ\\ \\Omega`}
          />
        </Part>

        <Part letter="B" title="ABCD Parameters">
          <Step
            caption="For a short line the shunt admittance is neglected, so:"
            tex={`\\begin{bmatrix} A & B \\\\ C & D \\end{bmatrix} = \\begin{bmatrix} 1 & Z \\\\ 0 & 1 \\end{bmatrix} = \\begin{bmatrix} 1 & ${fx(Zmag, 2)}\\angle${fx(Zang, 2)}^\\circ\\,\\Omega \\\\ 0\\ \\text{S} & 1 \\end{bmatrix}`}
          />
        </Part>

        <Part letter="C" title="Receiving & Sending End Quantities">
          <Step
            caption="Receiving phase voltage (reference phasor):"
            tex={`V_{R(\\phi)} = \\dfrac{V_{LL}}{\\sqrt{3}} = \\dfrac{${fx(Vll, 0)}}{\\sqrt{3}} = ${fx(VrPh, 2)}\\ \\text{V}\\,\\angle\\,0^\\circ`}
          />
          <Step
            caption="Load angle from the power factor:"
            tex={`\\varphi = \\cos^{-1}(\\text{PF}) = \\cos^{-1}(${g(PF)}) = ${fx(phi, 2)}^\\circ\\ (\\text{${input.powerFactorType}})`}
          />
          <Step
            caption="Receiving-end current magnitude:"
            tex={`|I_R| = \\dfrac{P}{\\sqrt{3}\\,V_{LL}\\,\\text{PF}} = \\dfrac{${fx(P, 0)}}{\\sqrt{3}\\times ${fx(Vll, 0)} \\times ${g(PF)}} = ${fx(Imag, 2)}\\ \\text{A}`}
          />
          <Step
            caption="Current phasor (sign set by PF nature):"
            tex={`I_R = ${fx(Imag, 2)}\\,\\angle\\,${fx(Iang, 2)}^\\circ\\ \\text{A}`}
          />
          <Step
            caption="Sending voltage  V_S = A·V_R + B·I_R = V_R + Z·I_R:"
            tex={`V_S = ${fx(VrPh, 2)} + (${cxTex(dV.rect)}) = ${cxTex(VsRect)} = ${fx(VsPh, 2)}\\,\\angle\\,${fx(VsAng, 2)}^\\circ\\ \\text{V}`}
          />
          <Step
            caption="Sending line-to-line voltage:"
            tex={`V_{S(LL)} = \\sqrt{3}\\,|V_S| = \\sqrt{3}\\times ${fx(VsPh, 2)} = ${fx(VsLL / 1000, 3)}\\ \\text{kV}`}
          />
          <Step
            caption="Sending current  I_S = C·V_R + D·I_R = I_R  (short line):"
            tex={`I_S = I_R = ${fx(Imag, 2)}\\,\\angle\\,${fx(Iang, 2)}^\\circ\\ \\text{A}`}
          />
          <Step
            caption="Voltage drop across the line:"
            tex={`\\Delta V = V_S - V_R = ${cxTex(dV.rect)} = ${fx(dV.polar.magnitude, 2)}\\,\\angle\\,${fx(dV.polar.angleDeg, 2)}^\\circ\\ \\text{V}`}
          />
        </Part>

        <Part letter="D" title="Voltage Regulation">
          <Step
            caption="Short-line convention (A = 1, so the no-load receiving voltage equals |V_S|):"
            tex={`\\%\\text{VR} = \\dfrac{|V_S| - |V_R|}{|V_R|}\\times 100 = \\dfrac{${fx(VsPh, 2)} - ${fx(VrPh, 2)}}{${fx(VrPh, 2)}}\\times 100 = ${fx(VR, 2)}\\%`}
          />
        </Part>

        <Part letter="E" title="Losses & Efficiency">
          <Step
            caption="Three-phase copper loss:"
            tex={`P_{loss} = 3 I^2 R = 3 \\times (${fx(Imag, 2)})^2 \\times ${fx(R, 2)} = ${fx(loss / 1e6, 4)}\\ \\text{MW}`}
          />
          <Step
            caption="Sending real power:"
            tex={`P_S = P_R + P_{loss} = ${fx(P / 1e6, 3)} + ${fx(loss / 1e6, 3)} = ${fx(Ps / 1e6, 3)}\\ \\text{MW}`}
          />
          <Step
            caption="Transmission efficiency:"
            tex={`\\eta = \\dfrac{P_R}{P_S}\\times 100 = \\dfrac{${fx(P / 1e6, 3)}}{${fx(Ps / 1e6, 3)}}\\times 100 = ${fx(eff, 2)}\\%`}
          />
        </Part>
      </div>
    </section>
  );
}
