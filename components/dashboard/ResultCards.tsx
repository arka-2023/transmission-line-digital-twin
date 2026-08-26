"use client";

import * as React from "react";
import { LayoutGrid, ListTree } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { MetricCard } from "./MetricCard";
import { PhasorValue } from "./PhasorValue";
import { InfoTip } from "./InfoTip";
import {
  formatAngle,
  formatApparent,
  formatCurrent,
  formatNumber,
  formatOhm,
  formatPercent,
  formatPower,
  formatReactive,
  formatVoltage,
} from "@/lib/formatting";
import { CHART_COLORS } from "@/lib/theme";
import { cn } from "@/lib/utils";
import type { PhasorReport } from "@/types/transmission";

type View = "summary" | "detailed";

function DetailRow({
  label,
  children,
  info,
}: {
  label: string;
  children: React.ReactNode;
  info?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5">
      <span className="flex items-center gap-1 text-sm text-muted-foreground">
        {label}
        {info ? <InfoTip label={`About ${label}`}>{info}</InfoTip> : null}
      </span>
      <span className="text-right text-sm">{children}</span>
    </div>
  );
}

function DetailGroup({
  title,
  accent,
  children,
}: {
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-secondary/20 p-3.5">
      <div className="mb-1 flex items-center gap-2">
        <span className="h-3 w-1 rounded-full" style={{ backgroundColor: accent }} aria-hidden />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="divide-y divide-white/5">{children}</div>
    </div>
  );
}

function Phasor({ report, unit }: { report: PhasorReport; unit?: string }) {
  return <PhasorValue report={report} unit={unit} className="items-end text-right" />;
}

