"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export function Tooltip({
  children,
  content,
  shortcut,
  side = "bottom",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, ready: false });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const lastTouchTimeRef = useRef(0);
  const id = useId();

  useLayoutEffect(() => {
    if (!open || !triggerRef.current || !tooltipRef.current) return;

    const targetEl =
      triggerRef.current.firstElementChild?.firstElementChild ||
      triggerRef.current.firstElementChild ||
      triggerRef.current;
    const triggerRect = targetEl.getBoundingClientRect();
    const tipRect = tooltipRef.current.getBoundingClientRect();
    const gap = 8;
    const pad = 8;

    let top = 0;
    let left = triggerRect.left + triggerRect.width / 2 - tipRect.width / 2;

    if (side === "top") {
      top = triggerRect.top - tipRect.height - gap;
      if (top < pad) top = triggerRect.bottom + gap;
    } else if (side === "bottom") {
      top = triggerRect.bottom + gap;
      if (top + tipRect.height > window.innerHeight - pad) {
        top = triggerRect.top - tipRect.height - gap;
      }
    } else if (side === "left") {
      left = triggerRect.left - tipRect.width - gap;
      top = triggerRect.top + triggerRect.height / 2 - tipRect.height / 2;
    } else if (side === "right") {
      left = triggerRect.right + gap;
      top = triggerRect.top + triggerRect.height / 2 - tipRect.height / 2;
    }

    // Clamp horizontally and vertically inside viewport
    left = Math.max(pad, Math.min(left, window.innerWidth - tipRect.width - pad));
    top = Math.max(pad, Math.min(top, window.innerHeight - tipRect.height - pad));

    setCoords({ top, left, ready: true });
  }, [open, side, content, shortcut]);

  useEffect(() => {
    if (!open) {
      setCoords((prev) => ({ ...prev, ready: false }));
      return;
    }
    const close = () => setOpen(false);
    window.addEventListener("blur", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("visibilitychange", close);
    return () => {
      window.removeEventListener("blur", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("visibilitychange", close);
    };
  }, [open]);

  if (!content) return children;

  const canHover = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const isRecentTouch = () => Date.now() - lastTouchTimeRef.current < 1000;

  const handlePointerEnter = (e) => {
    if (e.pointerType !== "mouse" || isRecentTouch() || !canHover()) return;
    setOpen(true);
  };

  const handleTouchStart = () => {
    lastTouchTimeRef.current = Date.now();
    setOpen(false);
  };

  const handleFocus = (e) => {
    if (isRecentTouch() || !canHover()) return;
    // Only show tooltip on keyboard navigation (:focus-visible), not on mouse click or tab-switch restore
    if (e.target?.matches?.(":focus-visible")) {
      setOpen(true);
    }
  };

  return (
    <span
      ref={triggerRef}
      className={`inline-flex ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={() => setOpen(false)}
      onPointerDown={() => setOpen(false)}
      onTouchStart={handleTouchStart}
      onFocus={handleFocus}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined} className="inline-flex w-full">
        {children}
      </span>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <span
            ref={tooltipRef}
            id={id}
            role="tooltip"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              opacity: coords.ready ? 1 : 0,
            }}
            className="pointer-events-none fixed z-[100] flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground shadow-lg transition-opacity duration-100"
          >
            <span>{content}</span>
            {shortcut && (
              <span className="font-mono text-[10px] text-muted-foreground">
                · {shortcut}
              </span>
            )}
          </span>,
          document.body
        )}
    </span>
  );
}
