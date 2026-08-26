"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InfoTip } from "@/components/dashboard/InfoTip";
import type { ChartSeries } from "./BaseLineChart";

export function ChartLegend({ series }: { series: ChartSeries[] }) {
  return (
    <ul className="mb-1 flex flex-wrap gap-x-4 gap-y-1" aria-label="Chart series legend">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="inline-block h-2.5 w-3 rounded-sm"
            style={{
              backgroundColor: s.color,
              backgroundImage: s.dashed
                ? "repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,.35) 2px, rgba(0,0,0,.35) 4px)"
                : undefined,
            }}
            aria-hidden
          />
          {s.label}
          {s.unit ? <span className="opacity-70"> ({s.unit})</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function ChartCard({
  title,
  description,
  info,
  legendSeries,
  children,
}: {
  title: string;
  description?: string;
  info?: string;
  legendSeries?: ChartSeries[];
  children: React.ReactNode;
}) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm sm:text-base">{title}</CardTitle>
          {info ? <InfoTip label={`About ${title}`}>{info}</InfoTip> : null}
        </div>
        {description ? (
          <p className="text-xs text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pt-0">
        {legendSeries && legendSeries.length > 1 ? <ChartLegend series={legendSeries} /> : null}
        <div className="flex-1">{children}</div>
      </CardContent>
    </Card>
  );
}
