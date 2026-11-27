"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChatHero } from "../../components/ChatHero";
import { ChatInputBox } from "../../components/ChatInputBox";
import { ChatMessageList } from "../../components/ChatMessageList";
import { useChat } from "../../components/ChatContext";

function isRefusalResponse(answer = "") {
  const lower = answer.toLowerCase();
  return (
    lower.includes("can only answer questions based on neko") ||
    lower.includes("ตอบได้เฉพาะ") ||
    lower.includes("ข้อมูลในพอร์ต") ||
    lower.includes("ข้อมูลใน port")
  );
}

function shouldShowProjectCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  return (
    a.includes("cfv maker") ||
    a.includes("cfv-maker") ||
    a.includes("robot cli") ||
    a.includes("robot-cli") ||
    p.includes("building") ||
    p.includes("project") ||
    p.includes("built") ||
    p.includes("cfv") ||
    p.includes("robot") ||
    p.includes("ros") ||
    p.includes("wsl") ||
    p.includes("หุ่นยนต์") ||
    p.includes("โปรเจกต์") ||
    p.includes("ผลงาน") ||
    p.includes("สร้างอะไร") ||
    p.includes("ทำอะไรอยู่")
  );
}

function getCardProjectSlugs(prompt, answer = "") {
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  const mentionsRobot =
    a.includes("robot cli") ||
    a.includes("robot-cli") ||
    p.includes("robot cli") ||
    p.includes("robot-cli") ||
    p.includes("robot") ||
    p.includes("ros") ||
    p.includes("wsl") ||
    p.includes("หุ่นยนต์");
  const mentionsCfv =
    a.includes("cfv maker") ||
    a.includes("cfv-maker") ||
    p.includes("cfv");

  if (mentionsRobot && mentionsCfv) return ["cfv-maker", "robot-cli"];
  if (mentionsRobot) return ["robot-cli"];
  return ["cfv-maker"];
}

function shouldShowSocialCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  return (
    a.includes("nichakan.spn@gmail.com") ||
    a.includes("neko_0739") ||
    a.includes("tamji_neko") ||
    a.includes("contact neko") ||
    a.includes("reach neko") ||
    a.includes("ติดต่อ") ||
    p.includes("touch") ||
    p.includes("contact") ||
    p.includes("reach") ||
    p.includes("social") ||
    p.includes("email") ||
    p.includes("mail") ||
    p.includes("github") ||
    p.includes("discord") ||
    p.includes("instagram") ||
    p.includes("message") ||
    p.includes("link") ||
    p.includes("ติดต่อ") ||
    p.includes("ช่องทาง") ||
    p.includes("ทัก") ||
    p.includes("ลิงก์") ||
    p.includes("อีเมล") ||
    p.includes("เมล") ||
    p.includes("ไอจี") ||
    p.includes("ดิสคอร์ด")
  );
}

function shouldShowExperienceCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  return (
    p.includes("experience") ||
    p.includes("walk me through") ||
    p.includes("background") ||
    p.includes("university") ||
    p.includes("ประสบการณ์") ||
    p.includes("ประวัติ")
  );
}

function shouldShowStackCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  const isIntro = p.includes("who is") || p.includes("ใครคือ") || p.includes("แนะนำตัว");
  return (
    p.includes("stack") ||
    p.includes("skill") ||
    p.includes("strength") ||
    p.includes("tech") ||
    p.includes("สกิล") ||
    p.includes("ถนัด") ||
    p.includes("เครื่องมือ") ||
    p.includes("ทำอะไรได้") ||
    (!isIntro &&
      (a.includes("vercel") ||
        a.includes("cloudflare") ||
        a.includes("prompt engineering")))
  );
}

function shouldShowAnimeCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  const askedMangaOnly =
    (p.includes("manga") || p.includes("มังงะ")) &&
    !p.includes("anime") &&
    !p.includes("อนิเมะ");
  if (askedMangaOnly) return false;
  return (
    p.includes("anime") ||
    p.includes("อนิเมะ") ||
    p.includes("ดูเมะ") ||
    p.includes("ดูอะไร") ||
    a.includes("anime") ||
    a.includes("อนิเมะ") ||
    a.includes("re:zero") ||
    a.includes("apothecary diaries") ||
    a.includes("made in abyss") ||
    a.includes("evangelion")
  );
}

