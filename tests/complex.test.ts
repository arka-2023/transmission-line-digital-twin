import { describe, it, expect } from "vitest";
import {
  add,
  angle,
  angleDeg,
  complex,
  conjugate,
  div,
  fromPolar,
  fromPolarDeg,
  magnitude,
  mul,
  scale,
  sub,
  toPolar,
  ZERO,
  ONE,
  degToRad,
  radToDeg,
  isFiniteComplex,
} from "@/lib/complex";

describe("complex arithmetic", () => {
  it("adds and subtracts componentwise", () => {
    expect(add(complex(1, 2), complex(3, -5))).toEqual({ re: 4, im: -3 });
    expect(sub(complex(1, 2), complex(3, -5))).toEqual({ re: -2, im: 7 });
  });

  it("multiplies using (ac - bd) + j(ad + bc)", () => {
    // (1 + 2j)(3 + 4j) = 3 + 4j + 6j + 8j^2 = -5 + 10j
    expect(mul(complex(1, 2), complex(3, 4))).toEqual({ re: -5, im: 10 });
    // j * j = -1
    expect(mul(complex(0, 1), complex(0, 1))).toEqual({ re: -1, im: 0 });
  });

  it("divides using the conjugate method", () => {
    // (1 + 0j)/(0 + 1j) = -j
    const q = div(complex(1, 0), complex(0, 1));
    expect(q.re).toBeCloseTo(0, 12);
    expect(q.im).toBeCloseTo(-1, 12);
  });

  it("returns NaN on division by zero rather than throwing", () => {
    const q = div(complex(1, 1), ZERO);
    expect(Number.isNaN(q.re)).toBe(true);
    expect(Number.isNaN(q.im)).toBe(true);
    expect(isFiniteComplex(q)).toBe(false);
  });

  it("computes conjugate, magnitude, and angle", () => {
    expect(conjugate(complex(3, 4))).toEqual({ re: 3, im: -4 });
    expect(magnitude(complex(3, 4))).toBe(5);
    expect(angleDeg(complex(0, 1))).toBeCloseTo(90, 12);
    expect(angle(complex(-1, 0))).toBeCloseTo(Math.PI, 12);
  });

  it("scales by a real factor", () => {
    expect(scale(complex(2, -3), 2.5)).toEqual({ re: 5, im: -7.5 });
  });

  it("round-trips rectangular <-> polar", () => {
    const z = complex(16, 18.8496);
    const p = toPolar(z);
    expect(p.magnitude).toBeCloseTo(24.7246, 3);
    expect(p.angleDeg).toBeCloseTo(49.6745, 3);
    const back = fromPolar(p.magnitude, p.angleRad);
    expect(back.re).toBeCloseTo(z.re, 9);
    expect(back.im).toBeCloseTo(z.im, 9);
  });

  it("builds from polar in degrees", () => {
    const z = fromPolarDeg(10, 30);
    expect(z.re).toBeCloseTo(10 * Math.cos(Math.PI / 6), 12);
    expect(z.im).toBeCloseTo(10 * Math.sin(Math.PI / 6), 12);
  });

  it("has correct identities", () => {
    expect(ZERO).toEqual({ re: 0, im: 0 });
    expect(ONE).toEqual({ re: 1, im: 0 });
  });

  it("converts angle units", () => {
    expect(degToRad(180)).toBeCloseTo(Math.PI, 12);
    expect(radToDeg(Math.PI)).toBeCloseTo(180, 12);
  });
});
