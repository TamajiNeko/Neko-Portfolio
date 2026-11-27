"use client";

import { useState } from "react";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DiscordIcon,
  GitHubIcon,
  InstagramIcon,
  MailIcon,
} from "../../../components/Icons";
import { Tooltip } from "../../../components/Tooltip";
import { SOCIAL_LINKS } from "@/lib/data";

const SOCIAL_ICONS = {
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
  Discord: DiscordIcon,
  Email: MailIcon,
};

export default function ContactPage() {
  const [copied, setCopied] = useState(null);

  const handleCopy = (key, value) => {
    navigator.clipboard?.writeText(value);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 space-y-8">
      {/* Header */}
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Get in touch
        </h1>
        <p className="text-sm text-muted-foreground">
          Have a question or want to work together? Reach out anytime.
        </p>
      </header>

      {/* Featured Primary Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-border-strong bg-card p-5 shadow-xs">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
            <MailIcon className="h-4 w-4" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Email me
              </h2>
              <span className="select-none rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-medium text-success">
                fastest
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="whitespace-nowrap">nichakan.spn@gmail.com</span>
              <span className="select-none">{" · "}</span>
              <span className="select-none whitespace-nowrap">the quickest way to reach me</span>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-auto">
          <Tooltip content={copied === "email" ? "Copied!" : "Copy email"} side="top">
            <button
              type="button"
              onClick={() => handleCopy("email", "nichakan.spn@gmail.com")}
              aria-label="Copy email address"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              {copied === "email" ? (
                <CheckIcon className="h-3.5 w-3.5 text-success" />
              ) : (
                <CopyIcon className="h-3.5 w-3.5" />
              )}
            </button>
          </Tooltip>
          <a
            href="mailto:nichakan.spn@gmail.com"
            className="group select-none inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
          >
            <span>Send Email</span>
            <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Elsewhere 3-Column Grid */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Elsewhere</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SOCIAL_LINKS.filter((item) => item.name !== "Email").map((item) => {
            const Icon = SOCIAL_ICONS[item.name] || GitHubIcon;
            return (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-border-strong bg-card p-4 shadow-xs transition-colors hover:border-foreground/30 hover:bg-muted/60"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-foreground">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="flex items-center gap-1">
                    <Tooltip
                      content={copied === item.name ? "Copied!" : "Copy handle"}
                      side="top"
                    >
                      <button
                        type="button"
                        onClick={() => handleCopy(item.name, item.handle)}
                        aria-label={`Copy ${item.name} handle`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        {copied === item.name ? (
                          <CheckIcon className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <CopyIcon className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </Tooltip>
                    <Tooltip content={`Open ${item.name}`} side="top">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${item.name}`}
                        className="group inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </Tooltip>
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.handle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
