"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Shared, true 16:9 viewport covering the full card width inside pc01_beijing's
// solid painted backdrop (X: -968..+968) while keeping all pop-out elements unclipped.
const SHARED_VIEWPORT = {
  x: -965,
  y: -50,
  width: 1360,
  height: 765,
  padLeft: 0,
  padRight: 0,
  padTop: 0,
  padBottom: 0,
};

const STAGE_BOX_CLASS =
  "absolute right-0 -bottom-[24px] sm:-bottom-[39px] w-[155%] sm:w-full aspect-video will-change-[opacity] transition-opacity duration-700 ease-out [&_canvas]:!h-full [&_canvas]:!w-full";

// Back sweeping hair & high hair ribbons that stay clipped inside the card
// (exempt 长发2, the low side-hair curve right under the floating heart beside her head)
const CLIP_INSIDE_SLOT_RE = /^(长发(?!2$)|飘带)/;

function useSpinePlayer(
  containerRef,
  { jsonUrl, atlasUrl, onSuccess, onUpdate, onDraw, onFirstFrame },
) {
  const callbacksRef = useRef({ onSuccess, onUpdate, onDraw, onFirstFrame });

  useEffect(() => {
    callbacksRef.current = { onSuccess, onUpdate, onDraw, onFirstFrame };
  }, [onSuccess, onUpdate, onDraw, onFirstFrame]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let player = null;
    let cancelled = false;
    let notifiedFirstFrame = false;

    async function initSpine() {
      try {
        const { SpinePlayer } = await import("@esotericsoftware/spine-player");
        if (cancelled || !containerRef.current) return;

        player = new SpinePlayer(containerRef.current, {
          jsonUrl,
          atlasUrl,
          animation: "animation",
          viewport: SHARED_VIEWPORT,
          showControls: false,
          showLoading: false,
          alpha: true,
          backgroundColor: "#00000000",
          premultipliedAlpha: false,
          success: (p) => {
            if (cancelled) return;
            callbacksRef.current.onSuccess?.(p);
          },
          update: (p, delta) => {
            callbacksRef.current.onUpdate?.(p, delta);
          },
          draw: (p, delta) => {
            callbacksRef.current.onDraw?.(p, delta);
            if (!notifiedFirstFrame && !cancelled) {
              notifiedFirstFrame = true;
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  if (!cancelled) callbacksRef.current.onFirstFrame?.();
                });
              });
            }
          },
          error: () => {},
        });
      } catch {
        // Static frame-0 fallback remains visible if WebGL or Spine fails
      }
    }

    initSpine();

    return () => {
      cancelled = true;
      if (player) {
        try {
          player.dispose();
        } catch {
          // Ignore disposal errors during fast unmount
        }
      }
    };
  }, [containerRef, jsonUrl, atlasUrl]);
}

