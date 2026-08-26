"use client";

import { useMemo, useState } from "react";
import { abcdVsLength, bParamVsLength } from "@/lib/graphGenerators";
import { CHART_COLORS } from "@/lib/theme";
import { BaseLineChart, type ChartSeries } from "./BaseLineChart";
import { ChartCard } from "./ChartCard";
import { cn } from "@/lib/utils";
import type { TransmissionLineInput } from "@/types/transmission";

type View = "magnitudes" | "bComponents";

const MAG_SERIES: ChartSeries[] = [
  { key: "A", label: "|A|", color: CHART_COLORS.cyan, unit: "" },
  { key: "B", label: "|B|", color: CHART_COLORS.amber, unit: "Ω" },
  { key: "C", label: "|C|", color: CHART_COLORS.green, unit: "S" },
  { key: "D", label: "|D|", color: CHART_COLORS.violet, unit: "", dashed: true },
];

const B_SERIES: ChartSeries[] = [
  { key: "reB", label: "Re(B)", color: CHART_COLORS.cyan, unit: "Ω" },
  { key: "imB", label: "Im(B)", color: CHART_COLORS.amber, unit: "Ω" },
  { key: "magB", label: "|B|", color: CHART_COLORS.indigo, unit: "Ω" },
];

export function ABCDLengthChart({ input }: { input: TransmissionLineInput }) {
  const [view, setView] = useState<View>("magnitudes");
  const mag = useMemo(() => abcdVsLength(input), [input]);
  const bComp = useMemo(() => bParamVsLength(input), [input]);

  const active = view === "magnitudes" ? mag : bComp;
  const series = view === "magnitudes" ? MAG_SERIES : B_SERIES;

  return (
    <ChartCard
      title="ABCD Parameter Variation vs Line Length"
      description={
        view === "magnitudes"
          ? "|A| = |D| = 1 and |C| = 0 stay constant for a short line, while |B| = |Z| grows with length."
          : "The B parameter equals Z: Re(B) = R = r·l grows linearly; Im(B) = X = ω·L·l grows linearly."
      }
      info="Because A, C, D are constant and only B varies with length, the magnitudes view can look flat for A/C/D. Switch to the B-components view to inspect how B = R + jX develops."
      legendSeries={series}
    >
      <div className="mb-2 inline-flex rounded-md border border-white/10 bg-secondary/40 p-0.5 text-xs">
        {(["magnitudes", "bComponents"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={cn(
              "rounded px-2.5 py-1 font-medium transition-colors",
              view === v
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {v === "magnitudes" ? "|A| |B| |C| |D|" : "Re(B) Im(B) |B|"}
          </button>
        ))}
      </div>
      <BaseLineChart
        data={active.points}
        operating={active.operating}
        series={series}
        xLabel="Line length"
        xUnit="km"
        yLabel={view === "magnitudes" ? "Parameter magnitude" : "B component"}
        yUnit={view === "magnitudes" ? "mixed units" : "Ω"}
        yDecimals={3}
      />
    </ChartCard>
  );
}
