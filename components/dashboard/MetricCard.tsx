"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { InfoTip } from "./InfoTip";
import { CopyButton } from "./CopyButton";

export interface MetricCardProps {
  label: string;
  value: string;
  unit?: string;
  /** Secondary line, e.g. the polar form or an alternate representation. */
  sub?: React.ReactNode;
  info?: React.ReactNode;
  /** Left accent bar color (a CHART_COLORS value or CSS color). */
  accent?: string;
  /** Raw string to expose via a copy button (shown on hover/focus). */
  copyValue?: string;
  className?: string;
}

/**
 * A single result readout: small label, large tabular value + unit, optional
 * secondary line, info tooltip, and copy affordance. Used across the dashboard.
 */
export function MetricCard({
  label,
  value,
  unit,
  sub,
  info,
  accent,
  copyValue,
  className,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-lg border border-white/10 bg-secondary/25 p-3.5 transition-colors hover:bg-secondary/40",
        className,
      )}
    >
      {accent ? (
        <span
          className="absolute inset-y-0 left-0 w-1"
          style={{ backgroundColor: accent }}
          aria-hidden
        />
      ) : null}
      <div className="flex items-start justify-between gap-2 pl-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <div className="flex items-center gap-0.5">
          {copyValue ? <CopyButton value={copyValue} label={`Copy ${label}`} /> : null}
          {info ? <InfoTip label={`About ${label}`}>{info}</InfoTip> : null}
        </div>
      </div>
      <div className="mt-1.5 flex items-baseline gap-1.5 pl-1.5">
        <span className="tabular text-2xl font-semibold leading-none text-foreground">{value}</span>
        {unit ? <span className="text-sm font-medium text-muted-foreground">{unit}</span> : null}
      </div>
      {sub ? <div className="mt-1.5 pl-1.5 text-xs tabular text-muted-foreground">{sub}</div> : null}
    </div>
  );
}
