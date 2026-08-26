import { NextResponse } from "next/server";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";

/**
 * Server-only Claude proxy for OPTIONAL validation/explanation.
 *
 * Security & correctness notes:
 *   • ANTHROPIC_API_KEY is read only here, server-side, and never returned to
 *     the client or logged.
 *   • The app is fully functional without a key — this route degrades to a
 *     friendly { available: false } response.
 *   • The model is explicitly told the numeric results are authoritative and
 *     must not be recomputed. No electrical math is delegated to the LLM.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  mode: z.enum(["explain", "validate", "ask"]),
  question: z.string().max(600).optional(),
  context: z.string().min(1).max(6000),
});

const SYSTEM_PROMPT = `You are a power-systems engineer assisting with the "Transmission Line Digital Twin", a short-transmission-line (ABCD) analysis tool.

GROUND TRUTH:
- The numeric results supplied in the user's context are produced by a verified, deterministic TypeScript engine. Treat every provided number as authoritative and exact.
- NEVER recompute, alter, second-guess, or invent numbers. If a value is not in the context, say it is not available rather than estimating.

STYLE:
- Be concise, precise, and technical. Prefer a few short paragraphs or tight bullet points.
- Plain prose with light markdown is fine; do not output code or restate the entire dataset.

MODE BEHAVIOUR:
- "explain": describe what this operating point means physically (loading, drop, losses, PF effects) in plain engineering language.
- "validate": sanity-check the reported values against physical expectations — efficiency ≤ 100%, sign/appropriateness of voltage regulation, power balance (P_S ≈ P_R + loss), and whether the numbers are internally consistent. Clearly state whether they look correct and why. Do not change them.
- "ask": answer the user's specific question using only the provided context and standard power-systems theory.`;

function buildUserPrompt(mode: string, context: string, question?: string): string {
  const header =
    mode === "validate"
      ? "Please independently sanity-check the following computed results for physical consistency:"
      : mode === "explain"
        ? "Please explain the following computed operating point in plain engineering terms:"
        : "Using only the data below, answer the question that follows.";
  const q = mode === "ask" && question ? `\n\nQuestion: ${question}` : "";
  return `${header}\n\n${context}${q}`;
}

function safeErrorMessage(err: unknown): string {
  const raw =
    (typeof err === "object" &&
      err !== null &&
      // Anthropic SDK errors expose a message; avoid leaking anything else.
      ("message" in err ? String((err as { message?: unknown }).message) : "")) ||
    "The AI request failed.";
  return raw.slice(0, 300);
}

/** Lightweight availability probe used by the client on mount. */
export async function GET() {
  return NextResponse.json({ available: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        available: false,
        message:
          "AI assistant is not configured. Set ANTHROPIC_API_KEY on the server to enable it — all calculations and graphs work without it.",
      },
      { status: 200 },
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ available: true, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ available: true, error: "Invalid request payload." }, { status: 422 });
  }
  const { mode, question, context } = parsed.data;

  try {
    const client = new Anthropic({ apiKey });
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";
    const response = await client.messages.create({
      model,
      max_tokens: 1024,
      temperature: 0.2,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUserPrompt(mode, context, question) }],
    });

    const text = response.content
      .map((block) => (block.type === "text" ? block.text : ""))
      .join("")
      .trim();

    return NextResponse.json({
      available: true,
      text: text || "No response was generated.",
      model,
    });
  } catch (err) {
    return NextResponse.json({ available: true, error: safeErrorMessage(err) }, { status: 502 });
  }
}
