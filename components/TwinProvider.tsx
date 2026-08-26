"use client";

import * as React from "react";
import { calculateTransmissionLine, DEFAULT_INPUT } from "@/lib/transmissionLine";
import { validateInput, toNumber } from "@/lib/validation";
import { loadInput, saveInput } from "@/lib/storage";
import type {
  PowerFactorType,
  TransmissionLineInput,
  TransmissionLineResult,
  ValidationErrors,
} from "@/types/transmission";

export const NUMERIC_FIELDS = [
  "lineVoltageKV",
  "frequencyHz",
  "lengthKm",
  "resistanceOhmPerKm",
  "inductanceMhPerKm",
  "loadMW",
  "powerFactor",
] as const;

export type NumericField = (typeof NUMERIC_FIELDS)[number];
type DraftMap = Record<NumericField, string>;

function inputToDraft(input: TransmissionLineInput): DraftMap {
  return {
    lineVoltageKV: String(input.lineVoltageKV),
    frequencyHz: String(input.frequencyHz),
    lengthKm: String(input.lengthKm),
    resistanceOhmPerKm: String(input.resistanceOhmPerKm),
    inductanceMhPerKm: String(input.inductanceMhPerKm),
    loadMW: String(input.loadMW),
    powerFactor: String(input.powerFactor),
  };
}

interface TwinContextValue {
  /** Always a fully valid operating point (last good commit). */
  input: TransmissionLineInput;
  /** Raw text as typed, per numeric field (allows transient invalid states). */
  draft: DraftMap;
  /** Field-level validation messages for the current draft. */
  errors: ValidationErrors;
  /** Deterministic engine result for `input` (memoized). */
  result: TransmissionLineResult;
  /** True once persisted state has been read on the client. */
  hydrated: boolean;
  setField: (field: NumericField, rawValue: string) => void;
  setPowerFactorType: (type: PowerFactorType) => void;
  reset: () => void;
  loadExample: (example: TransmissionLineInput) => void;
  /** Optional explicit recompute (updates are already automatic). */
  recalculate: () => void;
}

const TwinContext = React.createContext<TwinContextValue | null>(null);

export function TwinProvider({ children }: { children: React.ReactNode }) {
  const [input, setInput] = React.useState<TransmissionLineInput>(DEFAULT_INPUT);
  const [draft, setDraft] = React.useState<DraftMap>(() => inputToDraft(DEFAULT_INPUT));
  const [errors, setErrors] = React.useState<ValidationErrors>({});
  const [hydrated, setHydrated] = React.useState(false);
  const [nonce, setNonce] = React.useState(0);

  // Hydrate from localStorage after mount (SSR renders defaults for parity).
  React.useEffect(() => {
    const stored = loadInput();
    setInput(stored);
    setDraft(inputToDraft(stored));
    setHydrated(true);
  }, []);

  // Persist every valid committed input.
  React.useEffect(() => {
    if (hydrated) saveInput(input);
  }, [input, hydrated]);

  const setField = React.useCallback(
    (field: NumericField, rawValue: string) => {
      setDraft((prev) => ({ ...prev, [field]: rawValue }));
      const num = toNumber(rawValue);
      setInput((prev) => {
        const candidate: TransmissionLineInput = { ...prev, [field]: num };
        const nextErrors = validateInput(candidate);
        setErrors(nextErrors);
        // Commit only when THIS field is individually valid, keeping `input`
        // always-valid so the twin & charts never receive junk.
        if (!nextErrors[field] && Number.isFinite(num)) {
          return candidate;
        }
        return prev;
      });
    },
    [],
  );

  const setPowerFactorType = React.useCallback((type: PowerFactorType) => {
    setInput((prev) => ({ ...prev, powerFactorType: type }));
  }, []);

  const reset = React.useCallback(() => {
    setInput(DEFAULT_INPUT);
    setDraft(inputToDraft(DEFAULT_INPUT));
    setErrors({});
  }, []);

  const loadExample = React.useCallback((example: TransmissionLineInput) => {
    setInput(example);
    setDraft(inputToDraft(example));
    setErrors({});
  }, []);

  const recalculate = React.useCallback(() => {
    // Re-parse the full draft; commit if globally valid. Also bumps a nonce so
    // any purely presentational memo can refresh. Not required for correctness.
    setDraft((currentDraft) => {
      const candidate: TransmissionLineInput = {
        lineVoltageKV: toNumber(currentDraft.lineVoltageKV),
        frequencyHz: toNumber(currentDraft.frequencyHz),
        lengthKm: toNumber(currentDraft.lengthKm),
        resistanceOhmPerKm: toNumber(currentDraft.resistanceOhmPerKm),
        inductanceMhPerKm: toNumber(currentDraft.inductanceMhPerKm),
        loadMW: toNumber(currentDraft.loadMW),
        powerFactor: toNumber(currentDraft.powerFactor),
        powerFactorType: input.powerFactorType,
      };
      const nextErrors = validateInput(candidate);
      setErrors(nextErrors);
      if (Object.keys(nextErrors).length === 0) setInput(candidate);
      return currentDraft;
    });
    setNonce((n) => n + 1);
  }, [input.powerFactorType]);

  const result = React.useMemo(
    () => calculateTransmissionLine(input),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input, nonce],
  );

  const value = React.useMemo<TwinContextValue>(
    () => ({
      input,
      draft,
      errors,
      result,
      hydrated,
      setField,
      setPowerFactorType,
      reset,
      loadExample,
      recalculate,
    }),
    [input, draft, errors, result, hydrated, setField, setPowerFactorType, reset, loadExample, recalculate],
  );

  return <TwinContext.Provider value={value}>{children}</TwinContext.Provider>;
}

export function useTwin(): TwinContextValue {
  const ctx = React.useContext(TwinContext);
  if (!ctx) throw new Error("useTwin must be used within a TwinProvider");
  return ctx;
}
