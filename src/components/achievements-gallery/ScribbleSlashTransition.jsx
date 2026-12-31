import React, { useEffect, useRef } from "react";

/**
 * ScribbleSlashTransition
 * Recreates the chaotic overlapping ink-line slash transition from the screencast:
 * - Rapidly fills viewport with diagonal & radial scribble strokes (~240ms)
 * - Invokes onMidpoint cleanly behind peak ink density (~240ms)
 * - Retracts/clears strokes to reveal the destination hall or 2D wall (~540ms total)
 */
export default function ScribbleSlashTransition({
  active = false,
  inkColor = "#111114",
  backdropTint = "rgba(235, 235, 238, 0.25)",
  onMidpoint,
  onComplete,
}) {
  const canvasRef = useRef(null);
  const cbRef = useRef({ onMidpoint, onComplete });
  cbRef.current = { onMidpoint, onComplete };

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;

    // Pre-generate 240 crossing chaotic ink slashes centered slightly outward
    const lines = Array.from({ length: 240 }, (_, i) => {
      const ang = Math.random() * Math.PI * 2;
      const spreadX = (Math.random() - 0.5) * w * 0.9;
      const spreadY = (Math.random() - 0.5) * h * 0.85;
      const cx = w * 0.5 + spreadX;
      const cy = h * 0.5 + spreadY;
      const halfLen = (0.28 + Math.random() * 0.65) * Math.max(w, h) * 0.55;
      return {
        x1: cx - Math.cos(ang) * halfLen,
        y1: cy - Math.sin(ang) * halfLen,
        x2: cx + Math.cos(ang) * halfLen,
        y2: cy + Math.sin(ang) * halfLen,
        width: 1.4 + Math.random() * 2.4,
        order: i / 240,
      };
    });

    const totalMs = 540;
    const midMs = 250;
    let midpointFired = false;
    const start = performance.now();
    let rafId = null;

    const frame = (now) => {
      const elapsed = now - start;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (elapsed >= midMs && !midpointFired) {
        midpointFired = true;
        cbRef.current.onMidpoint?.();
      }

      if (elapsed < midMs) {
        const t = elapsed / midMs;
        ctx.fillStyle = backdropTint;
        ctx.globalAlpha = t * 0.85;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = inkColor;
        ctx.lineCap = "round";
        const count = Math.floor(lines.length * Math.min(1, t * 1.15));
        for (let i = 0; i < count; i += 1) {
          const ln = lines[i];
          ctx.globalAlpha = 0.85;
          ctx.lineWidth = ln.width;
          ctx.beginPath();
          ctx.moveTo(ln.x1, ln.y1);
          ctx.lineTo(ln.x2, ln.y2);
          ctx.stroke();
        }
      } else {
        const tOut = Math.min(1, (elapsed - midMs) / (totalMs - midMs));
        const remainRatio = 1 - tOut;
        ctx.fillStyle = backdropTint;
        ctx.globalAlpha = remainRatio * 0.55;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = inkColor;
        ctx.lineCap = "round";
        const startIdx = Math.floor(lines.length * tOut);
        for (let i = startIdx; i < lines.length; i += 1) {
          const ln = lines[i];
          ctx.globalAlpha = remainRatio * 0.9;
          ctx.lineWidth = ln.width;
          ctx.beginPath();
          ctx.moveTo(ln.x1, ln.y1);
          ctx.lineTo(ln.x2, ln.y2);
          ctx.stroke();
        }
      }

      if (elapsed < totalMs) {
        rafId = requestAnimationFrame(frame);
      } else {
        cbRef.current.onComplete?.();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, inkColor, backdropTint]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[90] w-screen h-screen pointer-events-auto"
      aria-hidden="true"
    />
  );
}
