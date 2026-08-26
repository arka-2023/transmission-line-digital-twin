"use client";

import { useMemo } from "react";
import { vrVsInductance } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function VoltageRegulationInductanceChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => vrVsInductance(input), [input]);
  return (
    <ChartCard
      title="Voltage Regulation vs Inductance"
      description="Greater inductance raises reactance X = ω·L·l, increasing the quadrature voltage drop."
      info="Inductive reactance grows with inductance per km. For a lagging load this reactive drop adds strongly to regulation."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vr", label: "Voltage regulation", color: CHART_COLORS.violet, unit: "%" }]}
        xLabel="Inductance"
        xUnit="mH/km"
        yLabel="Voltage regulation"
        yUnit="%"
      />
    </ChartCard>
  );
}
