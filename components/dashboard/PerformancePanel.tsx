"use client";

import * as React from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Gauge, Info } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { InfoTip } from "./InfoTip";
import { formatNumber, formatPercent, formatPower } from "@/lib/formatting";
import type { TransmissionLineResult } from "@/types/transmission";
import { cn } from "@/lib/utils";

type Tone = "good" | "info" | "warn" | "bad";

interface Observation {
  tone: Tone;
  title: string;
  detail: string;
}

const TONE_STYLES: Record<Tone, { icon: React.ElementType; className: string }> = {
  good: { icon: CheckCircle2, className: "text-signal-green" },
  info: { icon: Info, className: "text-primary" },
  warn: { icon: AlertTriangle, className: "text-signal-amber" },
  bad: { icon: AlertCircle, className: "text-destructive" },
};

/**
 * Deterministic, rule-based interpretation of the engine result. No AI, no
 * randomness — the same inputs always yield the same observations.
 */
function buildObservations(result: TransmissionLineResult): Observation[] {
  if (!result.valid) {
    return [
      {
        tone: "warn",
        title: "Result unavailable",
        detail: "The current parameters produce a non-finite result. Adjust the inputs to continue.",
      },
    ];
  }

  const obs: Observation[] = [];
  const { input, performance, sending, receiving, voltageDrop } = result;
  const vr = performance.voltageRegulationPercent;
  const eff = performance.efficiencyPercent;
  const ps = sending.activePowerW;
  const lossPct = ps > 1e-9 ? (performance.copperLossW / ps) * 100 : 0;
  const pf = input.powerFactor;
  const drop = voltageDrop.percentOfReceiving;

  // --- voltage regulation ---
  if (vr <= 3) {
    obs.push({
      tone: "good",
      title: `Tight voltage regulation (${formatNumber(vr, 1)}%)`,
      detail: "The sending voltage is close to the receiving voltage — the line is lightly loaded relative to its impedance.",
    });
  } else if (vr <= 8) {
    obs.push({
      tone: "info",
      title: `Moderate voltage regulation (${formatNumber(vr, 1)}%)`,
      detail: "Within typical limits for a distribution feeder.",
    });
  } else if (vr <= 15) {
    obs.push({
      tone: "warn",
      title: `High voltage regulation (${formatNumber(vr, 1)}%)`,
      detail: "Approaching the practical limit; tap-changing or compensation may be needed.",
    });
  } else {
    obs.push({
      tone: "bad",
      title: `Severe voltage regulation (${formatNumber(vr, 1)}%)`,
      detail:
        "The voltage drop is a large fraction of the receiving voltage. This line is heavily loaded for its impedance — a larger conductor, higher transmission voltage, or reactive compensation would be required in practice.",
    });
  }

  // --- efficiency & loss ---
  if (eff >= 98) {
    obs.push({
      tone: "good",
      title: `Excellent efficiency (${formatNumber(eff, 1)}%)`,
      detail: `Copper loss is only ${formatNumber(lossPct, 1)}% of the sending power.`,
    });
  } else if (eff >= 95) {
    obs.push({
      tone: "info",
      title: `Good efficiency (${formatNumber(eff, 1)}%)`,
      detail: `Copper loss accounts for ${formatNumber(lossPct, 1)}% of the sending power.`,
    });
  } else if (eff >= 90) {
    obs.push({
      tone: "warn",
      title: `Moderate efficiency (${formatNumber(eff, 1)}%)`,
      detail: `Resistive loss is a noticeable ${formatNumber(lossPct, 1)}% of the sending power.`,
    });
  } else {
    obs.push({
      tone: "bad",
      title: `Low efficiency (${formatNumber(eff, 1)}%)`,
      detail: `Copper loss (${formatPower(performance.copperLossW, 2).value} ${
        formatPower(performance.copperLossW, 2).unit
      }) is ${formatNumber(lossPct, 0)}% of the sending power — I²R losses dominate at this loading.`,
    });
  }

  // --- power factor ---
  if (input.powerFactorType === "leading") {
    obs.push({
      tone: "info",
      title: "Leading power factor",
      detail: "Capacitive loading reduces — and can even reverse — the net voltage drop (a Ferranti-like effect).",
    });
  } else if (pf < 0.85) {
    obs.push({
      tone: "warn",
      title: `Low lagging power factor (${formatNumber(pf, 2)})`,
      detail: "More current is drawn for the same real power, increasing both the voltage drop and the I²R loss. Power-factor correction would help.",
    });
  } else if (pf >= 0.95) {
    obs.push({
      tone: "good",
      title: `High power factor (${formatNumber(pf, 2)})`,
      detail: "Current is near the minimum for this real-power delivery.",
    });
  }

  // --- voltage drop magnitude ---
  if (drop > 20) {
    obs.push({
      tone: "warn",
      title: `Large voltage drop (${formatNumber(drop, 1)}% of Vʀ)`,
      detail: `The per-phase drop is ${formatNumber(voltageDrop.drop.polar.magnitude, 0)} V against a ${formatNumber(
        receiving.phaseVoltage.polar.magnitude,
        0,
      )} V receiving phase voltage.`,
    });
  }

  return obs;
}

