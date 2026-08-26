"use client";

import * as React from "react";
import { FileJson, FileSpreadsheet, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTwin } from "@/components/TwinProvider";
import { downloadCSV, downloadJSON } from "@/lib/export";

export function ExportMenu() {
  const { result } = useTwin();
  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => downloadJSON(result)}
        title="Download the full result as JSON"
      >
        <FileJson className="h-4 w-4" />
        <span className="hidden sm:inline">JSON</span>
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="gap-1.5"
        onClick={() => downloadCSV(result)}
        title="Download the result table as CSV"
      >
        <FileSpreadsheet className="h-4 w-4" />
        <span className="hidden sm:inline">CSV</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        onClick={() => typeof window !== "undefined" && window.print()}
        title="Print or save as PDF"
        aria-label="Print or save as PDF"
      >
        <Printer className="h-4 w-4" />
      </Button>
    </div>
  );
}
