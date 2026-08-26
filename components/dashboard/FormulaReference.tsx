"use client";

import * as React from "react";
import { BookOpen } from "lucide-react";
import { MathBlock } from "@/components/ui/math";
import { InfoTip } from "./InfoTip";

interface Formula {
  tex: string;
  note: string;
}
interface Group {
  title: string;
  formulas: Formula[];
}

const GROUPS: Group[] = [
  {
    title: "Series Impedance",
    formulas: [
      { tex: "R = r\\,\\ell", note: "Total resistance from resistance per unit length." },
      { tex: "X = 2\\pi f\\, L\\, \\ell", note: "Inductive reactance; L in H/km." },
      { tex: "Z = R + jX", note: "Series impedance per phase." },
    ],
  },
  {
    title: "ABCD Parameters (short line)",
    formulas: [
      {
        tex: "\\begin{bmatrix} A & B \\\\ C & D \\end{bmatrix} = \\begin{bmatrix} 1 & Z \\\\ 0 & 1 \\end{bmatrix}",
        note: "Shunt admittance neglected ⇒ C = 0, A = D = 1.",
      },
      { tex: "V_S = A V_R + B I_R", note: "Sending voltage from the two-port relation." },
      { tex: "I_S = C V_R + D I_R", note: "Sending current; reduces to I_S = I_R." },
      { tex: "AD - BC = 1", note: "Reciprocity condition (satisfied identically)." },
    ],
  },
  {
    title: "Receiving End",
    formulas: [
      { tex: "V_{R(\\phi)} = \\dfrac{V_{LL}}{\\sqrt{3}}", note: "Phase (line-to-neutral) voltage, reference ∠0°." },
      { tex: "\\varphi = \\cos^{-1}(\\text{PF})", note: "Load angle; sign set by lagging/leading." },
      { tex: "|I_R| = \\dfrac{P}{\\sqrt{3}\\,V_{LL}\\,\\text{PF}}", note: "Line current for three-phase real power P." },
      { tex: "S_R = 3\\,V_R I_R^{*}", note: "Complex three-phase receiving power." },
    ],
  },
  {
    title: "Voltage Drop & Regulation",
    formulas: [
      { tex: "\\Delta V = V_S - V_R", note: "Per-phase voltage drop across the line." },
      {
        tex: "\\%\\text{VR} = \\dfrac{|V_S|/|A| - |V_R|}{|V_R|}\\times 100",
        note: "Short-line convention with A = 1.",
      },
    ],
  },
  {
    title: "Losses & Efficiency",
    formulas: [
      { tex: "P_{loss} = 3\\,I^2 R", note: "Three-phase copper loss." },
      { tex: "P_S = 3\\,\\Re\\{V_S I_S^{*}\\}", note: "Sending real power (equals P_R + P_loss)." },
      { tex: "\\eta = \\dfrac{P_R}{P_S}\\times 100", note: "Transmission efficiency." },
    ],
  },
];

export function FormulaReference() {
  return (
    <section aria-labelledby="formula-title" className="glass-strong rounded-lg p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <BookOpen className="h-4 w-4 text-primary" />
        <h2 id="formula-title" className="text-base font-semibold">
          Formula Reference
        </h2>
        <InfoTip label="About the formula reference">
          The governing equations of the short-line model. These are the exact relations the
          deterministic engine evaluates.
        </InfoTip>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {GROUPS.map((group) => (
          <div key={group.title} className="rounded-lg border border-white/10 bg-secondary/15 p-3.5">
            <h3 className="mb-2 text-sm font-semibold text-primary">{group.title}</h3>
            <ul className="space-y-2.5">
              {group.formulas.map((formula, i) => (
                <li key={i}>
                  <div className="rounded-md bg-black/20 px-2 py-0.5">
                    <MathBlock tex={formula.tex} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{formula.note}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