function Gauge3({
  label,
  value,
  unit,
  fillPct,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  fillPct: number;
  tone: Tone;
}) {
  const barColor =
    tone === "good"
      ? "bg-signal-green"
      : tone === "warn"
        ? "bg-signal-amber"
        : tone === "bad"
          ? "bg-destructive"
          : "bg-primary";
  return (
    <div className="rounded-lg border border-white/10 bg-secondary/25 p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="tabular text-sm font-semibold">
          {value}
          <span className="ml-0.5 text-xs text-muted-foreground">{unit}</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" role="presentation">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${Math.max(0, Math.min(100, fillPct))}%` }}
        />
      </div>
    </div>
  );
}

export function PerformancePanel() {
  const { result } = useTwin();
  const observations = React.useMemo(() => buildObservations(result), [result]);
  const { performance, sending } = result;

  const eff = performance.efficiencyPercent;
  const vr = performance.voltageRegulationPercent;
  const lossPct =
    sending.activePowerW > 1e-9 ? (performance.copperLossW / sending.activePowerW) * 100 : 0;

  const effTone: Tone = eff >= 98 ? "good" : eff >= 95 ? "info" : eff >= 90 ? "warn" : "bad";
  const vrTone: Tone = vr <= 3 ? "good" : vr <= 8 ? "info" : vr <= 15 ? "warn" : "bad";
  const lossTone: Tone = lossPct <= 3 ? "good" : lossPct <= 8 ? "info" : lossPct <= 25 ? "warn" : "bad";

  return (
    <section aria-labelledby="performance-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <Gauge className="h-4 w-4 text-primary" />
        <h2 id="performance-title" className="text-base font-semibold">
          Performance Analysis
        </h2>
        <InfoTip label="About performance analysis">
          Observations are generated deterministically from the computed result using fixed
          engineering thresholds — no AI is involved.
        </InfoTip>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Gauge3
          label="Efficiency"
          value={formatNumber(eff, 2)}
          unit="%"
          fillPct={eff}
          tone={effTone}
        />
        <Gauge3
          label="Regulation"
          value={formatNumber(vr, 2)}
          unit="%"
          fillPct={Math.min(vr, 100)}
          tone={vrTone}
        />
        <Gauge3
          label="Loss / Sending P"
          value={formatNumber(lossPct, 2)}
          unit="%"
          fillPct={lossPct}
          tone={lossTone}
        />
      </div>

      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold text-foreground">Automated observations</h3>
        <ul className="space-y-2">
          {observations.map((o, i) => {
            const { icon: Icon, className } = TONE_STYLES[o.tone];
            return (
              <li key={i} className="flex items-start gap-2.5 rounded-md border border-white/5 bg-secondary/15 p-2.5">
                <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", className)} aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{o.title}</p>
                  <p className="text-xs text-muted-foreground">{o.detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 border-t border-white/10 pt-3">
        <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-foreground">
          Factors affecting performance
        </h3>
        <ul className="grid grid-cols-1 gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
          <li>• Line length scales both R and X linearly — drop and loss grow with distance.</li>
          <li>• Copper loss follows I²R, so it rises with the square of the current.</li>
          <li>• A lower power factor draws more current for the same real power.</li>
          <li>• A higher transmission voltage lowers current, reducing loss for the same power.</li>
        </ul>
      </div>
    </section>
  );
}
