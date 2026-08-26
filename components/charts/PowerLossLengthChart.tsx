"use client";

import { useMemo } from "react";
import { lossVsLength } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function PowerLossLengthChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => lossVsLength(input), [input]);
  return (
    <ChartCard
      title="Power Loss vs Line Length"
      description="Copper loss rises linearly with length through R = r·l (current held at the operating value's law)."
      info="P_loss = 3·I²·R and R = r·l. As length increases, resistance and therefore I²R loss increase. Current itself also shifts as impedance changes; each point is a full engine recalculation."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "loss", label: "Copper loss", color: CHART_COLORS.red, unit: "MW" }]}
        xLabel="Line length"
        xUnit="km"
        yLabel="Power loss"
        yUnit="MW"
        yDecimals={3}
      />
    </ChartCard>
  );
}
