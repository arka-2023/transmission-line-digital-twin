"use client";

import { useMemo } from "react";
import { vrVsLength } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function VoltageRegulationLengthChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => vrVsLength(input), [input]);
  return (
    <ChartCard
      title="Voltage Regulation vs Line Length"
      description="Longer lines add series R and X, raising the sending voltage needed and thus regulation."
      info="Voltage regulation grows with line length because both total resistance (R = r·l) and reactance (X = ω·L·l) increase, enlarging the voltage drop across the line."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vr", label: "Voltage regulation", color: CHART_COLORS.cyan, unit: "%" }]}
        xLabel="Line length"
        xUnit="km"
        yLabel="Voltage regulation"
        yUnit="%"
      />
    </ChartCard>
  );
}
