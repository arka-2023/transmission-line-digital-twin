"use client";

import { useMemo } from "react";
import { vrVsResistance } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function VoltageRegulationResistanceChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => vrVsResistance(input), [input]);
  return (
    <ChartCard
      title="Voltage Regulation vs Resistance"
      description="Higher conductor resistance per km increases the in-phase component of the voltage drop."
      info="Series resistance R = r·l scales directly with resistance per km. Larger R increases both the real voltage drop and I²R loss, raising regulation."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vr", label: "Voltage regulation", color: CHART_COLORS.amber, unit: "%" }]}
        xLabel="Resistance"
        xUnit="Ω/km"
        yLabel="Voltage regulation"
        yUnit="%"
      />
    </ChartCard>
  );
}
