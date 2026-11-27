"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_LINKS, PROJECTS } from "@/lib/data";
import { CommandPalette } from "./CommandPalette";
import { useChat } from "./ChatContext";
import { SideBar } from "./SideBar";
import { TopBar } from "./TopBar";
import { ChatBackground } from "./ChatBackground";

function getBreadcrumb(pathname) {
  if (pathname === "/") return [{ label: "New chat" }];
  if (pathname === "/projects") return [{ label: "Side projects" }];
  if (pathname.startsWith("/projects/")) {
    const slug = pathname.replace("/projects/", "");
    const found = PROJECTS.find((p) => p.slug === slug);
    return found
      ? [{ label: "Side projects", href: "/projects" }, { label: found.name }]
      : [{ label: "Side projects" }];
  }
  const nav = NAV_LINKS.find((n) => n.href === pathname);
  return [{ label: nav ? nav.label : "Portfolio" }];
}

export function AppShell({ children }) {
  const pathname = usePathname();
  const { activeChat } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const breadcrumb = useMemo(() => {
    if (pathname === "/" && activeChat) return [{ label: activeChat.title }];
    return getBreadcrumb(pathname);
  }, [pathname, activeChat]);

  useEffect(() => {
    setMobileOpen(false);
    setSettingsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const sidebarNode = (
    <SideBar
      onCollapseDesktop={() => setSidebarOpen(false)}
      onCloseMobile={() => setMobileOpen(false)}
      onOpenSearch={() => setCmdOpen(true)}
      settingsOpen={settingsOpen}
      onToggleSettings={() => setSettingsOpen((prev) => !prev)}
      onCloseSettings={() => setSettingsOpen(false)}
    />
  );

  return (
    <div className="flex h-full w-full bg-sidebar text-foreground">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Sidebar"
        className={`hidden md:block shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarOpen ? "w-65 opacity-100" : "w-0 opacity-0"
        }`}
      >
        <div className="h-full w-65">{sidebarNode}</div>
      </aside>

      {/* Mobile Slide-over Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-40 flex md:hidden transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
        <aside
          className={`relative z-50 h-full w-67.5 border-r border-border bg-sidebar transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {sidebarNode}
        </aside>
      </div>

      {/* Main Inset App Window */}
      <main
        className={`relative flex flex-1 min-w-0 flex-col overflow-hidden bg-background transition-[margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:my-2 md:mr-2 md:rounded-2xl md:border md:border-border/70 md:shadow-xs ${
          sidebarOpen ? "md:ml-0" : "md:ml-2"
        }`}
      >
        {pathname === "/" && <ChatBackground />}

        <TopBar
          breadcrumb={breadcrumb}
          isChatPage={pathname === "/"}
          sidebarOpen={sidebarOpen}
          onShowDesktopSidebar={() => setSidebarOpen(true)}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenSearch={() => setCmdOpen(true)}
        />

        {/* Scrollable Page Content */}
        <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable]">
          <div
            key={pathname}
            className={pathname !== "/" ? "animate-page-enter min-h-full" : "h-full"}
          >
            {children}
          </div>
        </div>
      </main>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
