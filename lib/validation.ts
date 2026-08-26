/**
 * validation.ts
 * -----------------------------------------------------------------------------
 * Zod-based validation for transmission-line inputs. Guards against every
 * invalid case called out in the spec: negatives, zero/negative frequency &
 * voltage, PF ≤ 0, PF > 1, NaN, and Infinity. Returns friendly, field-level
 * messages so the UI can show inline errors and never feed junk to the engine.
 */

import { z } from "zod";
import type { TransmissionLineInput, ValidationErrors } from "@/types/transmission";

/**
 * A finite number that is present. `.finite()` rejects both NaN and ±Infinity
 * while remaining a ZodNumber, so range constraints can still be chained.
 */
const finiteNumber = (label: string) =>
  z
    .number({
      invalid_type_error: `${label} must be a number`,
      required_error: `${label} is required`,
    })
    .finite(`${label} must be a finite number`);

export const transmissionLineSchema = z.object({
  lineVoltageKV: finiteNumber("Line voltage").positive("Line voltage must be greater than 0 kV"),
  frequencyHz: finiteNumber("Frequency").positive("Frequency must be greater than 0 Hz"),
  lengthKm: finiteNumber("Line length").nonnegative("Line length cannot be negative"),
  resistanceOhmPerKm: finiteNumber("Resistance").nonnegative("Resistance cannot be negative"),
  inductanceMhPerKm: finiteNumber("Inductance").nonnegative("Inductance cannot be negative"),
  loadMW: finiteNumber("Load power").nonnegative("Load power cannot be negative"),
  powerFactor: finiteNumber("Power factor")
    .gt(0, "Power factor must be greater than 0")
    .lte(1, "Power factor cannot exceed 1"),
  powerFactorType: z.enum(["lagging", "leading"], {
    invalid_type_error: "Power-factor type must be lagging or leading",
  }),
});

/** Validate a candidate input, returning field-level error messages (empty = ok). */
export function validateInput(input: Partial<TransmissionLineInput>): ValidationErrors {
  const result = transmissionLineSchema.safeParse(input);
  if (result.success) return {};
  const errors: ValidationErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof TransmissionLineInput | undefined;
    if (key && !errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}

/** True when the input passes all constraints. */
export function isValidInput(input: Partial<TransmissionLineInput>): input is TransmissionLineInput {
  return transmissionLineSchema.safeParse(input).success;
}

/**
 * Coerce a raw string field into a number for validation. Empty string and
 * unparseable text become NaN so the schema rejects them with a clear message.
 */
export function toNumber(raw: string): number {
  if (raw.trim() === "") return NaN;
  const n = Number(raw);
  return n;
}
