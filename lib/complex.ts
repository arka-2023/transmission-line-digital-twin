/**
 * complex.ts
 * -----------------------------------------------------------------------------
 * A small, dependency-free, immutable complex-number utility used by the
 * transmission-line engine. All electrical phasor arithmetic funnels through
 * here so that complex math is implemented once, correctly, and tested.
 *
 * Convention: a complex number is { re, im } with the imaginary unit j
 * (electrical-engineering notation). Angles are in RADIANS internally; helpers
 * are provided to convert to/from degrees at the boundaries.
 */

export interface Complex {
  /** Real part */
  readonly re: number;
  /** Imaginary part (coefficient of j) */
  readonly im: number;
}

/** Construct a complex number from rectangular components. */
export function complex(re: number, im = 0): Complex {
  return { re, im };
}

/** The additive identity, 0 + j0. */
export const ZERO: Complex = { re: 0, im: 0 };

/** The multiplicative identity, 1 + j0. */
export const ONE: Complex = { re: 1, im: 0 };

/** Addition: (a + b). */
export function add(a: Complex, b: Complex): Complex {
  return { re: a.re + b.re, im: a.im + b.im };
}

/** Subtraction: (a - b). */
export function sub(a: Complex, b: Complex): Complex {
  return { re: a.re - b.re, im: a.im - b.im };
}

/** Multiplication: (a * b) = (ac - bd) + j(ad + bc). */
export function mul(a: Complex, b: Complex): Complex {
  return {
    re: a.re * b.re - a.im * b.im,
    im: a.re * b.im + a.im * b.re,
  };
}

/**
 * Division: a / b. Uses the standard conjugate method.
 * Returns {NaN, NaN} on division by exact zero rather than throwing, so a
 * single degenerate value never crashes a chart; callers guard as needed.
 */
export function div(a: Complex, b: Complex): Complex {
  const denom = b.re * b.re + b.im * b.im;
  if (denom === 0) {
    return { re: NaN, im: NaN };
  }
  return {
    re: (a.re * b.re + a.im * b.im) / denom,
    im: (a.im * b.re - a.re * b.im) / denom,
  };
}

/** Scale a complex number by a real scalar. */
export function scale(a: Complex, k: number): Complex {
  return { re: a.re * k, im: a.im * k };
}

/** Complex conjugate: (re - j·im). */
export function conjugate(a: Complex): Complex {
  return { re: a.re, im: -a.im };
}

/** Magnitude (modulus) |a| = sqrt(re^2 + im^2). Uses hypot for numerical safety. */
export function magnitude(a: Complex): number {
  return Math.hypot(a.re, a.im);
}

/** Argument (phase angle) in RADIANS, in (-pi, pi], via atan2. */
export function angle(a: Complex): number {
  return Math.atan2(a.im, a.re);
}

/** Argument (phase angle) in DEGREES. */
export function angleDeg(a: Complex): number {
  return radToDeg(Math.atan2(a.im, a.re));
}

/** Build a complex number from polar form given a magnitude and angle in RADIANS. */
export function fromPolar(mag: number, angleRad: number): Complex {
  return { re: mag * Math.cos(angleRad), im: mag * Math.sin(angleRad) };
}

/** Build a complex number from polar form given a magnitude and angle in DEGREES. */
export function fromPolarDeg(mag: number, angleDegrees: number): Complex {
  return fromPolar(mag, degToRad(angleDegrees));
}

/** Polar representation: magnitude plus angle (both radians and degrees). */
export interface Polar {
  magnitude: number;
  angleRad: number;
  angleDeg: number;
}

/** Convert rectangular -> polar. */
export function toPolar(a: Complex): Polar {
  const angleRad = angle(a);
  return {
    magnitude: magnitude(a),
    angleRad,
    angleDeg: radToDeg(angleRad),
  };
}

// --- angle unit helpers -------------------------------------------------------

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** True when both parts are finite real numbers (no NaN / Infinity). */
export function isFiniteComplex(a: Complex): boolean {
  return Number.isFinite(a.re) && Number.isFinite(a.im);
}
