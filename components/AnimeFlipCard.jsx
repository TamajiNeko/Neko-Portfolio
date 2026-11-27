"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PlayIcon, TvIcon, VolumeXIcon } from "./Icons";
import { AnimePoster } from "./SkeletonImage";

const HOVER_MEDIA_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHoverSupport(callback) {
  const mq = window.matchMedia(HOVER_MEDIA_QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getHoverSupportSnapshot() {
  return window.matchMedia(HOVER_MEDIA_QUERY).matches;
}

function getHoverSupportServerSnapshot() {
  return false;
}

const TARGET_VOLUME = 0.45;
const HOVER_AUDIO_DELAY_MS = 350;
const VOLUME_FADE_IN_MS = 380;
const VOLUME_FADE_OUT_MS = 260;

function WavingBars({ active }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-2.5 items-end gap-[2px]"
    >
      <span
        className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
          active ? "animate-eq-bar" : "scale-y-[0.3] opacity-60"
        }`}
        style={active ? { animationDuration: "0.75s", animationDelay: "0ms" } : undefined}
      />
      <span
        className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
          active ? "animate-eq-bar" : "scale-y-[0.3] opacity-60"
        }`}
        style={active ? { animationDuration: "0.6s", animationDelay: "180ms" } : undefined}
      />
      <span
        className={`w-[2px] h-full rounded-full bg-current origin-bottom ${
          active ? "animate-eq-bar" : "scale-y-[0.3] opacity-60"
        }`}
        style={active ? { animationDuration: "0.85s", animationDelay: "320ms" } : undefined}
      />
    </span>
  );
}

function MarqueeText({ text, className = "", active = false }) {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const [marqueeState, setMarqueeState] = useState({
    overflowing: false,
    durationSec: 12,
  });

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const check = () => {
      const overflowing = measure.scrollWidth > container.clientWidth + 1;
      const durationSec = Math.max(
        9,
        Number((((measure.scrollWidth + 24) / 30) / 0.82).toFixed(2))
      );
      setMarqueeState({ overflowing, durationSec });
    };

    check();
    const observer = new ResizeObserver(check);
    observer.observe(container);
    observer.observe(measure);
    return () => observer.disconnect();
  }, [text]);

  return (
    <div ref={containerRef} className={`relative min-w-0 overflow-hidden ${className}`}>
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap"
      >
        {text}
      </span>

      {marqueeState.overflowing ? (
        <div
          key={active ? "playing" : "idle"}
          className={`flex w-max ${
            active
              ? "animate-ost-marquee hover:[animation-play-state:paused]"
              : ""
          }`}
          style={
            active
              ? { animationDuration: `${marqueeState.durationSec}s` }
              : undefined
          }
        >
          <span className="shrink-0 whitespace-nowrap pr-6">{text}</span>
          <span aria-hidden="true" className="shrink-0 whitespace-nowrap pr-6">
            {text}
          </span>
        </div>
      ) : (
        <span className="block truncate">{text}</span>
      )}
    </div>
  );
}

