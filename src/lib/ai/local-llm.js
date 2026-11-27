"use client";

import { PORTFOLIO_SYSTEM_PROMPT } from "./portfolio-prompt";

export const LOCAL_MODEL_ID = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";

let engineInstance = null;
let initPromise = null;

export function isLocalEngineReady() {
  return engineInstance !== null;
}

/**
 * Lazily downloads/loads Qwen2.5-0.5B-Instruct in the browser via WebGPU.
 * Deduplicates concurrent initialization calls.
 */
export async function initLocalEngine(onProgress) {
  if (engineInstance) {
    onProgress?.({ progress: 1, text: "Ready" });
    return engineInstance;
  }

  if (!initPromise) {
    initPromise = (async () => {
      const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
      const engine = await CreateMLCEngine(LOCAL_MODEL_ID, {
        initProgressCallback: (report) => {
          onProgress?.(report);
        },
      });
      engineInstance = engine;
      return engine;
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  return initPromise;
}

/**
 * Streams a chat completion from the in-browser Qwen2.5-0.5B model.
 */
export async function streamLocalChat(messages, onChunk, onProgress) {
  const engine = await initLocalEngine(onProgress);

  // Keep context window short (last 4 turns) so 0.5B doesn't drift over long chats
  const recentMessages = messages.slice(-4).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content || ""),
  }));

  const formattedMessages = [
    { role: "system", content: PORTFOLIO_SYSTEM_PROMPT },
    ...recentMessages,
  ];

  const completion = await engine.chat.completions.create({
    messages: formattedMessages,
    temperature: 0.1,
    top_p: 0.85,
    repetition_penalty: 1.1,
    max_tokens: 180,
    stream: true,
  });

  for await (const chunk of completion) {
    const delta = chunk.choices?.[0]?.delta?.content;
    if (delta) {
      onChunk(delta);
    }
  }
}