export function ResultCards() {
  const { result } = useTwin();
  const [view, setView] = React.useState<View>("summary");
  const { impedance, receiving, sending, voltageDrop, performance } = result;

  const vs = formatVoltage(sending.lineVoltageMagV, 3);
  const ps = formatPower(sending.activePowerW, 3);
  const loss = formatPower(performance.copperLossW, 4);
  const ir = formatCurrent(receiving.current.polar.magnitude, 2);

  return (
    <section aria-labelledby="results-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="results-title" className="text-base font-semibold">
          Results
        </h2>
        <div
          role="tablist"
          aria-label="Result detail level"
          className="inline-flex rounded-md border border-white/10 bg-secondary/40 p-0.5 text-xs"
        >
          {([
            { key: "summary", label: "Summary", Icon: LayoutGrid },
            { key: "detailed", label: "Detailed", Icon: ListTree },
          ] as const).map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={view === key}
              onClick={() => setView(key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded px-3 py-1 font-medium transition-colors",
                view === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {view === "summary" ? (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <MetricCard
            label="Sending Voltage (L-L)"
            value={vs.value}
            unit={vs.unit}
            accent={CHART_COLORS.indigo}
            copyValue={`${vs.raw} ${vs.unit}`}
            sub={<>∠ {formatAngle(sending.phaseVoltage.polar.angleDeg, 3)} (phase)</>}
            info="Magnitude of the sending-end line-to-line voltage required to hold the receiving voltage under load."
          />
          <MetricCard
            label="Voltage Regulation"
            value={formatNumber(performance.voltageRegulationPercent, 2)}
            unit="%"
            accent={CHART_COLORS.red}
            copyValue={`${performance.voltageRegulationPercent} %`}
            info="(|Vs| − |Vʀ|) / |Vʀ| × 100 for a short line (A = 1). Higher means the voltage sags more under load."
          />
          <MetricCard
            label="Efficiency"
            value={formatNumber(performance.efficiencyPercent, 3)}
            unit="%"
            accent={CHART_COLORS.green}
            copyValue={`${performance.efficiencyPercent} %`}
            info="η = Pʀ / Ps × 100. The remainder is dissipated as I²R copper loss in the line."
          />
          <MetricCard
            label="Copper Loss (3φ)"
            value={loss.value}
            unit={loss.unit}
            accent={CHART_COLORS.amber}
            copyValue={`${loss.raw} ${loss.unit}`}
            info="Total three-phase resistive loss, 3·I²·R."
          />
          <MetricCard
            label="Sending Power"
            value={ps.value}
            unit={ps.unit}
            accent={CHART_COLORS.blue}
            copyValue={`${ps.raw} ${ps.unit}`}
            info="Real power that must be supplied at the sending end, Pʀ + copper loss."
          />
          <MetricCard
            label="Line Current"
            value={ir.value}
            unit={ir.unit}
            accent={CHART_COLORS.amber}
            copyValue={`${ir.raw} A`}
            sub={<>∠ {formatAngle(receiving.current.polar.angleDeg, 2)}</>}
            info="Receiving-end current magnitude; identical to the sending current for a short line (C = 0, D = 1)."
          />
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <DetailGroup title="Series Impedance (Z = R + jX)" accent={CHART_COLORS.amber}>
            <DetailRow label="Resistance R">{formatOhm(impedance.totalResistanceOhm).value} Ω</DetailRow>
            <DetailRow label="Reactance X">{formatOhm(impedance.totalReactanceOhm).value} Ω</DetailRow>
            <DetailRow label="Impedance Z">
              <Phasor report={impedance.Z} unit="Ω" />
            </DetailRow>
          </DetailGroup>

          <DetailGroup title="Receiving End" accent={CHART_COLORS.cyan}>
            <DetailRow label="Phase voltage Vʀ" info="Reference phasor at ∠0°.">
              <Phasor report={receiving.phaseVoltage} unit="V" />
            </DetailRow>
            <DetailRow label="Current Iʀ">
              <Phasor report={receiving.current} unit="A" />
            </DetailRow>
            <DetailRow label="Active power Pʀ">{formatPower(receiving.activePowerW).value} MW</DetailRow>
            <DetailRow label="Reactive power Qʀ">
              {formatReactive(receiving.reactivePowerVar).value} Mvar
            </DetailRow>
            <DetailRow label="Apparent power Sʀ">
              {formatApparent(receiving.apparentPowerVA).value} MVA
            </DetailRow>
          </DetailGroup>

          <DetailGroup title="Sending End" accent={CHART_COLORS.indigo}>
            <DetailRow label="Phase voltage Vs">
              <Phasor report={sending.phaseVoltage} unit="V" />
            </DetailRow>
            <DetailRow label="Line voltage (L-L)">
              {formatVoltage(sending.lineVoltageMagV).value} kV
            </DetailRow>
            <DetailRow label="Current Is">
              <Phasor report={sending.current} unit="A" />
            </DetailRow>
            <DetailRow label="Active power Ps">{formatPower(sending.activePowerW).value} MW</DetailRow>
            <DetailRow label="Reactive power Qs">
              {formatReactive(sending.reactivePowerVar).value} Mvar
            </DetailRow>
            <DetailRow label="Power factor">
              {formatNumber(sending.powerFactor, 4)} ({sending.powerFactorType})
            </DetailRow>
          </DetailGroup>

          <DetailGroup title="Voltage Drop & Performance" accent={CHART_COLORS.red}>
            <DetailRow label="Voltage drop ΔV" info="ΔV = Vs − Vʀ (per phase).">
              <Phasor report={voltageDrop.drop} unit="V" />
            </DetailRow>
            <DetailRow label="Drop (% of Vʀ)">
              {formatPercent(voltageDrop.percentOfReceiving)}
            </DetailRow>
            <DetailRow label="Voltage regulation">
              {formatPercent(performance.voltageRegulationPercent)}
            </DetailRow>
            <DetailRow label="Efficiency η">{formatPercent(performance.efficiencyPercent)}</DetailRow>
            <DetailRow
              label="Power balance residual"
              info="|Ps − (Pʀ + loss)|; should be ≈ 0, confirming internal consistency."
            >
              {formatPower(performance.powerBalanceResidualW, 3).value}{" "}
              {formatPower(performance.powerBalanceResidualW, 3).unit}
            </DetailRow>
          </DetailGroup>
        </div>
      )}
    </section>
  );
}