export function AnimeFlipCard({
  anime,
  index = 0,
  cardRef,
  supportsHover = false,
  isFlipped = false,
  isHovered = false,
  muted = false,
  needsUnlock = false,
  unlockTick = 0,
  onHoverStart,
  onHoverEnd,
  onToggleMute,
  onPlaybackBlocked,
}) {
  const [hasActivated, setHasActivated] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef(null);
  const fadeRafRef = useRef(null);
  const audioTimerRef = useRef(null);
  const hasAppliedStartRef = useRef(false);
  const wantPlayRef = useRef(false);
  const isFadingInRef = useRef(false);

  const getClampedStart = useCallback(
    (audio) => {
      const startSec = Number(anime.ostStart);
      if (!Number.isFinite(startSec) || startSec <= 0) return 0;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        return Math.min(startSec, Math.max(0, audio.duration - 1));
      }
      return startSec;
    },
    [anime.ostStart]
  );

  const applyInitialStart = useCallback(
    (audio) => {
      if (!audio || hasAppliedStartRef.current || audio.readyState < 1) {
        return false;
      }
      const target = getClampedStart(audio);
      if (target > 0 && Math.abs(audio.currentTime - target) > 0.05) {
        audio.currentTime = target;
      }
      hasAppliedStartRef.current = true;
      return true;
    },
    [getClampedStart]
  );

  const fadeVolume = useCallback((audio, targetVolume, durationMs, isCancelled, onDone) => {
    if (fadeRafRef.current) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }

    const fromVolume = audio.volume;
    if (Math.abs(fromVolume - targetVolume) < 0.005) {
      audio.volume = Math.max(0, Math.min(1, targetVolume));
      onDone?.();
      return;
    }

    let start = null;
    const step = (now) => {
      if (isCancelled() || !audioRef.current) {
        fadeRafRef.current = null;
        return;
      }
      if (start === null) start = now;
      const progress = Math.max(0, Math.min(1, (now - start) / durationMs));
      const eased =
        targetVolume > fromVolume ? Math.pow(progress, 2.2) : progress;
      const next = fromVolume + (targetVolume - fromVolume) * eased;
      audio.volume = Math.max(0, Math.min(1, next));
      if (progress < 1) {
        fadeRafRef.current = requestAnimationFrame(step);
      } else {
        fadeRafRef.current = null;
        onDone?.();
      }
    };

    fadeRafRef.current = requestAnimationFrame(step);
  }, []);

  const triggerFadeInWhenReady = useCallback(
    (audio) => {
      if (
        !audio ||
        !wantPlayRef.current ||
        audio.paused ||
        audio.seeking ||
        !hasAppliedStartRef.current
      ) {
        return;
      }
      if (isFadingInRef.current) return;
      isFadingInRef.current = true;
      fadeVolume(
        audio,
        TARGET_VOLUME,
        VOLUME_FADE_IN_MS,
        () => !wantPlayRef.current,
        () => {
          isFadingInRef.current = false;
        }
      );
    },
    [fadeVolume]
  );

  useEffect(() => {
    if (!supportsHover || !anime.ostSrc || !isHovered) {
      if (audioTimerRef.current) {
        clearTimeout(audioTimerRef.current);
        audioTimerRef.current = null;
      }
      return;
    }

    audioTimerRef.current = setTimeout(() => {
      audioTimerRef.current = null;
      setHasActivated(true);
      setAudioReady(true);
    }, HOVER_AUDIO_DELAY_MS);

    return () => {
      if (audioTimerRef.current) {
        clearTimeout(audioTimerRef.current);
        audioTimerRef.current = null;
      }
    };
  }, [supportsHover, isHovered, anime.ostSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!supportsHover || !audio || !anime.ostSrc) return;

    let cancelled = false;
    const isCancelled = () => cancelled;
    const shouldPlay = isHovered && audioReady && !muted && !needsUnlock;
    wantPlayRef.current = shouldPlay;

    if (shouldPlay) {
      audio.muted = false;
      applyInitialStart(audio);

      if (audio.paused) {
        isFadingInRef.current = false;
        audio.volume = 0;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (cancelled) return;
              setIsPlaying(true);
              triggerFadeInWhenReady(audio);
            })
            .catch((err) => {
              if (cancelled) return;
              setIsPlaying(false);
              if (err?.name === "NotAllowedError") {
                onPlaybackBlocked?.();
              }
            });
        }
      } else {
        isFadingInRef.current = false;
        triggerFadeInWhenReady(audio);
      }
    } else if (!audio.paused) {
      isFadingInRef.current = false;
      fadeVolume(audio, 0, VOLUME_FADE_OUT_MS, isCancelled, () => {
        if (!isCancelled()) {
          audio.pause();
          audio.volume = 0;
        }
      });
    }

    return () => {
      cancelled = true;
      if (fadeRafRef.current) {
        cancelAnimationFrame(fadeRafRef.current);
        fadeRafRef.current = null;
      }
    };
  }, [
    supportsHover,
    isHovered,
    audioReady,
    muted,
    needsUnlock,
    unlockTick,
    anime.ostSrc,
    onPlaybackBlocked,
    fadeVolume,
    applyInitialStart,
    triggerFadeInWhenReady,
  ]);

  const handleMouseEnter = () => {
    if (!supportsHover) return;
    onHoverStart?.(index);
  };

  const handleMouseLeave = () => {
    if (!supportsHover) return;
    if (audioTimerRef.current) {
      clearTimeout(audioTimerRef.current);
      audioTimerRef.current = null;
    }
    setAudioReady(false);
    onHoverEnd?.(index);
  };

  const showPlaying = !muted && !needsUnlock && (isPlaying || !anime.ostSrc);
  const trackText = anime.ostTitle || "OST — Lorem Ipsum";
  const artistText = anime.ostArtist || "";
  const musicLabel = artistText ? `${trackText} ― ${artistText}` : trackText;

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative aspect-3/4 w-full rounded-2xl [perspective:1200px]"
    >
      {supportsHover && anime.ostSrc && hasActivated && (
        <audio
          ref={audioRef}
          src={anime.ostSrc}
          loop
          preload="auto"
          onLoadedMetadata={(e) => {
            const el = e.currentTarget;
            applyInitialStart(el);
            triggerFadeInWhenReady(el);
          }}
          onSeeked={(e) => triggerFadeInWhenReady(e.currentTarget)}
          onPlaying={(e) => {
            setIsPlaying(true);
            triggerFadeInWhenReady(e.currentTarget);
          }}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
          onError={() => setIsPlaying(false)}
        />
      )}

      <div
        className={`relative h-full w-full rounded-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${
          supportsHover && isFlipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Front: Original Poster Card */}
        <div
          className={`absolute inset-0 isolate flex flex-col justify-end overflow-hidden rounded-2xl p-4 shadow-sm [backface-visibility:hidden] [transform:translateZ(0)] ${
            supportsHover && isFlipped ? "pointer-events-none" : ""
          }`}
        >
          {anime.poster ? (
            <AnimePoster
              src={anime.poster}
              alt={anime.title}
              blurClassName="blur-md"
              maskImage="linear-gradient(to top, black 0%, rgba(0, 0, 0, 0.9) 12%, rgba(0, 0, 0, 0.45) 25%, transparent 38%)"
              hoverZoom={false}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted/30">
              <TvIcon className="h-8 w-8 text-muted-foreground/30" />
            </div>
          )}

          <div className="relative z-10 -mx-4 -mb-4 px-4 pb-4 pt-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-linear-to-t from-background/75 via-background/35 to-transparent"
            />
            <h2 className="relative z-10 select-none text-sm font-semibold leading-snug text-foreground">
              {anime.title}
            </h2>
          </div>
        </div>

        {/* Back: Light White Card (Desktop only) */}
        {supportsHover && (
          <div
            className={`absolute inset-0 flex flex-col justify-start gap-2.5 overflow-hidden rounded-2xl border border-black/10 bg-white p-4 text-neutral-900 shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)_translateZ(1px)] [&_*]:selection:bg-neutral-900 [&_*]:selection:text-white ${
              isFlipped ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {anime.poster && (
              <img
                src={anime.poster}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-[0.08] blur-xl"
              />
            )}

            <div className="relative z-10 flex-1 min-h-0 overflow-y-auto pr-1 space-y-2 [scrollbar-width:thin]">
              <h2 className="text-sm font-semibold leading-snug text-neutral-900">
                {anime.title}
              </h2>

              {anime.review && (
                <p className="text-xs leading-relaxed text-neutral-600">
                  {anime.review}
                </p>
              )}
            </div>

            {/* Bottom: Music Title ― Artist (marquee if overflow) + Now Playing Waving Badge */}
            <div className="relative z-10 mt-auto flex shrink-0 items-center justify-between gap-2 border-t border-black/10 pt-2.5">
              <MarqueeText
                text={musicLabel}
                active={isFlipped && showPlaying}
                className="min-w-0 flex-1 text-[11px] font-medium leading-tight text-neutral-700"
              />

              <button
                type="button"
                data-ost-toggle="true"
                onClick={onToggleMute}
                aria-pressed={!muted && !needsUnlock}
                aria-label={
                  needsUnlock && !muted
                    ? "Play music"
                    : muted
                      ? "Unmute music"
                      : "Stop music"
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                  muted
                    ? "border-black/10 bg-neutral-100 text-neutral-500 hover:bg-neutral-200/70"
                    : "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800"
                }`}
              >
                {muted ? (
                  <VolumeXIcon className="h-3 w-3 shrink-0" />
                ) : needsUnlock ? (
                  <PlayIcon className="h-2.5 w-2.5 shrink-0 fill-current" />
                ) : (
                  <WavingBars active={showPlaying} />
                )}
                <span>
                  {muted ? "Muted" : needsUnlock ? "Play" : "Now Playing"}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AnimeFlipGrid({ items = [] }) {
  const [muted, setMuted] = useState(false);
  const [needsUnlock, setNeedsUnlock] = useState(false);
  const [unlockTick, setUnlockTick] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [selectedCardIndex, setSelectedCardIndex] = useState(null);
  const cardRefs = useRef([]);

  const supportsHover = useSyncExternalStore(
    subscribeHoverSupport,
    getHoverSupportSnapshot,
    getHoverSupportServerSnapshot
  );

  useEffect(() => {
    if (!supportsHover) return;

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.toString().length === 0) {
        setSelectedCardIndex(null);
        return;
      }

      const anchor = sel.anchorNode;
      const focus = sel.focusNode;
      const matched = cardRefs.current.findIndex(
        (el) =>
          el &&
          Boolean(anchor && focus && el.contains(anchor) && el.contains(focus))
      );

      setSelectedCardIndex(matched !== -1 ? matched : null);
    };

    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
    };
  }, [supportsHover]);

  useEffect(() => {
    if (!supportsHover || !needsUnlock) return;

    const unlock = (event) => {
      if (
        event.target instanceof Element &&
        event.target.closest('[data-ost-toggle="true"]')
      ) {
        return;
      }
      setNeedsUnlock(false);
      setUnlockTick((t) => t + 1);
    };

    window.addEventListener("pointerdown", unlock, { capture: true });
    window.addEventListener("keydown", unlock, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, { capture: true });
      window.removeEventListener("keydown", unlock, { capture: true });
    };
  }, [supportsHover, needsUnlock]);

  useEffect(() => {
    if (!supportsHover) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        setHoveredIndex(null);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [supportsHover]);

  const handleToggleMute = useCallback(() => {
    window.getSelection()?.removeAllRanges();
    if (needsUnlock) {
      setNeedsUnlock(false);
      setUnlockTick((t) => t + 1);
      setMuted(false);
      return;
    }
    setMuted((prev) => !prev);
  }, [needsUnlock]);

  const handlePlaybackBlocked = useCallback(() => {
    setNeedsUnlock(true);
  }, []);

  const handleHoverStart = useCallback(
    (index) => {
      if (selectedCardIndex !== null) return;
      setHoveredIndex(index);
    },
    [selectedCardIndex]
  );

  const handleHoverEnd = useCallback((index) => {
    setHoveredIndex((current) => (current === index ? null : current));
  }, []);

  const hasSelection = selectedCardIndex !== null;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
      {items.map((anime, index) => (
        <AnimeFlipCard
          key={anime.title}
          anime={anime}
          index={index}
          cardRef={(el) => {
            cardRefs.current[index] = el;
          }}
          supportsHover={supportsHover}
          isFlipped={
            hasSelection
              ? selectedCardIndex === index
              : hoveredIndex === index
          }
          isHovered={hoveredIndex === index && !hasSelection}
          muted={muted}
          needsUnlock={needsUnlock}
          unlockTick={unlockTick}
          onHoverStart={handleHoverStart}
          onHoverEnd={handleHoverEnd}
          onToggleMute={handleToggleMute}
          onPlaybackBlocked={handlePlaybackBlocked}
        />
      ))}
    </div>
  );
}
