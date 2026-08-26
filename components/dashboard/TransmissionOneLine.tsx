"use client";

import * as React from "react";
import { useTwin } from "@/components/TwinProvider";
import { formatCurrent, formatOhm, formatPower, formatVoltage } from "@/lib/formatting";
import { CHART_COLORS, PHASOR_COLORS } from "@/lib/theme";
import { InfoTip } from "./InfoTip";

const WIRE = "hsl(215, 18%, 52%)";
const TEXT_MAIN = "hsl(210, 40%, 96%)";
const TEXT_MUTED = "hsl(215, 16%, 64%)";

/**
 * Responsive single-line (one-line) diagram of the short transmission line:
 *   source → sending bus → series impedance Z = R + jX → receiving bus → load.
 * Quantities are labelled live from the engine result.
 */
export function TransmissionOneLine() {
  const { result } = useTwin();
  const { impedance, receiving, sending } = result;

  const vs = formatVoltage(sending.lineVoltageMagV, 2);
  const vr = formatVoltage(receiving.lineVoltageMagV, 2);
  const current = formatCurrent(receiving.current.polar.magnitude, 1);
  const rOhm = formatOhm(impedance.totalResistanceOhm, 2);
  const xOhm = formatOhm(impedance.totalReactanceOhm, 2);
  const load = formatPower(receiving.activePowerW, 2);

  return (
    <section aria-labelledby="oneline-title" className="glass rounded-lg p-4 sm:p-5">
      <div className="mb-2 flex items-center gap-2">
        <h2 id="oneline-title" className="text-base font-semibold">
          Single-Line Diagram
        </h2>
        <InfoTip label="About the single-line diagram">
          A balanced three-phase line drawn as one phase. The series impedance Z = R + jX sits
          between the sending and receiving buses; shunt admittance is neglected for a short line.
        </InfoTip>
      </div>

      <svg
        viewBox="0 0 820 250"
        role="img"
        aria-label="One-line diagram from source through series impedance to load"
        className="h-auto w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* ---- source (sending) ---- */}
        <circle cx="60" cy="110" r="26" fill="none" stroke={PHASOR_COLORS.Vs} strokeWidth="2.5" />
        <path
          d="M 46 110 q 7 -14 14 0 q 7 14 14 0"
          fill="none"
          stroke={PHASOR_COLORS.Vs}
          strokeWidth="2"
        />
        <line x1="86" y1="110" x2="130" y2="110" stroke={WIRE} strokeWidth="2.5" />

        {/* ---- sending bus ---- */}
        <line x1="130" y1="52" x2="130" y2="178" stroke={PHASOR_COLORS.Vs} strokeWidth="4" strokeLinecap="round" />
        <text x="130" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT_MAIN}>
          Sending
        </text>
        <text x="130" y="198" textAnchor="middle" fontSize="12" fill={PHASOR_COLORS.Vs}>
          Vs = {vs.value} {vs.unit}
        </text>
        <text x="130" y="214" textAnchor="middle" fontSize="11" fill={TEXT_MUTED}>
          (line-to-line)
        </text>

        {/* ---- conductor + current arrow ---- */}
        <line x1="130" y1="110" x2="280" y2="110" stroke={WIRE} strokeWidth="2.5" />
        <g>
          <line x1="188" y1="88" x2="230" y2="88" stroke={CHART_COLORS.amber} strokeWidth="2" />
          <path d="M 230 88 l -8 -4 l 0 8 z" fill={CHART_COLORS.amber} />
          <text x="188" y="80" fontSize="12" fill={CHART_COLORS.amber}>
            I = {current.value} {current.unit}
          </text>
        </g>

        {/* ---- resistor R (zigzag) ---- */}
        <polyline
          points="280,110 290,96 305,124 320,96 335,124 350,96 365,124 372,110"
          fill="none"
          stroke={CHART_COLORS.amber}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* ---- inductor X (humps) ---- */}
        <path
          d="M 384 110 q 12 -22 24 0 q 12 -22 24 0 q 12 -22 24 0 q 12 -22 24 0"
          fill="none"
          stroke={CHART_COLORS.indigo}
          strokeWidth="2.5"
        />
        <line x1="372" y1="110" x2="384" y2="110" stroke={WIRE} strokeWidth="2.5" />
        <line x1="480" y1="110" x2="690" y2="110" stroke={WIRE} strokeWidth="2.5" />

        {/* ---- impedance labels ---- */}
        <text x="385" y="70" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT_MAIN}>
          Z = R + jX
        </text>
        <text x="326" y="150" textAnchor="middle" fontSize="12" fill={CHART_COLORS.amber}>
          R = {rOhm.value} Ω
        </text>
        <text x="444" y="150" textAnchor="middle" fontSize="12" fill={CHART_COLORS.indigo}>
          X = {xOhm.value} Ω
        </text>

        {/* ---- receiving bus ---- */}
        <line x1="690" y1="52" x2="690" y2="178" stroke={PHASOR_COLORS.Vr} strokeWidth="4" strokeLinecap="round" />
        <text x="690" y="40" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT_MAIN}>
          Receiving
        </text>
        <text x="690" y="198" textAnchor="middle" fontSize="12" fill={PHASOR_COLORS.Vr}>
          Vʀ = {vr.value} {vr.unit}
        </text>
        <text x="690" y="214" textAnchor="middle" fontSize="11" fill={TEXT_MUTED}>
          (line-to-line)
        </text>

        {/* ---- load ---- */}
        <line x1="690" y1="110" x2="760" y2="110" stroke={CHART_COLORS.green} strokeWidth="2.5" />
        <path d="M 760 110 l -12 -7 l 0 14 z" fill={CHART_COLORS.green} />
        <text x="770" y="106" fontSize="13" fontWeight="600" fill={TEXT_MAIN}>
          Load
        </text>
        <text x="770" y="122" fontSize="11" fill={TEXT_MUTED}>
          {load.value} {load.unit}
        </text>
      </svg>
    </section>
  );
}
