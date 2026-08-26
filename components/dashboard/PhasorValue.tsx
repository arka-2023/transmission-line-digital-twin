"use client";

import * as React from "react";
import { formatPolar, formatRect } from "@/lib/formatting";
import type { PhasorReport } from "@/types/transmission";
import { cn } from "@/lib/utils";

interface PhasorValueProps {
  report: PhasorReport;
  unit?: string;
  magDecimals?: number;
  angDecimals?: number;
  rectDecimals?: number;
  /** Hide the rectangular sub-line (polar only). */
  polarOnly?: boolean;
  className?: string;
}

/**
 * Renders a phasor in polar form (primary) with the rectangular form beneath.
 * NaN-safe via the underlying formatters.
 */
export function PhasorValue({
  report,
  unit = "",
  magDecimals = 4,
  angDecimals = 4,
  rectDecimals = 4,
  polarOnly = false,
  className,
}: PhasorValueProps) {
  return (
    <span className={cn("inline-flex flex-col", className)}>
      <span className="tabular font-medium text-foreground">
        {formatPolar(report.polar.magnitude, report.polar.angleDeg, magDecimals, angDecimals, unit)}
      </span>
      {!polarOnly ? (
        <span className="tabular text-xs text-muted-foreground">
          {formatRect(report.rect, rectDecimals, unit)}
        </span>
      ) : null}
    </span>
  );
}
