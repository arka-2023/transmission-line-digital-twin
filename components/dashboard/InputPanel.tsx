"use client";

import * as React from "react";
import { RotateCcw, SlidersHorizontal, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { InfoTip } from "./InfoTip";
import { NUMERIC_FIELDS, useTwin, type NumericField } from "@/components/TwinProvider";
import type { TransmissionLineInput } from "@/types/transmission";
import { cn } from "@/lib/utils";

interface FieldConfig {
  key: NumericField;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  info: string;
}

const FIELD_CONFIG: FieldConfig[] = [
  {
    key: "lineVoltageKV",
    label: "Receiving voltage (L-L)",
    unit: "kV",
    min: 0.4,
    max: 66,
    step: 0.1,
    info: "Line-to-line voltage at the receiving end. Used as the phasor reference; phase voltage = V_LL / √3.",
  },
  {
    key: "frequencyHz",
    label: "Frequency",
    unit: "Hz",
    min: 40,
    max: 70,
    step: 0.5,
    info: "System frequency f. Sets angular frequency ω = 2πf, which scales inductive reactance.",
  },
  {
    key: "lengthKm",
    label: "Line length",
    unit: "km",
    min: 0,
    max: 200,
    step: 1,
    info: "Total route length l. Both R = r·l and X = ω·L·l scale directly with length.",
  },
  {
    key: "resistanceOhmPerKm",
    label: "Resistance",
    unit: "Ω/km",
    min: 0,
    max: 1.5,
    step: 0.01,
    info: "Series resistance per unit length r. Drives copper loss and the in-phase voltage drop.",
  },
  {
    key: "inductanceMhPerKm",
    label: "Inductance",
    unit: "mH/km",
    min: 0,
    max: 5,
    step: 0.05,
    info: "Series inductance per unit length L. Converted to H/km, then X = ω·L·l.",
  },
  {
    key: "loadMW",
    label: "Load power",
    unit: "MW",
    min: 0,
    max: 20,
    step: 0.1,
    info: "Three-phase real power drawn at the receiving end. Sets receiving current I = P / (√3·V_LL·PF).",
  },
  {
    key: "powerFactor",
    label: "Power factor",
    unit: "",
    min: 0.1,
    max: 1,
    step: 0.01,
    info: "Load power factor (0 < PF ≤ 1). Lower PF means more current for the same real power.",
  },
];

const EXAMPLES: { name: string; input: TransmissionLineInput }[] = [
  {
    name: "132 kV sub-transmission (well-behaved)",
    input: {
      lineVoltageKV: 132,
      frequencyHz: 50,
      lengthKm: 60,
      resistanceOhmPerKm: 0.12,
      inductanceMhPerKm: 1.0,
      loadMW: 40,
      powerFactor: 0.95,
      powerFactorType: "lagging",
    },
  },
  {
    name: "33 kV feeder (moderate)",
    input: {
      lineVoltageKV: 33,
      frequencyHz: 50,
      lengthKm: 25,
      resistanceOhmPerKm: 0.3,
      inductanceMhPerKm: 1.2,
      loadMW: 8,
      powerFactor: 0.9,
      powerFactorType: "lagging",
    },
  },
];

function NumericFieldRow({ config }: { config: FieldConfig }) {
  const { input, draft, errors, setField } = useTwin();
  const id = `field-${config.key}`;
  const errId = `${id}-error`;
  const error = errors[config.key];
  const sliderValue = Number.isFinite(input[config.key] as number)
    ? (input[config.key] as number)
    : config.min;
  // Allow the slider to reach the current value even if it exceeds the preset max.
  const sliderMax = Math.max(config.max, sliderValue);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="flex items-center gap-1">
          {config.label}
          <InfoTip label={`About ${config.label}`}>{config.info}</InfoTip>
        </Label>
        {config.unit ? (
          <span className="font-mono text-xs text-muted-foreground">{config.unit}</span>
        ) : null}
      </div>
      <div className="mt-1.5 flex items-center gap-3">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          step={config.step}
          value={draft[config.key]}
          invalid={!!error}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => setField(config.key, e.target.value)}
          className="w-28"
        />
        <Slider
          value={[sliderValue]}
          min={config.min}
          max={sliderMax}
          step={config.step}
          onValueChange={(v) => setField(config.key, String(v[0]))}
          aria-label={`${config.label} slider`}
          className="flex-1"
        />
      </div>
      {error ? (
        <p id={errId} role="alert" className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function PowerFactorTypeToggle() {
  const { input, setPowerFactorType } = useTwin();
  return (
    <div>
      <div className="flex items-center gap-1">
        <Label className="flex items-center gap-1">
          Power-factor type
          <InfoTip label="About power-factor type">
            Lagging (inductive) loads draw reactive power and increase the sending voltage;
            leading (capacitive) loads can raise the receiving voltage.
          </InfoTip>
        </Label>
      </div>
      <div
        role="radiogroup"
        aria-label="Power-factor type"
        className="mt-1.5 inline-flex w-full rounded-md border border-white/10 bg-secondary/40 p-0.5"
      >
        {(["lagging", "leading"] as const).map((type) => (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={input.powerFactorType === type}
            onClick={() => setPowerFactorType(type)}
            className={cn(
              "flex-1 rounded px-3 py-1.5 text-sm font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              input.powerFactorType === type
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
}

export function InputPanel() {
  const { reset, loadExample, recalculate } = useTwin();

  return (
    <section aria-labelledby="input-panel-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="input-panel-title" className="flex items-center gap-2 text-base font-semibold">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          Line Parameters
        </h2>
        <Badge variant="outline" className="gap-1">
          <Zap className="h-3 w-3 text-primary" />
          3-phase
        </Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Balanced three-phase, short-line model. Edits update the entire twin instantly.
      </p>

      <div className="mt-4 space-y-4">
        {FIELD_CONFIG.map((config) => (
          <NumericFieldRow key={config.key} config={config} />
        ))}
        <PowerFactorTypeToggle />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={reset} className="gap-1.5">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset to assignment values
        </Button>
        <Button variant="ghost" size="sm" onClick={recalculate} title="Recalculate (updates are already automatic)">
          Recalculate
        </Button>
      </div>

      <div className="mt-4 border-t border-white/10 pt-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Load an example
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <Button
              key={ex.name}
              variant="outline"
              size="sm"
              onClick={() => loadExample(ex.input)}
              className="text-xs"
            >
              {ex.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Screen-reader hint: which fields are numeric and their ranges are labelled above. */}
      <span className="sr-only">
        All parameters accept direct numeric entry or slider adjustment. Invalid values show inline
        error messages and are not applied to the model.
      </span>
      {/* Keep NUMERIC_FIELDS import meaningful for exhaustiveness. */}
      <span className="hidden" aria-hidden data-fields={NUMERIC_FIELDS.join(",")} />
    </section>
  );
}
