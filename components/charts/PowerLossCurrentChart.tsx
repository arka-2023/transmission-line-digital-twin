"use client";

import { useMemo } from "react";
import { lossVsCurrent } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function PowerLossCurrentChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => lossVsCurrent(input), [input]);
  return (
    <ChartCard
      title="Power Loss vs Current"
      description="The quadratic copper-loss law P_loss = 3·I²·R at the current operating resistance."
      info="With R fixed at the operating value, loss grows with the square of line current — doubling current quadruples the copper loss."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "loss", label: "Copper loss", color: CHART_COLORS.amber, unit: "MW" }]}
        xLabel="Line current"
        xUnit="A"
        yLabel="Power loss"
        yUnit="MW"
        yDecimals={3}
      />
    </ChartCard>
  );
}
