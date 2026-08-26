"use client";

import { useMemo } from "react";
import { vrVsPowerFactor } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function VoltageRegulationPFChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => vrVsPowerFactor(input), [input]);
  return (
    <ChartCard
      title="Voltage Regulation vs Power Factor"
      description={`Swept 0.5 → 1.0 at the current ${input.powerFactorType} nature. Lower PF means more current for the same power.`}
      info="For the same real power, a lower power factor requires more current, increasing the IZ drop. Note the current PF nature (lagging/leading) is held while PF magnitude is swept."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vr", label: "Voltage regulation", color: CHART_COLORS.indigo, unit: "%" }]}
        xLabel="Power factor"
        yLabel="Voltage regulation"
        yUnit="%"
        yDecimals={2}
      />
    </ChartCard>
  );
}
