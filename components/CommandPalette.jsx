"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AtSignIcon,
  CloseIcon,
  FolderIcon,
  Gamepad2Icon,
  GitCommitVerticalIcon,
  LayoutGridIcon,
  SearchIcon,
  SparklesIcon,
  SquarePenIcon,
  SunMoonIcon,
  TerminalIcon,
  TvIcon,
} from "./Icons";

const NAV_ICONS = {
  "/": SquarePenIcon,
  "/projects": LayoutGridIcon,
  "/experience": GitCommitVerticalIcon,
  "/gaming": Gamepad2Icon,
  "/anime": TvIcon,
  "/contact": AtSignIcon,
};
import { NAV_LINKS, PROJECTS, PROMPT_SUGGESTIONS } from "@/lib/data";
import { useColorScheme } from "./ThemeToggle";

export function CommandPalette({ open, onClose }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const itemRefs = useRef([]);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const router = useRouter();
  const { toggle } = useColorScheme();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      setQuery("");
      setActiveIndex(0);
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback for browsers without <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => onClose();
    const handleClick = (event) => {
      if ("closedBy" in HTMLDialogElement.prototype) return;
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("click", handleClick);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("click", handleClick);
    };
  }, [onClose]);

  const q = query.trim().toLowerCase();

  const filteredNav = useMemo(
    () => NAV_LINKS.filter((item) => item.label.toLowerCase().includes(q)),
    [q]
  );

  const filteredProjects = useMemo(
    () =>
      PROJECTS.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredPrompts = useMemo(
    () => PROMPT_SUGGESTIONS.filter((p) => p.toLowerCase().includes(q)),
    [q]
  );

  const navigate = (href) => {
    onClose();
    router.push(href);
  };

  const navStartIndex = 0;
  const projectStartIndex = filteredNav.length;
  const promptStartIndex = projectStartIndex + filteredProjects.length;
  const actionStartIndex = promptStartIndex + filteredPrompts.length;

  const flatActions = useMemo(
    () => [
      ...filteredNav.map((item) => () => navigate(item.href)),
      ...filteredProjects.map(
        (project) => () => navigate(`/projects/${project.slug}`)
      ),
      ...filteredPrompts.map(
        (prompt) => () => navigate(`/?q=${encodeURIComponent(prompt)}`)
      ),
      () => {
        toggle();
        onClose();
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filteredNav, filteredProjects, filteredPrompts, toggle, onClose]
  );

  const safeActiveIndex =
    flatActions.length > 0
      ? Math.min(activeIndex, flatActions.length - 1)
      : -1;

  useEffect(() => {
    if (!open || safeActiveIndex < 0) return;
    itemRefs.current[safeActiveIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, safeActiveIndex]);

  const handleKeyDown = (e) => {
    if (flatActions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatActions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + flatActions.length) % flatActions.length
      );
    } else if (
      e.key === "Enter" &&
      !e.nativeEvent?.isComposing &&
      safeActiveIndex >= 0 &&
      (e.target === inputRef.current || e.target?.dataset?.cmdItem === "true")
    ) {
      e.preventDefault();
      flatActions[safeActiveIndex]?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-label="Command palette"
      onKeyDown={handleKeyDown}
      className="cmd-dialog m-auto w-[min(92vw,36rem)] rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl outline-none"
    >
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <SearchIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          placeholder="Search pages, projects, or ask the agent..."
          className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <kbd className="hidden md:inline-flex [@media(pointer:coarse)]:hidden items-center rounded border border-border bg-muted px-1.5 py-px font-mono text-[10px] text-muted-foreground">
          ESC
        </kbd>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close command palette"
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="no-scrollbar max-h-80 overflow-y-auto p-2 space-y-3">
        {filteredNav.length > 0 && (
          <div>
            <p className="px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Go to
            </p>
            <div className="space-y-0.5">
              {filteredNav.map((item, idx) => {
                const flatIdx = navStartIndex + idx;
                const isActive = flatIdx === safeActiveIndex;
                const Icon = NAV_ICONS[item.href] || SquarePenIcon;
                return (
                  <button
                    key={item.href}
                    ref={(el) => {
                      itemRefs.current[flatIdx] = el;
                    }}
                    type="button"
                    data-cmd-item="true"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => navigate(item.href)}
                    className={`flex w-full items-center rounded-lg px-2.5 py-2 text-left text-sm text-foreground transition-colors cursor-pointer ${
                      isActive ? "bg-muted" : "hover:bg-muted"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filteredProjects.length > 0 && (
          <div>
            <p className="px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Projects
            </p>
            <div className="space-y-0.5">
              {filteredProjects.map((project, idx) => {
                const flatIdx = projectStartIndex + idx;
                const isActive = flatIdx === safeActiveIndex;
                return (
                  <button
                    key={project.slug}
                    ref={(el) => {
                      itemRefs.current[flatIdx] = el;
                    }}
                    type="button"
                    data-cmd-item="true"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() => navigate(`/projects/${project.slug}`)}
                    className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-foreground transition-colors cursor-pointer ${
                      isActive ? "bg-muted" : "hover:bg-muted"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {project.icon ? (
                        <img
                          src={project.icon}
                          alt=""
                          className="h-3.5 w-3.5 shrink-0 object-contain"
                        />
                      ) : project.iconName === "terminal" ? (
                        <TerminalIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      ) : (
                        <FolderIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                      <span>{project.name}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground capitalize">
                      {project.status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {filteredPrompts.length > 0 && (
          <div>
            <p className="px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Ask agent
            </p>
            <div className="space-y-0.5">
              {filteredPrompts.map((prompt, idx) => {
                const flatIdx = promptStartIndex + idx;
                const isActive = flatIdx === safeActiveIndex;
                return (
                  <button
                    key={prompt}
                    ref={(el) => {
                      itemRefs.current[flatIdx] = el;
                    }}
                    type="button"
                    data-cmd-item="true"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(flatIdx)}
                    onClick={() =>
                      navigate(`/?q=${encodeURIComponent(prompt)}`)
                    }
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground transition-colors cursor-pointer ${
                      isActive ? "bg-muted" : "hover:bg-muted"
                    }`}
                  >
                    <SparklesIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>{prompt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <p className="px-2 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Actions
          </p>
          <button
            ref={(el) => {
              itemRefs.current[actionStartIndex] = el;
            }}
            type="button"
            data-cmd-item="true"
            aria-selected={actionStartIndex === safeActiveIndex}
            onMouseEnter={() => setActiveIndex(actionStartIndex)}
            onClick={() => {
              toggle();
              onClose();
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground transition-colors cursor-pointer ${
              actionStartIndex === safeActiveIndex
                ? "bg-muted"
                : "hover:bg-muted"
            }`}
          >
            <SunMoonIcon className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Toggle color theme</span>
          </button>
        </div>

        {filteredNav.length === 0 &&
          filteredProjects.length === 0 &&
          filteredPrompts.length === 0 && (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              No matching pages or projects.
            </p>
          )}
      </div>
    </dialog>
  );
}