export function HsrSpineBackground({ ready = false, settled = false, onFirstFrame }) {
  const containerRef = useRef(null);
  useSpinePlayer(containerRef, {
    jsonUrl: "/gaming/hsr-spine/pc01_beijing.json",
    atlasUrl: "/gaming/hsr-spine/pc01_beijing.atlas",
    onFirstFrame,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      {/* Static Frame-0 Backdrop stays visible underneath until crossfade completes */}
      <img
        src="/gaming/hsr-spine/bg-frame0.webp"
        alt=""
        className={`${STAGE_BOX_CLASS} ${settled ? "opacity-0" : "opacity-90"}`}
      />
      {/* Official HSR Spine 2D Background */}
      <div
        ref={containerRef}
        className={`${STAGE_BOX_CLASS} ${ready ? "opacity-90" : "opacity-0"}`}
      />
    </div>
  );
}

export function HsrSpineCharacter({ ready = false, settled = false, onFirstFrame }) {
  const wrapperRef = useRef(null);
  const containerRef = useRef(null);
  const clippedSlotsRef = useRef([]);
  const savedAlphasRef = useRef([]);

  useSpinePlayer(containerRef, {
    jsonUrl: "/gaming/hsr-spine/pc02_juese.json",
    atlasUrl: "/gaming/hsr-spine/pc02_juese.atlas",
    onFirstFrame,
    onSuccess: (player) => {
      clippedSlotsRef.current = CLIP_INSIDE_SLOT_RE
        ? player.skeleton.slots.filter((s) =>
            CLIP_INSIDE_SLOT_RE.test(s.data.name),
          )
        : [];
    },
    onUpdate: (player) => {
      if (clippedSlotsRef.current.length === 0) return;

      const gl = player.context?.gl;
      const canvas = player.canvas;
      const cardEl = wrapperRef.current?.parentElement;
      if (!gl || !canvas || !cardEl || canvas.height === 0) return;

      const canvasRect = canvas.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      if (canvasRect.height <= 0) return;

      const scaleY = canvas.height / canvasRect.height;
      // Split at card top border (+1px inside) in WebGL bottom-up pixels
      const splitY = Math.max(
        0,
        Math.min(
          canvas.height,
          Math.round((canvasRect.bottom - (cardRect.top + 1)) * scaleY),
        ),
      );

      // Pass 1: Inside the card [0, splitY) — draw FULL skeleton including back hair
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, 0, canvas.width, splitY);
      player.sceneRenderer.begin();
      player.sceneRenderer.drawSkeleton(player.skeleton, false);
      player.sceneRenderer.end();

      // Pass 2 setup: Above the card [splitY, canvas.height) — hide green-zone slots before built-in draw
      const slots = clippedSlotsRef.current;
      const saved = savedAlphasRef.current;
      saved.length = slots.length;
      for (let i = 0; i < slots.length; i++) {
        saved[i] = slots[i].color.a;
        slots[i].color.a = 0;
      }
      gl.scissor(0, splitY, canvas.width, canvas.height - splitY);
    },
    onDraw: (player) => {
      if (clippedSlotsRef.current.length === 0) return;

      const gl = player.context?.gl;
      if (gl) gl.disable(gl.SCISSOR_TEST);
      const slots = clippedSlotsRef.current;
      const saved = savedAlphasRef.current;
      for (let i = 0; i < slots.length; i++) {
        if (saved[i] !== undefined) slots[i].color.a = saved[i];
      }
    },
  });

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-40 sm:-top-64 bottom-0 overflow-hidden rounded-b-2xl z-10"
      style={{
        maskImage:
          "radial-gradient(ellipse 38% 22% at 22% 40%, rgba(0, 0, 0, 0.22) 25%, black 82%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 38% 22% at 22% 40%, rgba(0, 0, 0, 0.22) 25%, black 82%)",
      }}
    >
      {/* Static Frame-0 Character stays visible underneath until crossfade completes */}
      <img
        src="/gaming/hsr-spine/char-frame0.webp"
        alt=""
        className={`${STAGE_BOX_CLASS} ${settled ? "opacity-0" : "opacity-100"}`}
      />
      <div
        ref={containerRef}
        className={`${STAGE_BOX_CLASS} ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

export function HsrSpineHero() {
  const [bgReady, setBgReady] = useState(false);
  const [charReady, setCharReady] = useState(false);
  const [settled, setSettled] = useState(false);

  const handleBgReady = useCallback(() => setBgReady(true), []);
  const handleCharReady = useCallback(() => setCharReady(true), []);

  const bothReady = bgReady && charReady;

  useEffect(() => {
    if (!bothReady) return;
    const id = setTimeout(() => setSettled(true), 750);
    return () => clearTimeout(id);
  }, [bothReady]);

  return (
    <>
      <HsrSpineBackground
        ready={bothReady}
        settled={settled}
        onFirstFrame={handleBgReady}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-card/90 sm:from-card/70 via-card/55 sm:via-card/35 to-transparent"
      />
      <HsrSpineCharacter
        ready={bothReady}
        settled={settled}
        onFirstFrame={handleCharReady}
      />
    </>
  );
}
