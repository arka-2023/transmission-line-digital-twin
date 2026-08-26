"use client";

import * as React from "react";
import { Compass } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { InfoTip } from "./InfoTip";
import { Badge } from "@/components/ui/badge";
import { magnitude, mul, scale, type Complex } from "@/lib/complex";
import { PHASOR_COLORS, CHART_COLORS } from "@/lib/theme";
import { formatPolar } from "@/lib/formatting";
import { cn } from "@/lib/utils";

type View = "normalized" | "relative";

const TEXT_MUTED = "hsl(215, 16%, 64%)";
const AXIS = "hsl(215, 22%, 34%)";

const W = 500;
const H = 380;
const OX = 64; // origin x
const OY = 214; // origin y
const R0 = 250; // max phasor length in px

interface ArrowProps {
  to: { x: number; y: number };
  from?: { x: number; y: number };
  color: string;
  width?: number;
  dashed?: boolean;
  label?: string;
  labelColor?: string;
}

function Arrow({ to, from = { x: OX, y: OY }, color, width = 2.5, dashed, label, labelColor }: ArrowProps) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const drawHead = len > 8;
  const ang = Math.atan2(dy, dx);
  const size = 11;
  const h1 = { x: to.x - size * Math.cos(ang - Math.PI / 7), y: to.y - size * Math.sin(ang - Math.PI / 7) };
  const h2 = { x: to.x - size * Math.cos(ang + Math.PI / 7), y: to.y - size * Math.sin(ang + Math.PI / 7) };
  // Nudge the label just beyond the tip.
  const lx = to.x + 10 * Math.cos(ang);
  const ly = to.y + 10 * Math.sin(ang);
  return (
    <g>
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? "5 4" : undefined}
        strokeLinecap="round"
      />
      {drawHead ? <polygon points={`${to.x},${to.y} ${h1.x},${h1.y} ${h2.x},${h2.y}`} fill={color} /> : null}
      {label ? (
        <text
          x={Math.max(8, Math.min(W - 8, lx))}
          y={Math.max(12, Math.min(H - 6, ly))}
          fontSize="13"
          fontWeight="700"
          fill={labelColor ?? color}
          textAnchor={dx < -2 ? "end" : "start"}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function PhasorDiagram() {
  const { result } = useTwin();
  const [view, setView] = React.useState<View>("normalized");

  const geometry = React.useMemo(() => {
    const Vr = result.receiving.phaseVoltage.rect;
    const Vs = result.sending.phaseVoltage.rect;
    const Ir = result.receiving.current.rect;
    const dV = result.voltageDrop.drop.rect; // Vs − Vr
    const R = result.impedance.totalResistanceOhm;
    const X = result.impedance.totalReactanceOhm;
    const Rdrop = scale(Ir, R); // I·R, in phase with I
    const Xdrop = mul({ re: 0, im: X }, Ir); // jX·I, ⟂ to I

    const vMax = Math.max(magnitude(Vr), magnitude(Vs), 1e-9);
    const iMax = Math.max(magnitude(Ir), 1e-9);
    const sV = (R0 * 0.9) / vMax;
    const sI = (R0 * 0.78) / iMax;

    const dvLenPx = magnitude(dV) * sV;
    const target = R0 * 0.45;
    let mag = 1;
    if (view === "relative" && dvLenPx > 1e-6) {
      mag = Math.min(500, Math.max(1, target / dvLenPx));
    }

    // Project a voltage phasor (V) to screen using voltage scale.
    const pv = (z: Complex) => ({ x: OX + z.re * sV, y: OY - z.im * sV });
    // Project current using current scale.
    const pi = (z: Complex) => ({ x: OX + z.re * sI, y: OY - z.im * sI });

    const vrTip = pv(Vr);
    // Magnified drop is applied on top of the true Vr tip.
    const magDV = scale(dV, mag);
    const vsTip = { x: vrTip.x + magDV.re * sV, y: vrTip.y - magDV.im * sV };
    const magR = scale(Rdrop, mag);
    const magX = scale(Xdrop, mag);
    const rTip = { x: vrTip.x + magR.re * sV, y: vrTip.y - magR.im * sV }; // Vr + I·R
    const irTip = pi(Ir);

    return { vrTip, vsTip, rTip, irTip, mag, Vr, Vs, Ir };
  }, [result, view]);

  const { mag } = geometry;

  return (
    <section aria-labelledby="phasor-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="phasor-title" className="flex items-center gap-2 text-base font-semibold">
          <Compass className="h-4 w-4 text-primary" />
          Phasor Diagram
          <InfoTip label="About the phasor diagram">
            Vʀ is the reference at ∠0°. The sending voltage is Vs = Vʀ + Z·Iʀ, so the tip-to-tip gap
            is the voltage drop ΔV = I·R + jI·X. Current is drawn at its own scale for visibility.
          </InfoTip>
        </h2>
        <div
          role="tablist"
          aria-label="Phasor view"
          className="inline-flex rounded-md border border-white/10 bg-secondary/40 p-0.5 text-xs"
        >
          {([
            { key: "normalized", label: "To scale" },
            { key: "relative", label: "Magnified drop" },
          ] as const).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={cn(
                "rounded px-3 py-1 font-medium transition-colors",
                view === key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-lg border border-white/10 bg-[hsl(222,44%,7%)]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Phasor diagram showing receiving voltage, current, sending voltage and voltage drop"
          className="h-auto w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* reference axes */}
          <line x1="12" y1={OY} x2={W - 12} y2={OY} stroke={AXIS} strokeWidth="1" />
          <line x1={OX} y1="14" x2={OX} y2={H - 14} stroke={AXIS} strokeWidth="1" />
          <text x={W - 14} y={OY - 6} fontSize="11" fill={TEXT_MUTED} textAnchor="end">
            Re (reference axis)
          </text>

          {/* voltage drop decomposition (only meaningful when magnified) */}
          {view === "relative" ? (
            <>
              <Arrow
                from={geometry.vrTip}
                to={geometry.rTip}
                color={CHART_COLORS.amber}
                width={2}
                dashed
                label="I·R"
              />
              <Arrow
                from={geometry.rTip}
                to={geometry.vsTip}
                color={CHART_COLORS.indigo}
                width={2}
                dashed
                label="I·X"
              />
            </>
          ) : null}

          {/* ΔV from Vr tip to Vs tip */}
          <Arrow from={geometry.vrTip} to={geometry.vsTip} color={PHASOR_COLORS.dV} width={2} label="ΔV" />

          {/* main phasors */}
          <Arrow to={geometry.vrTip} color={PHASOR_COLORS.Vr} label="Vʀ" />
          <Arrow to={geometry.vsTip} color={PHASOR_COLORS.Vs} label="Vs" />
          <Arrow to={geometry.irTip} color={PHASOR_COLORS.Ir} label="Iʀ" />

          <circle cx={OX} cy={OY} r="3.5" fill="hsl(210,40%,92%)" />
        </svg>
      </div>

      {/* legend + notes */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <LegendChip color={PHASOR_COLORS.Vr} label="Vʀ (receiving, reference)" />
        <LegendChip color={PHASOR_COLORS.Vs} label="Vs (sending)" />
        <LegendChip color={PHASOR_COLORS.Ir} label="Iʀ (current, own scale)" />
        <LegendChip color={PHASOR_COLORS.dV} label="ΔV = Z·Iʀ" />
        {view === "relative" && mag > 1.01 ? (
          <Badge variant="warning">ΔV magnified ×{mag.toFixed(mag >= 10 ? 0 : 1)}</Badge>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-muted-foreground tabular">
        Vʀ = {formatPolar(result.receiving.phaseVoltage.polar.magnitude, 0, 1, 0, "V")} ·{" "}
        Iʀ = {formatPolar(result.receiving.current.polar.magnitude, result.receiving.current.polar.angleDeg, 1, 2, "A")} ·{" "}
        Vs = {formatPolar(result.sending.phaseVoltage.polar.magnitude, result.sending.phaseVoltage.polar.angleDeg, 1, 2, "V")}
        {" "}(phase quantities)
      </p>
    </section>
  );
}

function LegendChip({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span className="h-2.5 w-4 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {label}
    </span>
  );
}
