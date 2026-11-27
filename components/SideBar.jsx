"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRightIcon,
  AtSignIcon,
  CloseIcon,
  FolderIcon,
  Gamepad2Icon,
  GitCommitVerticalIcon,
  LayoutGridIcon,
  MessageSquareIcon,
  PanelLeftCloseIcon,
  SearchIcon,
  SparklesIcon,
  SquarePenIcon,
  TerminalIcon,
  TvIcon,
} from "./Icons";
import { Tooltip } from "./Tooltip";
import { SidebarCard } from "./SidebarCard";
import { SettingsPopover } from "./SettingsPopover";
import { useChat } from "./ChatContext";
import { NAV_LINKS, PROJECTS } from "@/lib/data";

const NAV_ICONS = {
  "/": SparklesIcon,
  "/projects": LayoutGridIcon,
  "/experience": GitCommitVerticalIcon,
  "/gaming": Gamepad2Icon,
  "/anime": TvIcon,
  "/contact": AtSignIcon,
};

export function SideBar({
  onCollapseDesktop,
  onCloseMobile,
  onOpenSearch,
  settingsOpen,
  onToggleSettings,
  onCloseSettings,
}) {
  const pathname = usePathname();
  const { chats, activeChatId, startNewChat, selectChat } = useChat();

  const groupedProjects = useMemo(
    () => ({
      active: PROJECTS.filter((p) => p.status === "active"),
      acquired: PROJECTS.filter((p) => p.status === "acquired"),
      archived: PROJECTS.filter((p) => p.status === "archived"),
    }),
    []
  );

  return (
    <div className="flex h-full flex-col justify-between px-3 py-3 select-none">
      {/* Sticky Top: Brand Header + New chat + Search */}
      <div className="shrink-0 space-y-3 pb-2">
        <div className="flex items-center justify-between px-1">
          <Link
            href="/"
            className="pl-1 text-sm font-semibold tracking-[0.2em] text-foreground"
          >
            NEKO
          </Link>

          <div className="hidden md:inline-flex">
            <Tooltip content="Hide sidebar" shortcut="Ctrl B" side="bottom">
              <button
                type="button"
                onClick={onCollapseDesktop}
                aria-label="Hide sidebar"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <PanelLeftCloseIcon className="h-3.5 w-3.5" />
              </button>
            </Tooltip>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="md:hidden inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="space-y-0.5">
          <SidebarCard
            icon={SquarePenIcon}
            text="New chat"
            linkedpage="/"
            active={pathname === "/" && !activeChatId}
            onClick={startNewChat}
          />
          <SidebarCard
            icon={SearchIcon}
            text="Search"
            onClick={onOpenSearch}
            rightSlot={
              <kbd className="hidden md:inline-flex [@media(pointer:coarse)]:hidden rounded border border-border bg-muted px-1.5 py-px font-mono text-[10px] text-muted-foreground">
                Ctrl K
              </kbd>
            }
          />
        </div>
      </div>

      {/* Scrollable Middle: Chat History + Nav Links + Grouped Projects */}
      <div className="flex-1 space-y-4 overflow-y-auto pr-0.5 pt-1">
        <nav aria-label="Primary" className="space-y-0.5">
          {chats.map((chat) => (
            <SidebarCard
              key={chat.id}
              icon={MessageSquareIcon}
              text={chat.title}
              linkedpage="/"
              active={pathname === "/" && activeChatId === chat.id}
              onClick={() => selectChat(chat.id)}
            />
          ))}
          {NAV_LINKS.filter((item) => item.href !== "/").map((item) => {
            const Icon = NAV_ICONS[item.href] || SparklesIcon;
            const active =
              pathname === item.href ||
              pathname.startsWith(`${item.href}/`);
            return (
              <SidebarCard
                key={item.href}
                icon={Icon}
                text={item.label}
                linkedpage={item.href}
                active={active}
              />
            );
          })}
        </nav>

        <div className="space-y-3 pt-1">
          {[
            ["Active", groupedProjects.active, true],
            ["Got acquired", groupedProjects.acquired, false],
            ["Archived", groupedProjects.archived, false],
          ].map(([groupLabel, items, showProjectsLink]) => {
            if (!items.length) return null;
            return (
            <div key={groupLabel} className="space-y-0.5">
              <div className="flex items-center justify-between px-2.5 py-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  {groupLabel}
                </p>
                {showProjectsLink && (
                  <Link
                    href="/projects"
                    aria-label="View all projects"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </Link>
                )}
              </div>
              {items.map((project) => {
                const href = `/projects/${project.slug}`;
                return (
                  <SidebarCard
                    key={project.slug}
                    icon={project.iconName === "terminal" ? TerminalIcon : FolderIcon}
                    iconSrc={project.icon}
                    text={project.name}
                    linkedpage={href}
                    dot={project.status}
                    active={pathname === href}
                  />
                );
              })}
            </div>
            );
          })}
        </div>
      </div>

      {/* Footer: Profile & Settings Popover */}
      <SettingsPopover
        open={settingsOpen}
        onToggle={onToggleSettings}
        onClose={onCloseSettings}
      />
    </div>
  );
}
