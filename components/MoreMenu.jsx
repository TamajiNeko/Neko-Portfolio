"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckIcon,
  LinkIcon,
  MoreHorizontalIcon,
  SearchIcon,
  SquarePenIcon,
} from "./Icons";
import { useChat } from "./ChatContext";

export function MoreMenu({ onOpenSearch, isChatPage = false }) {
  const router = useRouter();
  const { startNewChat } = useChat();
  const [open, setOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="More actions"
        aria-expanded={open}
        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
          open
            ? "bg-muted text-foreground" + (isChatPage ? " border border-border-strong" : "")
            : isChatPage
              ? "border border-border/60 bg-background text-foreground/80 hover:bg-muted hover:text-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        <MoreHorizontalIcon className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop-in absolute right-0 top-full z-40 mt-2 w-52 rounded-2xl border border-border bg-card p-1.5 shadow-xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              startNewChat();
              router.push("/");
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            <SquarePenIcon className="h-3.5 w-3.5 text-muted-foreground" />
            <span>New chat</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onOpenSearch();
            }}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <SearchIcon className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Search</span>
            </span>
            <kbd className="hidden md:inline-flex [@media(pointer:coarse)]:hidden rounded border border-border bg-muted px-1.5 py-px font-mono text-[10px] text-muted-foreground">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              setLinkCopied(true);
              setTimeout(() => {
                setLinkCopied(false);
                setOpen(false);
              }, 900);
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            {linkCopied ? (
              <CheckIcon className="h-3.5 w-3.5 text-success" />
            ) : (
              <LinkIcon className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span>{linkCopied ? "Copied link!" : "Copy page link"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