function shouldShowGamingCard(prompt, answer = "") {
  if (answer && isRefusalResponse(answer)) return false;
  const p = prompt.toLowerCase();
  const a = answer.toLowerCase();
  const askedGame =
    p.includes("game") ||
    p.includes("gaming") ||
    p.includes("เกม") ||
    p.includes("honkai") ||
    p.includes("star rail") ||
    p.includes("hsr") ||
    p.includes("minecraft") ||
    p.includes("arena breakout") ||
    p.includes("delta force") ||
    p.includes("petit planet");
  if (askedGame) return true;
  if (p.includes("experience") || p.includes("ประสบการณ์")) return false;
  return (
    a.includes("honkai: star rail") ||
    a.includes("minecraft") ||
    a.includes("arena breakout") ||
    a.includes("delta force") ||
    a.includes("petit planet")
  );
}

async function streamCloudChat(messages, modelId, onChunk) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modelId,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!res.ok) {
    let errMsg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) errMsg = data.error;
    } catch {
      // ignore parse failure
    }
    throw new Error(errMsg);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error("Streaming response not supported.");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return;

      try {
        const parsed = JSON.parse(payload);
        if (parsed.error) throw new Error(parsed.error);
        if (parsed.text) onChunk(parsed.text);
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }
}

function ChatInterface() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    activeChat,
    activeChatId,
    createChat,
    updateChatMessages,
    selectedModel,
  } = useChat();
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const bottomRef = useRef(null);
  const lastHandledQueryRef = useRef("");

  const messages = activeChat ? activeChat.messages : [];

  const sendPrompt = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg = {
      id: assistantId,
      role: "assistant",
      content: "",
      thinking: true,
      thoughtTime: "0.4s",
      showCard: shouldShowProjectCard(trimmed),
      cardSlugs: getCardProjectSlugs(trimmed),
      showSocialCard: shouldShowSocialCard(trimmed),
      showExperienceCard: shouldShowExperienceCard(trimmed),
      showStackCard: shouldShowStackCard(trimmed),
      showAnimeCard: shouldShowAnimeCard(trimmed),
      showGamingCard: shouldShowGamingCard(trimmed),
    };

    const historyForApi = [...messages, userMsg];

    let targetChatId = activeChatId;
    if (!targetChatId) {
      targetChatId = createChat(trimmed, [userMsg, assistantMsg]);
    } else {
      updateChatMessages(targetChatId, (prev) => [
        ...prev,
        userMsg,
        assistantMsg,
      ]);
    }
    setInput("");
    setIsStreaming(true);

    const startedAt = performance.now();
    let accumulated = "";

    const appendChunk = (chunk) => {
      accumulated += chunk;
      const elapsed = `${((performance.now() - startedAt) / 1000).toFixed(1)}s`;
      updateChatMessages(targetChatId, (prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                thinking: false,
                thoughtTime: elapsed,
                content: accumulated,
                showCard: shouldShowProjectCard(trimmed, accumulated),
                cardSlugs: getCardProjectSlugs(trimmed, accumulated),
                showSocialCard: shouldShowSocialCard(trimmed, accumulated),
                showExperienceCard: shouldShowExperienceCard(trimmed, accumulated),
                showStackCard: shouldShowStackCard(trimmed, accumulated),
                showAnimeCard: shouldShowAnimeCard(trimmed, accumulated),
                showGamingCard: shouldShowGamingCard(trimmed, accumulated),
              }
            : m
        )
      );
    };

    try {
      const cloudModelId =
        selectedModel === "hydrogen"
          ? "gemini-4-hydrogen"
          : "gemini-3.5-flash-lite";

      await streamCloudChat(historyForApi, cloudModelId, appendChunk);

      if (!accumulated) {
        appendChunk("Sorry, I couldn't generate a response right now.");
      }
    } catch (err) {
      updateChatMessages(targetChatId, (prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                thinking: false,
                content: err?.message || "Something went wrong. Please try again.",
              }
            : m
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && lastHandledQueryRef.current !== q) {
      lastHandledQueryRef.current = q;
      router.replace("/", { scroll: false });
      sendPrompt(q);
    } else if (!q) {
      lastHandledQueryRef.current = "";
    }
  }, [searchParams, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <ChatHero input={input} setInput={setInput} onSend={sendPrompt} />
    );
  }

  return (
    <div className="flex min-h-full flex-col justify-between">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-6 pb-8">
        <ChatMessageList messages={messages} onFollowUp={sendPrompt} />
        <div ref={bottomRef} />
      </div>

      <div className="sticky bottom-0 z-20 px-4 sm:px-6 pb-4 pt-2">
        <ChatInputBox
          input={input}
          setInput={setInput}
          onSubmit={sendPrompt}
          disabled={isStreaming}
        />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="h-full" />}>
      <ChatInterface />
    </Suspense>
  );
}
