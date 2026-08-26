"use client";

import * as React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary. Keeps a friendly, on-brand surface if anything
 * throws during rendering — the deterministic engine itself never throws, so
 * this is a safety net rather than an expected path.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Surface for local debugging; no secrets are involved on the client.
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="glass-strong w-full max-w-md rounded-lg p-6 text-center">
        <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-destructive/15 text-destructive">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold text-foreground">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The interface hit an unexpected error while rendering. Your inputs are saved locally, so
          you can safely try again.
        </p>
        {error?.digest ? (
          <p className="mt-2 font-mono text-xs text-muted-foreground/70">ref: {error.digest}</p>
        ) : null}
        <Button onClick={reset} className="mt-5 gap-1.5">
          <RotateCcw className="h-4 w-4" />
          Try again
        </Button>
        <p className="mt-4 text-xs text-muted-foreground">Made by Arka Chowdhury</p>
      </div>
    </div>
  );
}
