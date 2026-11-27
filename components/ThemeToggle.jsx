"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { MonitorIcon, MoonIcon, SunIcon } from "./Icons";
import { Tooltip } from "./Tooltip";

function getSystemScheme() {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredPref() {
  if (typeof window === "undefined") return "system";
  try {
    const val = localStorage.getItem("color-scheme");
    if (val === "light" || val === "dark") return val;
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function applySchemeMeta(pref) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = pref === "system" ? "light dark" : pref;
  }
}

const listeners = new Set();
let storePref = "system";
let storeSystem = "dark";
let storeSnapshot = "system|dark";
let storeInitialized = false;

function emitStore() {
  storeSnapshot = `${storePref}|${storeSystem}`;
  listeners.forEach((listener) => listener());
}

function initStore() {
  if (storeInitialized || typeof window === "undefined") return;
  storeInitialized = true;
  storePref = readStoredPref();
  storeSystem = getSystemScheme();
  applySchemeMeta(storePref);
  emitStore();

  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", (e) => {
    storeSystem = e.matches ? "dark" : "light";
    emitStore();
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      storePref =
        e.newValue === "light" || e.newValue === "dark" ? e.newValue : "system";
      applySchemeMeta(storePref);
      emitStore();
    }
  });
}

function subscribeStore(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getStoreSnapshot() {
  return storeSnapshot;
}

function getServerSnapshot() {
  return "system|dark";
}

export function useColorScheme() {
  const snapshot = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    initStore();
  }, []);

  const [pref, systemScheme] = snapshot.split("|");

  const setPreference = useCallback((next) => {
    storePref = next;
    applySchemeMeta(next);
    try {
      if (next === "system") {
        localStorage.removeItem("color-scheme");
      } else {
        localStorage.setItem("color-scheme", next);
      }
    } catch {
      // Ignore storage access errors
    }
    emitStore();
  }, []);

  const toggle = useCallback(
    (event) => {
      const latestSystem = getSystemScheme();
      const latestPref = readStoredPref();
      const currentRendered =
        latestPref === "system" ? latestSystem : latestPref;
      const target = currentRendered === "dark" ? "light" : "dark";
      const nextPref = target === latestSystem ? "system" : target;

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (event && document.startViewTransition && !reducedMotion) {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        document.documentElement.style.setProperty("--vt-x", `${x}px`);
        document.documentElement.style.setProperty("--vt-y", `${y}px`);
        document.documentElement.setAttribute("data-vt", "circle");

        const transition = document.startViewTransition(() => {
          flushSync(() => {
            setPreference(nextPref);
          });
        });
        transition.finished.finally(() => {
          document.documentElement.removeAttribute("data-vt");
        });
        return;
      }

      setPreference(nextPref);
    },
    [setPreference]
  );

  const resolved = pref === "system" ? systemScheme : pref;

  return { pref, resolved, systemScheme, setPreference, toggle };
}

export function ThemeToggleButton({ isChatPage = false }) {
  const { resolved, toggle } = useColorScheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const label = mounted
    ? `Switch to ${resolved === "dark" ? "light" : "dark"} mode`
    : "Toggle theme";

  return (
    <Tooltip content={label} side="bottom">
      <button
        type="button"
        onClick={toggle}
        aria-label={label}
        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors cursor-pointer ${
          isChatPage
            ? "border border-border/60 bg-background text-foreground/80 hover:bg-muted hover:text-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        }`}
      >
        {!mounted ? (
          <SunIcon className="h-3.5 w-3.5" />
        ) : resolved === "dark" ? (
          <SunIcon className="h-3.5 w-3.5" />
        ) : (
          <MoonIcon className="h-3.5 w-3.5" />
        )}
      </button>
    </Tooltip>
  );
}

export function ThemeThreeStateControl() {
  const { pref, systemScheme, setPreference } = useColorScheme();

  const options = [
    { value: "system", label: `System (${systemScheme})`, Icon: MonitorIcon },
    { value: "light", label: "Light", Icon: SunIcon },
    { value: "dark", label: "Dark", Icon: MoonIcon },
  ];

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === pref)
  );

  return (
    <div className="relative grid grid-cols-3 rounded-lg bg-muted p-1">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md bg-background shadow-xs transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />
      {options.map(({ value, label, Icon }) => {
        const active = pref === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setPreference(value)}
            aria-label={label}
            aria-pressed={active}
            className={`relative z-10 flex w-full min-w-0 items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-border ${
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-3 w-3 shrink-0" />
            <span className="truncate capitalize">{value}</span>
          </button>
        );
      })}
    </div>
  );
}
