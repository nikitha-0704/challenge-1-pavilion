import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import {
  type AgentInsight,
  FALLBACK_INSIGHT,
  clampPulse,
} from "@/lib/insight";

const MAX_BODY = 12_000;
const MAX_FIELD = 4_000;

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function extractJsonObject(raw: string): unknown {
  const t = raw.trim();
  const fenced = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const inner = fenced?.[1];
  const payload = typeof inner === "string" ? inner.trim() : t;
  return JSON.parse(payload);
}

function parseInsight(raw: unknown): AgentInsight | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const pulseRaw = o.pulse;
  let pulse = FALLBACK_INSIGHT.pulse;
  if (typeof pulseRaw === "object" && pulseRaw !== null) {
    const p = pulseRaw as Record<string, unknown>;
    pulse = clampPulse({
      roar: typeof p.roar === "number" ? p.roar : undefined,
      nerves: typeof p.nerves === "number" ? p.nerves : undefined,
      spark: typeof p.spark === "number" ? p.spark : undefined,
    });
  }
  const poet = typeof o.poet === "string" ? o.poet.slice(0, 400) : "";
  const tactician =
    typeof o.tactician === "string" ? o.tactician.slice(0, 400) : "";
  const hype = typeof o.hype === "string" ? o.hype.slice(0, 120) : "";
  const bridgeQuestion =
    typeof o.bridgeQuestion === "string"
      ? o.bridgeQuestion.slice(0, 400)
      : "";
  if (!poet || !tactician || !hype || !bridgeQuestion) return null;
  return { poet, tactician, hype, bridgeQuestion, pulse };
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BODY) {
    return jsonError("Payload too large", 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  if (typeof body !== "object" || body === null) {
    return jsonError("Invalid body", 400);
  }

  const o = body as Record<string, unknown>;
  const eventSummary =
    typeof o.eventSummary === "string"
      ? o.eventSummary.slice(0, MAX_FIELD)
      : "";
  const matchTitle =
    typeof o.matchTitle === "string" ? o.matchTitle.slice(0, 200) : "Match";

  if (!eventSummary.trim()) {
    return jsonError("eventSummary required", 400);
  }

  const apiKey =
    process.env.GOOGLE_API_KEY ?? process.env.GEMINI_API_KEY ?? "";

  const jsonInstructions = `Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "poet": string,
  "tactician": string,
  "hype": string,
  "bridgeQuestion": string,
  "pulse": { "roar": number, "nerves": number, "spark": number }
}
Rules:
- poet: one vivid but inclusive line about the STADIUM atmosphere (no insults, no targeting players).
- tactician: one sentence on match situation / field / pressure (neutral).
- hype: a short ALL-CAPS chant or stomp-rhythm suggestion (max 8 words).
- bridgeQuestion: one discussion prompt for fans in a thread tied to this ball.
- pulse: integers 0-100 estimating crowd energy — roar (volume), nerves (tension), spark (hope/excitement).`;

  const prompt = `You are the "Pavilion Tri-Agent" for a cricket fan engagement app.
Match: ${matchTitle}
Ball / moment: ${eventSummary}

${jsonInstructions}`;

  if (!apiKey) {
    return NextResponse.json({
      insight: FALLBACK_INSIGHT,
      model: "offline-fallback",
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const modelName = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    let parsed: unknown;
    try {
      parsed = extractJsonObject(text);
    } catch {
      return NextResponse.json({
        insight: FALLBACK_INSIGHT,
        model: modelName,
        parseNote: "fallback-after-json-error",
      });
    }
    const insight = parseInsight(parsed);
    if (!insight) {
      return NextResponse.json({
        insight: FALLBACK_INSIGHT,
        model: modelName,
        parseNote: "fallback-after-shape-error",
      });
    }
    return NextResponse.json({ insight, model: modelName });
  } catch {
    return NextResponse.json({
      insight: FALLBACK_INSIGHT,
      model: "error-fallback",
    });
  }
}
