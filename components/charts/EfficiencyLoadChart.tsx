"use client";

import { useMemo } from "react";
import { efficiencyVsLoad } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function EfficiencyLoadChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => efficiencyVsLoad(input), [input]);
  return (
    <ChartCard
      title="Transmission Efficiency vs Load"
      description="Efficiency falls as load rises because copper loss grows with the square of current."
      info="η = P_R / P_S. Since P_loss = 3·I²·R rises with the square of current, a heavily loaded line delivers a smaller fraction of the power it draws."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "eta", label: "Efficiency", color: CHART_COLORS.green, unit: "%" }]}
        xLabel="Load power"
        xUnit="MW"
        yLabel="Efficiency"
        yUnit="%"
      />
    </ChartCard>
  );
}
