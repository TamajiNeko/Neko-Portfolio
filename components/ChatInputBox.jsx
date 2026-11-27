"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpIcon,
  CheckIcon,
  ChevronDownIcon,
  SparklesIcon,
  SpinnerIcon,
} from "./Icons";
import { useChat } from "./ChatContext";

function ModelSelector({ dropUp = false }) {
  const { selectedModel, selectModel, apiStatus } = useChat();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const isChecking = apiStatus === "checking";
  const isNotReady = apiStatus !== "ready";

  const label =
    selectedModel === "hydrogen"
      ? "Gemini 4 Hydrogen"
      : "Gemini 3.5 Flash-Lite";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Select AI model"
        className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus:outline-none cursor-pointer"
      >
        <SparklesIcon className="h-3.5 w-3.5 shrink-0" />
        <span className={isNotReady ? "text-muted-foreground/70" : "text-foreground/85"}>
          {label}
        </span>
        {isChecking && <SpinnerIcon />}
        <ChevronDownIcon
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
            open ? "rotate-180" : "rotate-0"
          }`}
        />
      </button>

      {open && (
        <div
          className={`animate-pop-in absolute left-0 z-50 w-max min-w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-1.5 shadow-xl text-left ${
            dropUp ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          <button
            type="button"
            onClick={() => {
              selectModel("hydrogen");
              setOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus:outline-none cursor-pointer"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">
              {selectedModel === "hydrogen" && (
                <CheckIcon className="h-3.5 w-3.5 text-foreground" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground">
                Gemini 4 Hydrogen
              </p>
              <p className="text-[11px] text-muted-foreground">
                Fast · Portfolio grounded
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              selectModel("flash-lite");
              setOpen(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted focus:outline-none cursor-pointer"
          >
            <span className="flex h-4 w-4 shrink-0 items-center justify-center">
              {selectedModel === "flash-lite" && (
                <CheckIcon className="h-3.5 w-3.5 text-foreground" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground">
                Gemini 3.5 Flash-Lite
              </p>
              <p className="text-[11px] text-muted-foreground">
                Lightweight · Helps save my API quota
              </p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

export function ChatInputBox({
  input,
  setInput,
  onSubmit,
  centered = false,
  disabled = false,
}) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled) onSubmit(input);
    }
  };

  return (
    <div className={`w-full ${centered ? "max-w-2xl" : "mx-auto max-w-3xl"}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!disabled) onSubmit(input);
        }}
        className={`w-full rounded-2xl border border-glass-border bg-glass-strong-bg shadow-lg backdrop-blur-md ${
          centered ? "p-3.5" : "p-3"
        }`}
      >
        <div className="space-y-2.5">
          <textarea
            rows={centered ? 2 : 1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              centered
                ? "Ask about projects, stack, or experience..."
                : "Ask a follow-up"
            }
            className="max-h-32 w-full resize-none bg-transparent px-1 py-0.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <ModelSelector dropUp={!centered} />
            <button
              type="submit"
              disabled={disabled || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              <ArrowUpIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </form>
      {!centered && (
        <p className="mt-2 text-center text-[11px] text-muted-foreground/80">
          Answers come from Neko&apos;s portfolio data, so it won&apos;t make things up.
        </p>
      )}
    </div>
  );
}
