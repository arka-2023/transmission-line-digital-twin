"use client";

import { useMemo } from "react";
import { sendingVoltageVsLoad } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import type { TransmissionLineInput } from "@/types/transmission";

export function SendingVoltageLoadChart({ input }: { input: TransmissionLineInput }) {
  const { points, operating } = useMemo(() => sendingVoltageVsLoad(input), [input]);
  return (
    <ChartCard
      title="Sending-End Voltage (L-L) vs Load"
      description="Line-to-line sending voltage required to hold 11 kV at the receiving end as load rises."
      info="Plotted as line-to-line magnitude |V_S,LL| = √3·|V_S,phase|. As load grows, a higher sending voltage is needed to overcome the larger IZ drop."
    >
      <BaseLineChart
        data={points}
        operating={operating}
        series={[{ key: "vsLL", label: "Sending voltage (L-L)", color: CHART_COLORS.cyan, unit: "kV" }]}
        xLabel="Load power"
        xUnit="MW"
        yLabel="Sending voltage (L-L)"
        yUnit="kV"
        yDecimals={2}
      />
    </ChartCard>
  );
}
