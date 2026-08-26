"use client";

import * as React from "react";
import { CheckCircle2, Grid3x3 } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { MathInline } from "@/components/ui/math";
import { PhasorValue } from "./PhasorValue";
import { InfoTip } from "./InfoTip";
import { Badge } from "@/components/ui/badge";
import { mul, sub, magnitude, angleDeg } from "@/lib/complex";
import { formatNumber } from "@/lib/formatting";
import { CHART_COLORS } from "@/lib/theme";

const MEANINGS: { key: string; color: string; tex: string; text: string }[] = [
  {
    key: "A",
    color: CHART_COLORS.cyan,
    tex: "A=\\left.\\dfrac{V_S}{V_R}\\right|_{I_R=0}",
    text: "Open-circuit voltage ratio (dimensionless). Equals 1 for a short line.",
  },
  {
    key: "B",
    color: CHART_COLORS.amber,
    tex: "B=\\left.\\dfrac{V_S}{I_R}\\right|_{V_R=0}",
    text: "Short-circuit transfer impedance (Ω). Equals the series impedance Z.",
  },
  {
    key: "C",
    color: CHART_COLORS.green,
    tex: "C=\\left.\\dfrac{I_S}{V_R}\\right|_{I_R=0}",
    text: "Open-circuit transfer admittance (S). Zero because shunt admittance is neglected.",
  },
  {
    key: "D",
    color: CHART_COLORS.violet,
    tex: "D=\\left.\\dfrac{I_S}{I_R}\\right|_{V_R=0}",
    text: "Short-circuit current ratio (dimensionless). Equals 1; and A = D (symmetry).",
  },
];

export function ABCDPanel() {
  const { result } = useTwin();
  const { abcd } = result;

  // Reciprocity check: AD − BC should equal 1 ∠ 0°.
  const det = sub(mul(abcd.A.rect, abcd.D.rect), mul(abcd.B.rect, abcd.C.rect));
  const detMag = magnitude(det);
  const detAng = angleDeg(det);
  const reciprocal = Math.abs(detMag - 1) < 1e-9 && Math.abs(detAng) < 1e-9;

  return (
    <section aria-labelledby="abcd-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <Grid3x3 className="h-4 w-4 text-primary" />
        <h2 id="abcd-title" className="text-base font-semibold">
          ABCD Two-Port Parameters
        </h2>
        <InfoTip label="About ABCD parameters">
          The transmission (ABCD) matrix relates sending to receiving quantities:
          Vs = A·Vʀ + B·Iʀ and Is = C·Vʀ + D·Iʀ.
        </InfoTip>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[auto,1fr] lg:items-center">
        {/* --- matrix --- */}
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-stretch gap-2">
            <span
              className="w-2.5 rounded-l border-y-2 border-l-2 border-white/40"
              aria-hidden
            />
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 py-3">
              <MatrixCell letter="A" color={CHART_COLORS.cyan}>
                <span className="tabular font-medium">1 ∠ 0°</span>
              </MatrixCell>
              <MatrixCell letter="B" color={CHART_COLORS.amber}>
                <PhasorValue report={abcd.B} unit="Ω" polarOnly magDecimals={3} angDecimals={2} />
              </MatrixCell>
              <MatrixCell letter="C" color={CHART_COLORS.green}>
                <span className="tabular font-medium">0 S</span>
              </MatrixCell>
              <MatrixCell letter="D" color={CHART_COLORS.violet}>
                <span className="tabular font-medium">1 ∠ 0°</span>
              </MatrixCell>
            </div>
            <span
              className="w-2.5 rounded-r border-y-2 border-r-2 border-white/40"
              aria-hidden
            />
          </div>
        </div>

        {/* --- meanings + reciprocity --- */}
        <div>
          <ul className="space-y-2.5">
            {MEANINGS.map((m) => (
              <li key={m.key} className="flex items-start gap-3">
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold"
                  style={{ backgroundColor: `${m.color}22`, color: m.color }}
                >
                  {m.key}
                </span>
                <div className="min-w-0">
                  <MathInline tex={m.tex} className="text-sm" />
                  <p className="text-xs text-muted-foreground">{m.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
            <span className="text-xs text-muted-foreground">Reciprocity check</span>
            <MathInline tex="AD-BC" className="text-sm" />
            <span className="tabular text-sm font-medium">
              = {formatNumber(detMag, 4)} ∠ {formatNumber(detAng, 2)}°
            </span>
            {reciprocal ? (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="h-3 w-3" />
                = 1 ✓ reciprocal
              </Badge>
            ) : (
              <Badge variant="warning">≠ 1</Badge>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function MatrixCell({
  letter,
  color,
  children,
}: {
  letter: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-[7rem]">
      <div className="text-[0.65rem] font-semibold uppercase tracking-wide" style={{ color }}>
        {letter}
      </div>
      <div className="mt-0.5 text-sm text-foreground">{children}</div>
    </div>
  );
}
