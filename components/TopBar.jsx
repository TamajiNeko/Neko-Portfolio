"use client";

import Link from "next/link";
import { ArrowUpRightIcon, GitHubIcon, PanelLeftIcon } from "./Icons";
import { ThemeToggleButton } from "./ThemeToggle";
import { Tooltip } from "./Tooltip";
import { MoreMenu } from "./MoreMenu";

export function TopBar({
  breadcrumb,
  isChatPage,
  sidebarOpen,
  onShowDesktopSidebar,
  onOpenMobileMenu,
  onOpenSearch,
}) {
  const menuBtnClass = isChatPage
    ? "border border-border/60 bg-background text-foreground hover:bg-muted"
    : "text-foreground/80 hover:bg-muted hover:text-foreground";

  return (
    <header
      className={`sticky top-0 z-20 flex h-10 shrink-0 items-center justify-between px-3 md:px-4 ${
        isChatPage ? "bg-transparent" : "bg-background"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {!sidebarOpen && (
          <Tooltip
            content="Show sidebar"
            shortcut="Ctrl B"
            side="bottom"
            className="hidden md:inline-flex"
          >
            <button
              type="button"
              onClick={onShowDesktopSidebar}
              aria-label="Show sidebar"
              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${menuBtnClass}`}
            >
              <PanelLeftIcon className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
        )}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className={`md:hidden inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${menuBtnClass}`}
        >
          <PanelLeftIcon className="h-3.5 w-3.5" />
        </button>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 min-w-0 text-xs"
        >
          {(Array.isArray(breadcrumb) ? breadcrumb : [{ label: breadcrumb }]).map(
            (item, idx, arr) => {
              const isLast = idx === arr.length - 1;
              return (
                <span
                  key={`${item.label}-${idx}`}
                  className="flex items-center gap-1.5 min-w-0"
                >
                  {idx > 0 && (
                    <span className="text-muted-foreground/60" aria-hidden="true">
                      /
                    </span>
                  )}
                  {item.href && !isLast ? (
                    <Link
                      href={item.href}
                      className="shrink-0 font-normal text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className={`truncate ${
                        arr.length > 1
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                  )}
                </span>
              );
            }
          )}
        </nav>
      </div>

      <div className="flex items-center gap-1.5">
        <a
          href="https://github.com/TamajiNeko"
          target="_blank"
          rel="noreferrer"
          className="group inline-flex h-7 items-center gap-1.5 rounded-lg border border-border/60 bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <GitHubIcon className="h-3.5 w-3.5" />
          <span>GitHub</span>
          <ArrowUpRightIcon className="h-3 w-3 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
        </a>
        <MoreMenu onOpenSearch={onOpenSearch} isChatPage={isChatPage} />
        <ThemeToggleButton isChatPage={isChatPage} />
      </div>
    </header>
  );
}
