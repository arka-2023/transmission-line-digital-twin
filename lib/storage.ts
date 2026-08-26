/**
 * storage.ts
 * -----------------------------------------------------------------------------
 * Persist the latest VALID input configuration to localStorage so the digital
 * twin reopens where the user left off. First visit → assignment defaults.
 * All access is SSR-safe and never throws (private mode, quota, disabled).
 */

import { DEFAULT_INPUT } from "@/lib/transmissionLine";
import { isValidInput } from "@/lib/validation";
import type { TransmissionLineInput } from "@/types/transmission";

const STORAGE_KEY = "tldt:input:v1";

/** Read the persisted input, falling back to assignment defaults. */
export function loadInput(): TransmissionLineInput {
  if (typeof window === "undefined") return DEFAULT_INPUT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_INPUT;
    const parsed = JSON.parse(raw) as Partial<TransmissionLineInput>;
    // Only trust a fully valid configuration; otherwise reset to defaults.
    return isValidInput(parsed) ? parsed : DEFAULT_INPUT;
  } catch {
    return DEFAULT_INPUT;
  }
}

/** Persist a valid input. No-ops on invalid input or when storage is unavailable. */
export function saveInput(input: TransmissionLineInput): void {
  if (typeof window === "undefined") return;
  if (!isValidInput(input)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
  } catch {
    /* storage disabled / quota exceeded — non-fatal */
  }
}

/** Remove the persisted configuration (used by a hard reset if ever needed). */
export function clearInput(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* non-fatal */
  }
}
