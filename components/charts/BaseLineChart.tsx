"use client";

import * as React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AXIS_COLOR, GRID_COLOR, MARKER_COLOR } from "@/lib/theme";
import { formatCompact, formatNumber } from "@/lib/formatting";
import type { ChartPoint } from "@/lib/graphGenerators";

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  unit?: string;
  dashed?: boolean;
}

export interface BaseLineChartProps {
  data: ChartPoint[];
  series: ChartSeries[];
  xLabel: string;
  yLabel: string;
  xUnit?: string;
  yUnit?: string;
  operating?: { x: number; values: Record<string, number> };
  height?: number;
  /** Decimals shown in the tooltip for y-values. */
  yDecimals?: number;
}

interface TooltipPayloadItem {
  dataKey: string;
  value: number | null;
  color: string;
}

function ChartTooltip({
  active,
  payload,
  label,
  series,
  xLabel,
  xUnit,
  yDecimals,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: number;
  series: ChartSeries[];
  xLabel: string;
  xUnit?: string;
  yDecimals: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-md border border-white/10 bg-[hsl(222_44%_10%)]/95 px-3 py-2 text-xs shadow-glass-lg backdrop-blur">
      <div className="mb-1 font-medium text-muted-foreground">
        {xLabel}: <span className="tabular text-foreground">{formatNumber(label ?? 0, 3)}</span>
        {xUnit ? ` ${xUnit}` : ""}
      </div>
      <div className="space-y-0.5">
        {payload.map((item) => {
          const s = series.find((ser) => ser.key === item.dataKey);
          if (!s) return null;
          return (
            <div key={item.dataKey} className="flex items-center gap-2">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
                aria-hidden
              />
              <span className="text-muted-foreground">{s.label}:</span>
              <span className="tabular font-medium text-foreground">
                {item.value == null ? "—" : formatNumber(item.value, yDecimals)}
                {s.unit ? ` ${s.unit}` : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BaseLineChartImpl({
  data,
  series,
  xLabel,
  yLabel,
  xUnit,
  yUnit,
  operating,
  height = 300,
  yDecimals = 2,
}: BaseLineChartProps) {
  return (
    <div style={{ width: "100%", height }} aria-hidden={false}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 18, bottom: 28, left: 8 }}>
          <CartesianGrid stroke={GRID_COLOR} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="x"
            type="number"
            domain={["dataMin", "dataMax"]}
            tick={{ fill: AXIS_COLOR, fontSize: 11 }}
            tickFormatter={formatCompact}
            stroke={GRID_COLOR}
            label={{
              value: `${xLabel}${xUnit ? ` (${xUnit})` : ""}`,
              position: "insideBottom",
              offset: -14,
              fill: AXIS_COLOR,
              fontSize: 12,
            }}
          />
          <YAxis
            tick={{ fill: AXIS_COLOR, fontSize: 11 }}
            tickFormatter={formatCompact}
            stroke={GRID_COLOR}
            width={56}
            label={{
              value: `${yLabel}${yUnit ? ` (${yUnit})` : ""}`,
              angle: -90,
              position: "insideLeft",
              style: { textAnchor: "middle", fill: AXIS_COLOR, fontSize: 12 },
            }}
          />
          <Tooltip
            content={
              <ChartTooltip series={series} xLabel={xLabel} xUnit={xUnit} yDecimals={yDecimals} />
            }
            cursor={{ stroke: AXIS_COLOR, strokeDasharray: "4 4", strokeOpacity: 0.5 }}
          />
          {operating ? (
            <ReferenceLine
              x={operating.x}
              stroke={MARKER_COLOR}
              strokeDasharray="5 4"
              strokeOpacity={0.7}
              label={{
                value: "operating",
                position: "top",
                fill: MARKER_COLOR,
                fontSize: 10,
              }}
            />
          ) : null}
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              strokeDasharray={s.dashed ? "6 4" : undefined}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 0 }}
              isAnimationActive={false}
              connectNulls={false}
            />
          ))}
          {operating
            ? series.map((s) => {
                const y = operating.values[s.key];
                if (!Number.isFinite(y)) return null;
                return (
                  <ReferenceDot
                    key={`op-${s.key}`}
                    x={operating.x}
                    y={y}
                    r={4.5}
                    fill={MARKER_COLOR}
                    stroke="hsl(222,47%,6%)"
                    strokeWidth={1.5}
                    isFront
                  />
                );
              })
            : null}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Memoized to avoid re-render churn while sliders move. */
export const BaseLineChart = React.memo(BaseLineChartImpl);
