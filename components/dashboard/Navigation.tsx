"use client";

import * as React from "react";
import {
  Compass,
  FunctionSquare,
  Gauge,
  LayoutDashboard,
  LineChart as LineChartIcon,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "calculations", label: "Calculations", Icon: FunctionSquare },
  { id: "phasor", label: "Phasor", Icon: Compass },
  { id: "performance", label: "Performance", Icon: Gauge },
  { id: "graphs", label: "Graphs", Icon: LineChartIcon },
  { id: "ai", label: "AI Insights", Icon: Sparkles },
] as const;

export function Navigation() {
  const [active, setActive] = React.useState<string>(SECTIONS[0].id);

  React.useEffect(() => {
    const ids = SECTIONS.map((s) => s.id);
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        for (const id of ids) {
          if (visible.has(id)) {
            setActive(id);
            break;
          }
        }
      },
      { rootMargin: "-120px 0px -60% 0px", threshold: [0, 0.2, 0.5] },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const onNavigate = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setActive(id);
      // Move focus for keyboard/screen-reader users without an extra scroll jump.
      el.setAttribute("tabindex", "-1");
      (el as HTMLElement).focus({ preventScroll: true });
    }
  };

  return (
    <nav
      aria-label="Dashboard sections"
      className="border-b border-white/10 bg-background/60 backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-2 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {SECTIONS.map(({ id, label, Icon }) => {
          const isActive = active === id;
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                onClick={(e) => onNavigate(e, id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
