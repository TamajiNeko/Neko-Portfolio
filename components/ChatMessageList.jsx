"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  DiscordIcon,
  FolderIcon,
  GitHubIcon,
  InstagramIcon,
  MailIcon,
  SpinnerIcon,
  TerminalIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "./Icons";
import {
  ANIME_WATCHLIST,
  EXPERIENCE_ITEMS,
  GAMING_LIBRARY,
  PROJECTS,
  SOCIAL_LINKS,
  STACK_GROUPS,
} from "@/lib/data";
import { useChat } from "./ChatContext";
import { AnimePoster } from "./SkeletonImage";

const SOCIAL_ICONS = {
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
  Discord: DiscordIcon,
  Email: MailIcon,
};

const LINK_TOKEN_RE =
  /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)|https?:\/\/[^\s<>()]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

const INLINE_FORMAT_RE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;

function renderInlineFormatting(segment, keyPrefix) {
  if (!segment) return null;
  const parts = [];
  let last = 0;

  for (const m of segment.matchAll(INLINE_FORMAT_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) {
      parts.push(segment.slice(last, idx));
    }
    const token = m[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={`${keyPrefix}-${idx}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    last = idx + token.length;
  }

  if (last < segment.length) {
    parts.push(segment.slice(last));
  }
  return parts;
}

function renderMessageContent(text) {
  if (!text) return null;

  const nodes = [];
  let lastIndex = 0;

  for (const match of text.matchAll(LINK_TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      nodes.push(...renderInlineFormatting(text.slice(lastIndex, start), `t-${lastIndex}`));
    }

    const full = match[0];
    const mdLabel = match[2];
    const mdHref = match[3];

    if (mdLabel && mdHref) {
      const isMail = mdHref.startsWith("mailto:");
      nodes.push(
        <a
          key={start}
          href={mdHref}
          target={isMail ? undefined : "_blank"}
          rel={isMail ? undefined : "noreferrer"}
          className="font-medium text-link underline decoration-link/40 underline-offset-2 transition-colors hover:decoration-link break-words"
        >
          {mdLabel}
        </a>
      );
    } else if (full.startsWith("http://") || full.startsWith("https://")) {
      const cleanUrl = full.replace(/[.,!?;:)'"\]]+$/, "");
      const trailing = full.slice(cleanUrl.length);
      nodes.push(
        <a
          key={start}
          href={cleanUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-link underline decoration-link/40 underline-offset-2 transition-colors hover:decoration-link break-all"
        >
          {cleanUrl}
        </a>
      );
      if (trailing) nodes.push(trailing);
    } else {
      nodes.push(
        <a
          key={start}
          href={`mailto:${full}`}
          className="font-medium text-link underline decoration-link/40 underline-offset-2 transition-colors hover:decoration-link break-all"
        >
          {full}
        </a>
      );
    }

    lastIndex = start + full.length;
  }

  if (lastIndex < text.length) {
    nodes.push(...renderInlineFormatting(text.slice(lastIndex), `t-${lastIndex}`));
  }

  return nodes;
}

function getFollowUpSuggestions(msg, prevUserContent = "") {
  const asked = prevUserContent.toLowerCase();

  let pool;
  if (asked.includes("who is") || asked.includes("ใครคือ") || asked.includes("แนะนำตัว")) {
    pool = [
      "Show all Neko's projects",
      "Walk me through his experience",
      "What's his stack?",
    ];
  } else if (
    asked.includes("robot cli") ||
    asked.includes("robot-cli") ||
    asked.includes("ros") ||
    asked.includes("wsl") ||
    asked.includes("หุ่นยนต์") ||
    asked.includes("cfv") ||
    asked.includes("project") ||
    asked.includes("shipped") ||
    asked.includes("built") ||
    asked.includes("โปรเจกต์") ||
    asked.includes("ผลงาน")
  ) {
    pool = [
      "What's his stack?",
      "Walk me through his experience",
      "How can I contact Neko?",
    ];
  } else if (asked.includes("experience") || asked.includes("ประสบการณ์")) {
    pool = [
      "Show all Neko's projects",
      "What's his stack?",
      "How can I contact Neko?",
    ];
  } else if (
    asked.includes("stack") ||
    asked.includes("skill") ||
    asked.includes("strength") ||
    asked.includes("สกิล") ||
    asked.includes("ถนัด")
  ) {
    pool = [
      "Show all Neko's projects",
      "Walk me through his experience",
      "How can I contact Neko?",
    ];
  } else if (
    asked.includes("contact") ||
    asked.includes("reach") ||
    asked.includes("email") ||
    asked.includes("discord") ||
    asked.includes("ติดต่อ")
  ) {
    pool = [
      "Show all Neko's projects",
      "Walk me through his experience",
      "What's his stack?",
    ];
  } else if (
    asked.includes("game") ||
    asked.includes("gaming") ||
    asked.includes("anime") ||
    asked.includes("เกม") ||
    asked.includes("อนิเมะ") ||
    msg.content.toLowerCase().includes("anime") ||
    msg.content.includes("อนิเมะ")
  ) {
    pool = [
      "Show all Neko's projects",
      "Who is Neko?",
      "How can I contact Neko?",
    ];
  } else {
    pool = [
      "Show all Neko's projects",
      "Walk me through his experience",
      "What's his stack?",
    ];
  }

  return pool
    .filter((q) => !asked.includes(q.toLowerCase().replace(/\?$/, "")))
    .slice(0, 3);
}

export function ChatMessageList({ messages, onFollowUp }) {
  const [copiedId, setCopiedId] = useState(null);
  const { feedback, toggleFeedback } = useChat();

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6 pb-8">
      {messages.map((msg, idx) =>
        msg.role === "user" ? (
          <div key={msg.id} className="animate-page-enter flex justify-end">
            <div className="max-w-[85%] rounded-2xl border border-border bg-card px-4 py-2.5 text-sm text-foreground">
              {msg.content}
            </div>
          </div>
        ) : (
          <div key={msg.id} className="animate-page-enter space-y-2.5">
            {msg.thinking ? (
              <div className="inline-flex items-center gap-1.5 text-xs text-foreground/75">
                <SpinnerIcon />
                <span>Thinking...</span>
              </div>
            ) : (
              msg.thoughtTime && (
                <p className="text-xs text-foreground/75">
                  Thought for {msg.thoughtTime}
                </p>
              )
            )}

            {!msg.thinking && (
              <div className="animate-page-enter space-y-3">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {renderMessageContent(msg.content)}
                </p>

                {msg.showCard && (() => {
                  const slugs = msg.cardSlugs?.length
                    ? msg.cardSlugs
                    : [msg.cardSlug || PROJECTS[0].slug];
                  const cardProjects = slugs
                    .map((s) => PROJECTS.find((p) => p.slug === s))
                    .filter(Boolean);
                  const list = cardProjects.length ? cardProjects : [PROJECTS[0]];
                  return (
                    <div className="space-y-2">
                      {list.map((cardProject) => (
                        <Link
                          key={cardProject.slug}
                          href={`/projects/${cardProject.slug}`}
                          className="group flex items-center justify-between rounded-xl border border-border-strong bg-card shadow-xs p-3.5 transition-colors hover:border-border-strong hover:bg-muted"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {cardProject.icon ? (
                              <img
                                src={cardProject.icon}
                                alt={cardProject.name}
                                className="h-9 w-9 shrink-0 object-contain"
                              />
                            ) : (
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center">
                                {cardProject.iconName === "terminal" ? (
                                  <TerminalIcon className="h-7 w-7 text-muted-foreground" />
                                ) : (
                                  <FolderIcon className="h-7 w-7 text-muted-foreground" />
                                )}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">
                                {cardProject.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {cardProject.tagline}
                              </p>
                            </div>
                          </div>
                          <ChevronRightIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                        </Link>
                      ))}
                    </div>
                  );
                })()}

                {msg.showSocialCard && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SOCIAL_LINKS.map((item) => {
                        const Icon = SOCIAL_ICONS[item.name] || GitHubIcon;
                        const isFastest = item.name === "Email";
                        return (
                          <a
                            key={item.name}
                            href={item.url}
                            target={item.url.startsWith("mailto:") ? undefined : "_blank"}
                            rel={item.url.startsWith("mailto:") ? undefined : "noreferrer"}
                            className="group flex items-center justify-between gap-3 rounded-xl border border-border-strong bg-card shadow-xs px-3.5 py-2.5 transition-colors hover:border-border-strong hover:bg-muted"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-muted/80 text-foreground">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs font-semibold text-foreground truncate">
                                    {item.name}
                                  </p>
                                  {isFastest && (
                                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-medium text-success">
                                      fastest
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-muted-foreground truncate">
                                  {item.handle}
                                </p>
                              </div>
                            </div>
                            <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                          </a>
                        );
                      })}
                    </div>

                    <div>
                      <Link
                        href="/contact"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card shadow-xs px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-muted"
                      >
                        <span>Open contact page</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {msg.showExperienceCard && (
                  <div className="space-y-2.5 pt-1">
                    <div className="rounded-xl border border-border-strong bg-card shadow-xs p-4">
                      <div className="relative space-y-4 pl-5 before:absolute before:left-[4px] before:top-1.5 before:bottom-1.5 before:w-px before:bg-border">
                        {EXPERIENCE_ITEMS.map((item) => {
                          const isOngoing = item.period?.toLowerCase().includes("present");
                          return (
                          <div key={`${item.role}-${item.company}`} className="relative space-y-1">
                            <span
                              aria-hidden="true"
                              className={`absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card ${
                                isOngoing ? "bg-success" : "bg-muted-foreground/50"
                              }`}
                            />
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                              <p className="text-sm font-medium text-foreground">
                                {item.role}
                              </p>
                              <span className="font-mono text-[11px] text-muted-foreground">
                                {item.period}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {item.company} · {item.location}
                            </p>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Link
                        href="/experience"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card shadow-xs px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-muted"
                      >
                        <span>Open experience page</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {msg.showStackCard && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {STACK_GROUPS.map((group) => (
                        <div
                          key={group.title}
                          className="rounded-xl border border-border-strong bg-card shadow-xs p-3.5 space-y-2"
                        >
                          <p className="text-xs font-semibold text-foreground">
                            {group.title}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {group.items.map((item) => (
                              <span
                                key={item}
                                className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <Link
                        href="/experience"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card shadow-xs px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-muted"
                      >
                        <span>Open stack & experience</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {msg.showGamingCard && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {GAMING_LIBRARY.map((game, gIdx) => {
                        const isUpcoming = game.status === "Upcoming";
                        return (
                          <Link
                            key={game.title}
                            href="/gaming"
                            className={`group relative flex flex-col overflow-hidden rounded-xl border border-border-strong bg-card shadow-xs transition-colors hover:border-foreground/30 hover:bg-muted ${
                              isUpcoming ? "border-dashed" : ""
                            }`}
                          >
                            {game.cover && (
                              <div className="relative h-20 w-full overflow-hidden bg-card">
                                <img
                                  src={game.cover}
                                  alt={game.title}
                                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                                  style={{
                                    maskImage:
                                      "linear-gradient(to bottom, black 50%, transparent 100%)",
                                    WebkitMaskImage:
                                      "linear-gradient(to bottom, black 50%, transparent 100%)",
                                  }}
                                />
                              </div>
                            )}
                            <div className="flex flex-1 items-center justify-between gap-1.5 p-2.5 pt-1">
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1">
                                  <span className="font-mono text-[10px] text-muted-foreground">
                                    #{String(gIdx + 1).padStart(2, "0")}
                                  </span>
                                  <p className="truncate text-xs font-semibold text-foreground">
                                    {game.title}
                                  </p>
                                </div>
                                <p className="truncate text-[10px] text-muted-foreground">
                                  {game.genre} · {game.hours}
                                </p>
                              </div>
                              <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    <div>
                      <Link
                        href="/gaming"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card shadow-xs px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-muted"
                      >
                        <span>Open gaming page</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {msg.showAnimeCard && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {ANIME_WATCHLIST.map((anime) => (
                        <Link
                          key={anime.title}
                          href="/anime"
                          className="group isolate relative flex aspect-3/4 flex-col justify-end overflow-hidden rounded-xl p-2 shadow-sm"
                        >
                          {anime.poster && (
                            <AnimePoster
                              src={anime.poster}
                              alt={anime.title}
                              blurClassName="blur-sm"
                              maskImage="linear-gradient(to top, black 0%, rgba(0, 0, 0, 0.9) 25%, rgba(0, 0, 0, 0.45) 48%, transparent 72%)"
                            />
                          )}
                          <div className="relative z-10 -mx-2 -mb-2 px-2 pb-2 pt-6">
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/80 via-background/40 to-transparent"
                            />
                            <p className="relative z-10 line-clamp-2 text-[10px] font-semibold leading-tight text-foreground">
                              {anime.title}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <div>
                      <Link
                        href="/anime"
                        className="group inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-card shadow-xs px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-muted"
                      >
                        <span>Open anime page</span>
                        <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                )}

                {/* Action Bar */}
                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    aria-label="Copy response"
                    className="inline-flex h-6 w-6 items-center justify-center text-foreground/70 transition-all hover:text-foreground active:scale-90 focus:outline-none cursor-pointer"
                  >
                    {copiedId === msg.id ? (
                      <CheckIcon className="h-3.5 w-3.5 text-foreground" />
                    ) : (
                      <CopyIcon className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeedback(msg.id, "up")}
                    aria-label="Helpful"
                    aria-pressed={feedback[msg.id] === "up"}
                    className={`inline-flex h-6 w-6 items-center justify-center transition-all hover:text-foreground active:scale-90 focus:outline-none cursor-pointer ${
                      feedback[msg.id] === "up"
                        ? "text-foreground"
                        : "text-foreground/70"
                    }`}
                  >
                    <ThumbsUpIcon
                      className="h-3.5 w-3.5"
                      fill={feedback[msg.id] === "up" ? "currentColor" : "none"}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFeedback(msg.id, "down")}
                    aria-label="Not helpful"
                    aria-pressed={feedback[msg.id] === "down"}
                    className={`inline-flex h-6 w-6 items-center justify-center transition-all hover:text-foreground active:scale-90 focus:outline-none cursor-pointer ${
                      feedback[msg.id] === "down"
                        ? "text-foreground"
                        : "text-foreground/70"
                    }`}
                  >
                    <ThumbsDownIcon
                      className="h-3.5 w-3.5"
                      fill={feedback[msg.id] === "down" ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                {/* Next Suggest Pills */}
                {idx === messages.length - 1 && onFollowUp && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {getFollowUpSuggestions(
                      msg,
                      messages[idx - 1]?.role === "user"
                        ? messages[idx - 1].content
                        : ""
                    ).map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => onFollowUp(suggestion)}
                        className="rounded-full border border-border bg-glass-thin-bg px-3.5 py-1.5 text-xs text-foreground/70 backdrop-blur-xs transition-colors hover:border-border-strong hover:bg-glass-bg hover:text-foreground cursor-pointer"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
