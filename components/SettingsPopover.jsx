"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRightIcon, SettingsIcon } from "./Icons";
import { ThemeThreeStateControl } from "./ThemeToggle";

export function SettingsPopover({ open, onToggle, onClose }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleMouseDown = (e) => {
      const el = containerRef.current;
      if (!el || el.getClientRects().length === 0) return;
      if (!el.contains(e.target)) {
        onClose?.();
      }
    };

    const handleKeyDown = (e) => {
      const el = containerRef.current;
      if (!el || el.getClientRects().length === 0) return;
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <div ref={containerRef} className="relative pt-3">
      {open && (
        <div className="animate-pop-in absolute bottom-14 left-0 right-0 z-30 rounded-xl border border-border bg-card p-3 shadow-xl space-y-3">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-muted-foreground">
              Appearance
            </p>
            <ThemeThreeStateControl />
          </div>
          <div className="pt-2 space-y-1">
            <Link
              href="/contact"
              className="group flex items-center justify-between rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <span>Contact & Links</span>
              <ArrowUpRightIcon className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between rounded-lg px-1.5 py-1.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/profile.webp"
            alt="Nichakan Supaphol"
            className="h-7 w-7 shrink-0 rounded-full object-cover border border-border"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-foreground">
              Nichakan Supaphol
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              Full-Stack Developer
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label="Open settings"
          aria-expanded={open}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <SettingsIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
