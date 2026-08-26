import katex from "katex";
import { cn } from "@/lib/utils";

/**
 * KaTeX renderers. `renderToString` is deterministic and produces identical
 * markup on server and client, so these are safe in RSC and cause no hydration
 * mismatch. `throwOnError: false` means a malformed expression degrades to the
 * raw source instead of crashing the tree.
 */
function render(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    output: "htmlAndMathml",
    strict: "ignore",
  });
}

export function MathInline({ tex, className }: { tex: string; className?: string }) {
  return (
    <span
      className={cn("katex-inline", className)}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: render(tex, false) }}
    />
  );
}

export function MathBlock({ tex, className }: { tex: string; className?: string }) {
  return (
    <div
      className={cn("overflow-x-auto overflow-y-hidden py-1 text-center", className)}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: render(tex, true) }}
    />
  );
}
