"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./Icons";
import { useColorScheme } from "./ThemeToggle";

export function ProjectScreenshotSlider({
  images = [],
  projectName = "Project",
  intervalMs = 4500,
}) {
  const [{ index, prevIndex }, setSlide] = useState({ index: 0, prevIndex: 0 });
  const [paused, setPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [loadedSlides, setLoadedSlides] = useState({});
  const touchStartX = useRef(null);
  const dialogRef = useRef(null);
  const { resolved } = useColorScheme();
  const total = images.length;

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted ? resolved === "dark" : true;

  const resolveSrc = useCallback(
    (item) => {
      if (typeof item === "string") return item;
      return isDark ? item.dark || item.light : item.light || item.dark;
    },
    [isDark]
  );

  const goTo = useCallback((target) => {
    setSlide((s) => {
      const nextIdx = typeof target === "function" ? target(s.index) : target;
      if (nextIdx === s.index) return s;
      return { index: nextIdx, prevIndex: s.index };
    });
  }, []);

  const prev = useCallback(() => {
    goTo((i) => (i - 1 + total) % total);
  }, [goTo, total]);

  const next = useCallback(() => {
    goTo((i) => (i + 1) % total);
  }, [goTo, total]);

  useEffect(() => {
    if (total <= 1 || paused || lightboxOpen) return;
    const timer = setTimeout(next, intervalMs);
    return () => clearTimeout(timer);
  }, [total, paused, lightboxOpen, index, intervalMs, next]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (lightboxOpen && !dialog.open) {
      dialog.showModal();
    } else if (!lightboxOpen && dialog.open) {
      dialog.close();
    }
  }, [lightboxOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => setLightboxOpen(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  if (total === 0) return null;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  const handleKeyDown = (e) => {
    if (total <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <>
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription={total > 1 ? "carousel" : undefined}
        aria-label={`${projectName} screenshots`}
        className="group relative overflow-hidden rounded-2xl border border-border/70 bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-border-strong"
      >
        <div
          role="button"
          tabIndex={-1}
          onClick={() => setLightboxOpen(true)}
          aria-label={`View ${projectName} screenshot ${index + 1} full size`}
          className="relative grid cursor-zoom-in"
        >
          {!loadedSlides[index] && (
            <div
              aria-hidden="true"
              className="pointer-events-none col-start-1 row-start-1 aspect-video w-full animate-pulse bg-muted"
            />
          )}
          {images.map((item, i) => {
            const isActive = i === index;
            const isPrev = i === prevIndex && i !== index;
            return (
              <img
                key={i}
                src={resolveSrc(item)}
                alt={`${projectName} screenshot ${i + 1}`}
                loading="eager"
                decoding="async"
                draggable={false}
                onLoad={() =>
                  setLoadedSlides((prev) => (prev[i] ? prev : { ...prev, [i]: true }))
                }
                onError={() =>
                  setLoadedSlides((prev) => (prev[i] ? prev : { ...prev, [i]: true }))
                }
                className={`col-start-1 row-start-1 block h-auto w-full object-cover select-none transform-gpu will-change-[opacity] transition-opacity duration-500 ease-out ${
                  isActive
                    ? loadedSlides[i]
                      ? "opacity-100 z-10"
                      : "opacity-0 z-10"
                    : isPrev
                      ? "opacity-100 z-[5] pointer-events-none"
                      : "opacity-0 z-0 pointer-events-none"
                }`}
              />
            );
          })}
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Previous screenshot"
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/85 text-foreground backdrop-blur-md shadow-sm transition-all hover:bg-background active:scale-95 cursor-pointer md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Next screenshot"
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 bg-background/85 text-foreground backdrop-blur-md shadow-sm transition-all hover:bg-background active:scale-95 cursor-pointer md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>

            <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-border/60 bg-background/80 px-2.5 py-1 backdrop-blur-md shadow-xs">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(i);
                  }}
                  aria-label={`Go to screenshot ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === index
                      ? "w-4 bg-foreground"
                      : "w-1.5 bg-foreground/35 hover:bg-foreground/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-label={`${projectName} screenshot viewer`}
        onKeyDown={handleKeyDown}
        className="cmd-dialog fixed inset-0 m-0 h-dvh w-screen max-h-none max-w-none overflow-hidden border-0 bg-black/85 p-0 text-white outline-none backdrop-blur-xs"
      >
        <div
          className="relative flex h-full w-full items-center justify-center p-12 sm:p-16"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <span className="pointer-events-none absolute left-4 top-4 z-30 text-xs font-medium text-white/80">
            {projectName}
            {total > 1 ? ` · ${index + 1} / ${total}` : ""}
          </span>

          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute right-4 top-4 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/80 cursor-pointer"
          >
            <CloseIcon className="h-4 w-4" />
          </button>

          {total > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Previous screenshot"
                className="absolute left-3 sm:left-5 top-1/2 z-30 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/80 active:scale-95 cursor-pointer"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next screenshot"
                className="absolute right-3 sm:right-5 top-1/2 z-30 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/80 active:scale-95 cursor-pointer"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </>
          )}

          <div
            className="grid place-items-center"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxOpen(false);
            }}
          >
            {images.map((item, i) => {
              const isActive = i === index;
              const isPrev = i === prevIndex && i !== index;
              return (
                <img
                  key={i}
                  src={resolveSrc(item)}
                  alt={`${projectName} screenshot ${i + 1}`}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className={`col-start-1 row-start-1 max-h-[82dvh] max-w-[88vw] rounded-xl border border-white/15 object-contain shadow-2xl select-none transform-gpu will-change-[opacity] transition-opacity duration-500 ease-out ${
                    isActive
                      ? "opacity-100 z-10"
                      : isPrev
                        ? "opacity-100 z-[5] pointer-events-none"
                        : "opacity-0 z-0 pointer-events-none"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </dialog>
    </>
  );
}
