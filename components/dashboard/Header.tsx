"use client";

import * as React from "react";
import { Zap } from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { ExportMenu } from "./ExportMenu";
import { cn } from "@/lib/utils";

export function Header() {
  const { hydrated, result } = useTwin();
  const live = hydrated && result.valid;

  return (
    <header className="border-b border-white/10 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-primary/90 to-signal-indigo/80 shadow-glass">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h1 className="truncate text-base font-semibold leading-tight text-foreground sm:text-lg">
                Transmission Line Digital Twin
              </h1>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium text-primary">
                Made by Arka Chowdhury
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              AI-Assisted Short Transmission Line Analysis &amp; ABCD Parameter Simulator
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-secondary/40 px-2.5 py-1 text-xs text-muted-foreground md:inline-flex"
            title={live ? "Model is live and results are valid" : "Initialising"}
          >
            <span className="relative flex h-2 w-2" aria-hidden>
              <span
                className={cn(
                  "absolute inline-flex h-full w-full rounded-full bg-signal-green opacity-75",
                  live ? "animate-ping" : "",
                )}
              />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal-green" />
            </span>
            Digital Twin • Live
          </span>
          <ExportMenu />
        </div>
      </div>
    </header>
  );
}
