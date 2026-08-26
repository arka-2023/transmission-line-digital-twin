/**
 * export.ts
 * -----------------------------------------------------------------------------
 * Export the current operating point as JSON or CSV. Values are reported in
 * convenient engineering units alongside the raw inputs. Downloads are
 * triggered client-side via an object URL; all functions are SSR-safe.
 */

import { wattsToMw, varToMvar, vaToMva, voltsToKv } from "@/lib/units";
import type { TransmissionLineResult } from "@/types/transmission";

export interface ExportRow {
  section: string;
  quantity: string;
  value: number;
  unit: string;
}

/** Round for export display without losing meaningful precision. */
const r = (n: number, d = 6): number => {
  if (!Number.isFinite(n)) return NaN;
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

/** Flatten a result into labelled rows (shared by CSV and JSON exports). */
export function buildExportRows(res: TransmissionLineResult): ExportRow[] {
  const { input, impedance, abcd, receiving, sending, voltageDrop, performance } = res;
  return [
    { section: "Input", quantity: "Receiving voltage (L-L)", value: input.lineVoltageKV, unit: "kV" },
    { section: "Input", quantity: "Frequency", value: input.frequencyHz, unit: "Hz" },
    { section: "Input", quantity: "Line length", value: input.lengthKm, unit: "km" },
    { section: "Input", quantity: "Resistance", value: input.resistanceOhmPerKm, unit: "Ω/km" },
    { section: "Input", quantity: "Inductance", value: input.inductanceMhPerKm, unit: "mH/km" },
    { section: "Input", quantity: "Load power", value: input.loadMW, unit: "MW" },
    { section: "Input", quantity: "Power factor", value: input.powerFactor, unit: `(${input.powerFactorType})` },

    { section: "Impedance", quantity: "Total resistance R", value: r(impedance.totalResistanceOhm), unit: "Ω" },
    { section: "Impedance", quantity: "Total reactance X", value: r(impedance.totalReactanceOhm), unit: "Ω" },
    { section: "Impedance", quantity: "|Z|", value: r(impedance.Z.polar.magnitude), unit: "Ω" },
    { section: "Impedance", quantity: "∠Z", value: r(impedance.Z.polar.angleDeg), unit: "°" },

    { section: "ABCD", quantity: "A", value: r(abcd.A.polar.magnitude), unit: "(dimensionless)" },
    { section: "ABCD", quantity: "|B|", value: r(abcd.B.polar.magnitude), unit: "Ω" },
    { section: "ABCD", quantity: "∠B", value: r(abcd.B.polar.angleDeg), unit: "°" },
    { section: "ABCD", quantity: "C", value: r(abcd.C.polar.magnitude), unit: "S" },
    { section: "ABCD", quantity: "D", value: r(abcd.D.polar.magnitude), unit: "(dimensionless)" },

    { section: "Receiving end", quantity: "Phase voltage", value: r(receiving.phaseVoltage.polar.magnitude), unit: "V" },
    { section: "Receiving end", quantity: "Current |I_R|", value: r(receiving.current.polar.magnitude), unit: "A" },
    { section: "Receiving end", quantity: "Current ∠I_R", value: r(receiving.current.polar.angleDeg), unit: "°" },
    { section: "Receiving end", quantity: "Active power P_R", value: r(wattsToMw(receiving.activePowerW)), unit: "MW" },
    { section: "Receiving end", quantity: "Reactive power Q_R", value: r(varToMvar(receiving.reactivePowerVar)), unit: "Mvar" },
    { section: "Receiving end", quantity: "Apparent power S_R", value: r(vaToMva(receiving.apparentPowerVA)), unit: "MVA" },

    { section: "Sending end", quantity: "Phase voltage |V_S|", value: r(sending.phaseVoltage.polar.magnitude), unit: "V" },
    { section: "Sending end", quantity: "Phase voltage ∠V_S", value: r(sending.phaseVoltage.polar.angleDeg), unit: "°" },
    { section: "Sending end", quantity: "Line voltage (L-L)", value: r(voltsToKv(sending.lineVoltageMagV)), unit: "kV" },
    { section: "Sending end", quantity: "Current |I_S|", value: r(sending.current.polar.magnitude), unit: "A" },
    { section: "Sending end", quantity: "Active power P_S", value: r(wattsToMw(sending.activePowerW)), unit: "MW" },
    { section: "Sending end", quantity: "Reactive power Q_S", value: r(varToMvar(sending.reactivePowerVar)), unit: "Mvar" },
    { section: "Sending end", quantity: "Apparent power S_S", value: r(vaToMva(sending.apparentPowerVA)), unit: "MVA" },
    { section: "Sending end", quantity: "Power factor", value: r(sending.powerFactor, 4), unit: `(${sending.powerFactorType})` },

    { section: "Voltage drop", quantity: "|ΔV| (phase)", value: r(voltageDrop.drop.polar.magnitude), unit: "V" },
    { section: "Voltage drop", quantity: "∠ΔV", value: r(voltageDrop.drop.polar.angleDeg), unit: "°" },

    { section: "Performance", quantity: "Voltage regulation", value: r(performance.voltageRegulationPercent, 4), unit: "%" },
    { section: "Performance", quantity: "Copper loss P_loss", value: r(wattsToMw(performance.copperLossW)), unit: "MW" },
    { section: "Performance", quantity: "Efficiency η", value: r(performance.efficiencyPercent, 4), unit: "%" },
  ];
}

function triggerDownload(content: string, filename: string, mime: string): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

const timestamp = (): string => new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");

/** Download the full result as structured JSON. */
export function downloadJSON(res: TransmissionLineResult): void {
  const payload = {
    meta: {
      title: "Transmission Line Digital Twin — Result Export",
      author: "Arka Chowdhury",
      model: "Short transmission line (A=1, B=Z, C=0, D=1)",
      generatedAt: new Date().toISOString(),
    },
    input: res.input,
    rows: buildExportRows(res),
  };
  triggerDownload(JSON.stringify(payload, null, 2), `transmission-twin-${timestamp()}.json`, "application/json");
}

/** Download the flattened rows as CSV. */
export function downloadCSV(res: TransmissionLineResult): void {
  const rows = buildExportRows(res);
  const header = "Section,Quantity,Value,Unit";
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const body = rows
    .map((row) => [esc(row.section), esc(row.quantity), Number.isFinite(row.value) ? row.value : "", esc(row.unit)].join(","))
    .join("\n");
  triggerDownload(`${header}\n${body}\n`, `transmission-twin-${timestamp()}.csv`, "text/csv");
}
