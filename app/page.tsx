"use client";

import * as React from "react";
import { TwinProvider } from "@/components/TwinProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/dashboard/Header";
import { Navigation } from "@/components/dashboard/Navigation";
import { InputPanel } from "@/components/dashboard/InputPanel";
import { OperatingPoint } from "@/components/dashboard/OperatingPoint";
import { TransmissionOneLine } from "@/components/dashboard/TransmissionOneLine";
import { ResultCards } from "@/components/dashboard/ResultCards";
import { ABCDPanel } from "@/components/dashboard/ABCDPanel";
import { DetailedCalculations } from "@/components/dashboard/DetailedCalculations";
import { FormulaReference } from "@/components/dashboard/FormulaReference";
import { PhasorDiagram } from "@/components/dashboard/PhasorDiagram";
import { PerformancePanel } from "@/components/dashboard/PerformancePanel";
import { GraphGallery } from "@/components/dashboard/GraphGallery";
import { AIInsights } from "@/components/dashboard/AIInsights";
import { Footer } from "@/components/dashboard/Footer";

export default function Page() {
  return (
    <TwinProvider>
      <TooltipProvider delayDuration={200} skipDelayDuration={300}>
        <div className="flex min-h-screen flex-col">
          {/* Sticky header + section navigation (single sticky container to avoid overlap) */}
          <div className="sticky top-0 z-30">
            <Header />
            <Navigation />
          </div>

          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
              {/* Control surface — sticky sidebar on large screens */}
              <aside className="lg:sticky lg:top-[7rem] lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:pr-1 [scrollbar-width:thin]">
                <InputPanel />
              </aside>

              {/* Results column */}
              <div className="min-w-0 space-y-6">
                <section
                  id="overview"
                  aria-label="Overview"
                  className="scroll-mt-32 space-y-6 outline-none"
                >
                  <OperatingPoint />
                  <TransmissionOneLine />
                  <ResultCards />
                  <ABCDPanel />
                </section>

                <section
                  id="calculations"
                  aria-label="Step-by-step calculations"
                  className="scroll-mt-32 space-y-6 outline-none"
                >
                  <DetailedCalculations />
                  <FormulaReference />
                </section>

                <section
                  id="phasor"
                  aria-label="Phasor diagram"
                  className="scroll-mt-32 outline-none"
                >
                  <PhasorDiagram />
                </section>

                <section
                  id="performance"
                  aria-label="Performance analysis"
                  className="scroll-mt-32 outline-none"
                >
                  <PerformancePanel />
                </section>

                <section
                  id="graphs"
                  aria-label="Interactive graphs"
                  className="scroll-mt-32 outline-none"
                >
                  <GraphGallery />
                </section>

                <section
                  id="ai"
                  aria-label="AI insights"
                  className="scroll-mt-32 outline-none"
                >
                  <AIInsights />
                </section>
              </div>
            </div>
          </main>

          <Footer />
        </div>
      </TooltipProvider>
    </TwinProvider>
  );
}
