"use client";

import * as React from "react";
import { Activity } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import {
  formatCurrent,
  formatPercent,
  formatPower,
  formatVoltage,
} from "@/lib/formatting";
import { voltsToKv } from "@/lib/units";
import { cn } from "@/lib/utils";

interface StatProps {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  emphasis?: boolean;
}

function Stat({ label, value, unit, hint, emphasis }: StatProps) {
  return (
    <div className="min-w-0 px-3 py-2">
      <div className="text-[0.65rem] font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "tabular mt-0.5 truncate text-sm font-semibold",
          emphasis ? "text-primary" : "text-foreground",
        )}
        title={hint}
      >
        {value}
        {unit ? <span className="ml-1 text-xs font-medium text-muted-foreground">{unit}</span> : null}
      </div>
    </div>
  );
}

/**
 * A compact, always-visible strip summarising the live operating point.
 * This is the "Current Operating Point" readout referenced across the dashboard.
 */
export function OperatingPoint() {
  const { input, result, hydrated } = useTwin();
  const { receiving, sending, performance } = result;

  const vr = formatVoltage(receiving.lineVoltageMagV);
  const vs = formatVoltage(sending.lineVoltageMagV);
  const ir = formatCurrent(receiving.current.polar.magnitude, 2);
  const load = formatPower(receiving.activePowerW, 2);

  return (
    <section
      aria-label="Current operating point"
      className="glass rounded-lg"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2">
        <span className="relative flex h-2 w-2" aria-hidden>
          <span
            className={cn(
              "absolute inline-flex h-full w-full rounded-full bg-signal-green opacity-75",
              hydrated && result.valid ? "animate-ping" : "",
            )}
          />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-signal-green" />
        </span>
        <Activity className="h-3.5 w-3.5 text-signal-green" />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground">
          Current Operating Point
        </h2>
        <span className="ml-auto text-[0.65rem] uppercase tracking-wide text-muted-foreground">
          Digital Twin • Live
        </span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-y divide-white/5 sm:grid-cols-3 lg:grid-cols-6 lg:divide-y-0">
        <Stat
          label="Vʀ (L-L)"
          value={vr.value}
          unit={vr.unit}
          hint={`${voltsToKv(receiving.lineVoltageMagV).toFixed(4)} kV`}
        />
        <Stat label="Vs (L-L)" value={vs.value} unit={vs.unit} emphasis />
        <Stat label="Load Pʀ" value={load.value} unit={load.unit} />
        <Stat
          label={`PF (${input.powerFactorType})`}
          value={input.powerFactor.toFixed(3)}
        />
        <Stat label="Line current" value={ir.value} unit={ir.unit} />
        <Stat
          label="Regulation"
          value={formatPercent(performance.voltageRegulationPercent)}
          emphasis
        />
      </div>
    </section>
  );
}
