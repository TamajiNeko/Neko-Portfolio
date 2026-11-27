import { GoogleGenAI } from "@google/genai";
import { PORTFOLIO_SYSTEM_PROMPT } from "@/lib/ai/portfolio-prompt";

export const DEFAULT_CLOUD_MODEL = "gemini-4-hydrogen";
const ALLOWED_CLOUD_MODELS = new Set([
  "gemini-3.5-flash-lite",
  "gemini-4-hydrogen",
]);

// In-memory anti-spam sliding window limiter (per IP)
const rateStore = new Map();
const MINUTE_MS = 60_000;
const HOUR_MS = 3_600_000;
const COOLDOWN_MS = 800;
const MAX_PER_MINUTE = 12;
const MAX_PER_HOUR = 60;
const MAX_PROMPT_CHARS = 1000;

function getClientIp(req) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "local";
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateStore.get(ip) || { timestamps: [], lastAt: 0 };

  if (now - entry.lastAt < COOLDOWN_MS) {
    return { ok: false, retryAfter: 1, reason: "Too fast — please wait a moment." };
  }

  entry.timestamps = entry.timestamps.filter((t) => now - t < HOUR_MS);
  const lastMinuteCount = entry.timestamps.filter((t) => now - t < MINUTE_MS).length;

  if (lastMinuteCount >= MAX_PER_MINUTE) {
    return {
      ok: false,
      retryAfter: 60,
      reason: "Rate limit reached (max 12 messages/minute). Please try again shortly.",
    };
  }

  if (entry.timestamps.length >= MAX_PER_HOUR) {
    return {
      ok: false,
      retryAfter: 300,
      reason: "Hourly message limit reached. Please try again later.",
    };
  }

  entry.timestamps.push(now);
  entry.lastAt = now;
  rateStore.set(ip, entry);

  // Prevent unbounded memory growth on long-running servers
  if (rateStore.size > 500) {
    for (const [key, val] of rateStore.entries()) {
      if (now - val.lastAt > HOUR_MS) rateStore.delete(key);
    }
  }

  return { ok: true };
}

export async function GET() {
  const configured = Boolean(process.env.GEMINI_API_KEY);
  return Response.json(
    { ok: configured, models: Array.from(ALLOWED_CLOUD_MODELS) },
    { status: configured ? 200 : 503 }
  );
}

export async function POST(req) {
  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.ok) {
    return Response.json(
      { error: limit.reason },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfter) },
      }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  if (rawMessages.length === 0) {
    return Response.json({ error: "Messages array is required." }, { status: 400 });
  }

  const trimmedMessages = rawMessages.slice(-12).map((m) => ({
    role: m?.role === "assistant" ? "model" : "user",
    content: String(m?.content || "").slice(0, MAX_PROMPT_CHARS),
  }));

  const latest = trimmedMessages[trimmedMessages.length - 1];
  if (!latest?.content?.trim()) {
    return Response.json({ error: "Message content cannot be empty." }, { status: 400 });
  }

  const input = trimmedMessages.map((m) => ({
    type: m.role === "model" ? "model_output" : "user_input",
    content: [{ type: "text", text: m.content }],
  }));

  const requestedModel = typeof body?.model === "string" ? body.model : "";
  const modelId = ALLOWED_CLOUD_MODELS.has(requestedModel)
    ? requestedModel
    : DEFAULT_CLOUD_MODEL;

  const createInteractionStream = (targetModel) =>
    ai.interactions.create({
      model: targetModel,
      system_instruction: PORTFOLIO_SYSTEM_PROMPT,
      input,
      generation_config: {
        temperature: 0.15,
        thinking_level: "low",
        max_output_tokens: 1024,
      },
      store: false,
      stream: true,
    });

  const withTimeout = (promise, ms) =>
    Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timeout (503)")), ms)
      ),
    ]);

  const isTransientError = (err) => {
    const msg = String(err?.message || err || "");
    return (
      err?.status === 503 ||
      msg.includes("503") ||
      msg.includes("UNAVAILABLE") ||
      msg.toLowerCase().includes("overloaded") ||
      msg.toLowerCase().includes("high demand") ||
      msg.toLowerCase().includes("timeout")
    );
  };

  const ai = new GoogleGenAI({ apiKey });

  try {
    let stream;
    try {
      stream = await withTimeout(createInteractionStream(modelId), 12_000);
    } catch (err) {
      if (modelId !== "gemini-3.5-flash-lite" && isTransientError(err)) {
        stream = await createInteractionStream("gemini-3.5-flash-lite");
      } else {
        throw err;
      }
    }

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        let emittedText = false;
        const pump = async (activeStream) => {
          for await (const event of activeStream) {
            if (event.event_type === "step.delta" && event.delta?.type === "text") {
              const text = event.delta.text ?? "";
              if (text) {
                emittedText = true;
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
                );
              }
            }
          }
        };

        try {
          try {
            await pump(stream);
          } catch (err) {
            if (
              !emittedText &&
              modelId !== "gemini-3.5-flash-lite" &&
              isTransientError(err)
            ) {
              const fallbackStream = await createInteractionStream(
                "gemini-3.5-flash-lite"
              );
              await pump(fallbackStream);
            } else {
              throw err;
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                error: err?.message || "Stream interrupted.",
              })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return Response.json(
      { error: err?.message || "Failed to contact Gemini API." },
      { status: 500 }
    );
  }
}
