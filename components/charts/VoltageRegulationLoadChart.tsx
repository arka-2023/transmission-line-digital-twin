"use client";

import { useMemo } from "react";
import { vrVsLoad } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function VoltageRegulationLoadChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => vrVsLoad(input), [input]);
  return (
    <ChartCard
      title="Voltage Regulation vs Load Power"
      description="Higher load draws more current, increasing the drop across the fixed series impedance."
      info="At fixed voltage and power factor, receiving current is proportional to load power. More current means a larger IZ drop and higher regulation."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vr", label: "Voltage regulation", color: CHART_COLORS.blue, unit: "%" }]}
        xLabel="Load power"
        xUnit="MW"
        yLabel="Voltage regulation"
        yUnit="%"
      />
    </ChartCard>
  );
}
