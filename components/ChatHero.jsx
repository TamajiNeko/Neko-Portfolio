"use client";

import { Fragment } from "react";
import {
  DiscordIcon,
  GitHubIcon,
  InstagramIcon,
  MailIcon,
} from "./Icons";
import { ChatInputBox } from "./ChatInputBox";
import { PROMPT_SUGGESTIONS, SOCIAL_LINKS } from "@/lib/data";

const SOCIAL_ICONS = {
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
  Discord: DiscordIcon,
  Email: MailIcon,
};

export function ChatHero({ input, setInput, onSend }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 sm:px-6 py-12 text-center">
      <div className="flex w-full max-w-2xl flex-col items-center">
        {/* Author Pill */}
        <div
          className="animate-page-enter inline-flex items-center gap-2 rounded-full border border-glass-border bg-glass-bg p-1 pr-3 text-xs text-muted-foreground backdrop-blur-md"
          style={{ animationDelay: "0ms" }}
        >
          <img
            src="/profile.webp"
            alt="Neko"
            className="h-5 w-5 rounded-full object-cover"
          />
          <span>Neko · Full-Stack Developer</span>
        </div>

        {/* Headline with staggered word blur-reveal */}
        <h1 className="mt-3.5 text-2xl sm:text-[1.75rem] lg:text-[2rem] font-bold tracking-tight text-foreground drop-shadow-xs">
          {"What do you want to know about Neko?".split(" ").map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span
                className="animate-word-reveal"
                style={{ animationDelay: `${60 + index * 45}ms` }}
              >
                {word}
              </span>
            </Fragment>
          ))}
        </h1>

        {/* Input Group: Social Pills (left-aligned) + Chat Input Box */}
        <div className="mt-6 w-full space-y-2">
          <div className="flex flex-wrap items-center justify-start gap-1.5">
            {SOCIAL_LINKS.map((item) => {
              const Icon = SOCIAL_ICONS[item.name] || GitHubIcon;
              return (
                <a
                  key={item.name}
                  href={item.url}
                  target={item.url.startsWith("mailto:") ? undefined : "_blank"}
                  rel={item.url.startsWith("mailto:") ? undefined : "noreferrer"}
                  className="select-none inline-flex h-7 items-center gap-1.5 rounded-lg border border-glass-border bg-glass-strong-bg px-2.5 text-xs font-medium text-foreground backdrop-blur-md transition-colors hover:bg-card"
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.name}</span>
                </a>
              );
            })}
          </div>

          <div className="relative z-20 w-full flex justify-center">
            <ChatInputBox
              input={input}
              setInput={setInput}
              onSubmit={onSend}
              centered
            />
          </div>
        </div>

        {/* Prompt Suggestion Chips */}
        <div
          className="animate-page-enter relative z-10 mt-3.5 flex flex-wrap items-center justify-center gap-1.5"
          style={{ animationDelay: "300ms" }}
        >
          {PROMPT_SUGGESTIONS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSend(prompt)}
              className="select-none rounded-full border border-glass-border bg-glass-strong-bg px-3 py-1.5 text-xs text-foreground/90 backdrop-blur-md transition-all duration-150 hover:bg-card hover:text-foreground active:scale-[0.98] cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Shortcut Hint */}
        <p className="mt-4 select-none text-[11px] text-muted-foreground">
          <span className="hidden md:inline [@media(pointer:coarse)]:hidden">
            <kbd className="rounded border border-border bg-card/80 px-1.5 py-px font-mono text-[10px] text-foreground">
              Ctrl K
            </kbd>{" "}
            to search ·{" "}
          </span>
          Answers come from Neko&apos;s portfolio
        </p>
      </div>
    </div>
  );
}
