"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useTwin } from "@/components/TwinProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { InfoTip } from "./InfoTip";
import { buildExportRows } from "@/lib/export";
import { angleDeg, magnitude, mul, sub } from "@/lib/complex";
import { cn } from "@/lib/utils";

type Availability = "checking" | "available" | "unavailable";
type Mode = "explain" | "validate" | "ask";

interface Check {
  label: string;
  pass: boolean;
  detail: string;
}

export function AIInsights() {
  const { result } = useTwin();
  const [availability, setAvailability] = React.useState<Availability>("checking");
  const [loading, setLoading] = React.useState(false);
  const [activeMode, setActiveMode] = React.useState<Mode | null>(null);
  const [answer, setAnswer] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [question, setQuestion] = React.useState("");
  const [unavailableMsg, setUnavailableMsg] = React.useState<string | null>(null);

  // Deterministic context sent to the model (never asks it to compute).
  const context = React.useMemo(() => {
    const rows = buildExportRows(result);
    const body = rows
      .map((r) => `${r.section} — ${r.quantity}: ${Number.isFinite(r.value) ? r.value : "n/a"} ${r.unit}`)
      .join("\n");
    return `Short transmission line — computed operating point (deterministic engine):\n${body}`;
  }, [result]);

  // Deterministic self-checks — the "analytical" half of the comparison.
  const checks = React.useMemo<Check[]>(() => {
    const { performance, sending, abcd } = result;
    const eff = performance.efficiencyPercent;
    const residual = performance.powerBalanceResidualW;
    const ps = Math.abs(sending.activePowerW);
    const relOk = ps > 0 ? residual / ps < 1e-6 : residual < 1e-6;
    const det = sub(mul(abcd.A.rect, abcd.D.rect), mul(abcd.B.rect, abcd.C.rect));
    const detMag = magnitude(det);
    const detAng = angleDeg(det);
    return [
      {
        label: "Efficiency ≤ 100%",
        pass: Number.isFinite(eff) && eff <= 100 + 1e-6,
        detail: Number.isFinite(eff) ? `${eff.toFixed(2)}%` : "—",
      },
      {
        label: "Power balance  Ps ≈ Pʀ + loss",
        pass: Number.isFinite(residual) && (residual < 1 || relOk),
        detail: Number.isFinite(residual) ? `residual ${residual.toExponential(2)} W` : "—",
      },
      {
        label: "Reciprocity  AD − BC = 1",
        pass: Math.abs(detMag - 1) < 1e-9 && Math.abs(detAng) < 1e-9,
        detail: `${detMag.toFixed(4)} ∠ ${detAng.toFixed(2)}°`,
      },
      {
        label: "All quantities finite",
        pass: result.valid,
        detail: result.valid ? "ok" : "non-finite present",
      },
    ];
  }, [result]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/ai")
      .then((r) => r.json())
      .then((d: { available?: boolean }) => {
        if (active) setAvailability(d.available ? "available" : "unavailable");
      })
      .catch(() => {
        if (active) setAvailability("unavailable");
      });
    return () => {
      active = false;
    };
  }, []);

  const run = React.useCallback(
    async (mode: Mode, q?: string) => {
      setLoading(true);
      setError(null);
      setAnswer(null);
      setActiveMode(mode);
      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, question: q, context }),
        });
        const data = (await res.json()) as {
          available?: boolean;
          text?: string;
          error?: string;
          message?: string;
        };
        if (data.available === false) {
          setAvailability("unavailable");
          setUnavailableMsg(data.message ?? "AI assistant is not configured.");
        } else if (data.error) {
          setError(data.error);
        } else {
          setAnswer(data.text ?? "");
        }
      } catch {
        setError("Network error contacting the AI service.");
      } finally {
        setLoading(false);
      }
    },
    [context],
  );

  const onAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (q.length > 0) void run("ask", q);
  };

  return (
    <section aria-labelledby="ai-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <h2 id="ai-title" className="text-base font-semibold">
          AI Engineering Assistant
        </h2>
        <Badge variant="secondary">Optional</Badge>
        <InfoTip label="About the AI assistant">
          The assistant only explains and validates results in natural language. All numbers come
          from the deterministic engine — the AI never performs the electrical calculations, and the
          app is fully functional without it.
        </InfoTip>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* --- deterministic self-checks (analytical) --- */}
        <div className="rounded-lg border border-white/10 bg-secondary/15 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ShieldCheck className="h-4 w-4 text-signal-green" />
            Deterministic self-checks
          </h3>
          <ul className="space-y-1.5">
            {checks.map((c) => (
              <li key={c.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2 text-muted-foreground">
                  {c.pass ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-signal-green" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-destructive" />
                  )}
                  {c.label}
                </span>
                <span className="tabular text-xs text-muted-foreground">{c.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-muted-foreground">
            These checks are computed analytically and are always available.
          </p>
        </div>

        {/* --- AI verdict / assistant --- */}
        <div className="rounded-lg border border-white/10 bg-secondary/15 p-3.5">
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <MessageSquare className="h-4 w-4 text-primary" />
            AI validation &amp; explanation
          </h3>

          {availability === "unavailable" ? (
            <p className="rounded-md border border-white/10 bg-black/20 px-3 py-2 text-xs text-muted-foreground">
              {unavailableMsg ??
                "AI assistant is not configured. Set ANTHROPIC_API_KEY on the server to enable it — everything else works without it."}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={availability !== "available" || loading}
                  onClick={() => void run("explain")}
                >
                  Explain operating point
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={availability !== "available" || loading}
                  onClick={() => void run("validate")}
                >
                  Validate results
                </Button>
              </div>

              <form onSubmit={onAsk} className="mt-2 flex gap-2">
                <Input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about this operating point…"
                  maxLength={600}
                  aria-label="Ask the AI a question about the current results"
                  disabled={availability !== "available" || loading}
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={availability !== "available" || loading || question.trim().length === 0}
                >
                  Ask
                </Button>
              </form>

              <div className="mt-3 min-h-[3rem]" aria-live="polite">
                {loading ? (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {activeMode === "validate"
                      ? "Validating…"
                      : activeMode === "ask"
                        ? "Thinking…"
                        : "Generating explanation…"}
                  </p>
                ) : error ? (
                  <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {error}
                  </p>
                ) : answer ? (
                  <div
                    className={cn(
                      "whitespace-pre-wrap rounded-md border border-white/10 bg-black/20 px-3 py-2 text-sm leading-relaxed text-foreground/90",
                    )}
                  >
                    {answer}
                  </div>
                ) : availability === "checking" ? (
                  <p className="text-xs text-muted-foreground">Checking availability…</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Ask the assistant to explain or validate the current results. It treats the
                    computed numbers as ground truth.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        AI responses are advisory. The deterministic engine remains the single source of truth for
        every value shown in this application.
      </p>
    </section>
  );
}
