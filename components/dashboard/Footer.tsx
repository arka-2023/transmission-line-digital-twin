import * as React from "react";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-white/10 bg-background/60">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary/90 to-signal-indigo/80">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Transmission Line Digital Twin</p>
            <p className="text-xs text-muted-foreground">
              Deterministic short-line (ABCD) analysis · AI features optional
            </p>
          </div>
        </div>
        <div className="text-xs text-muted-foreground sm:text-right">
          <p className="text-sm font-medium text-foreground">Made by Arka Chowdhury</p>
          <p>All electrical calculations run deterministically — no AI is used for the math.</p>
        </div>
      </div>
    </footer>
  );
}
