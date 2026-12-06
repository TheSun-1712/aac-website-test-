import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

// Lightweight local + pre-sized assets so route transitions never starve bandwidth
const TUNNEL_PHOTOS = [
  "/images/pic.webp",
  "/images/8.webp",
  "/images/AAC1.png",
  "/images/AAC2.png",
  "/images/AAC3.png",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
];

const imageCache = new Map();
let preloadStarted = false;

export function preloadTunnelPhotos() {
  if (typeof window === "undefined" || preloadStarted) return;
  preloadStarted = true;

  const startPreload = () => {
    TUNNEL_PHOTOS.forEach((src) => {
      if (imageCache.has(src)) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = src;
      imageCache.set(src, img);
    });
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(startPreload, { timeout: 2000 });
  } else {
    setTimeout(startPreload, 400);
  }
}

function drawCoverImage(ctx, img, dx, dy, dw, dh) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const targetRatio = dw / dh;
  const imgRatio = iw / ih;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;

  if (imgRatio > targetRatio) {
    sw = ih * targetRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sh = iw / targetRatio;
    sy = (ih - sh) * 0.5;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * GarcyHyperspaceLoader
 * Instant-mount, low-CPU transition screen that appears on frame 1 of navigation
 * and stays cleanly synchronized until the destination page mounts and paints.
 */
export default function GarcyHyperspaceLoader() {
  const canvasRef = useRef(null);

  useEffect(() => {
    preloadTunnelPhotos();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const RINGS = 4;
    const SLOTS_PER_RING = 6;
    const MAX_Z = 1400;
    const MIN_Z = 70;
    const Z_SPAN = MAX_Z - MIN_Z;
    const FOV = 480;
    let photoCursor = 0;

    const nextPhotoSrc = () => {
      const src = TUNNEL_PHOTOS[photoCursor % TUNNEL_PHOTOS.length];
      photoCursor += 1;
      return src;
    };

    const panels = [];
    for (let r = 0; r < RINGS; r++) {
      const baseZ = MIN_Z + (r / RINGS) * Z_SPAN;
      const ringTwist = (r % 2) * (Math.PI / SLOTS_PER_RING);
      for (let s = 0; s < SLOTS_PER_RING; s++) {
        const angle = (s / SLOTS_PER_RING) * Math.PI * 2 + ringTwist;
        panels.push({
          angle,
          z: baseZ + (s % 3) * 14,
          radiusScale: 0.94 + (s % 2) * 0.12,
          src: nextPhotoSrc(),
        });
      }
    }

    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min(now - lastTime, 48);
      lastTime = now;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const tunnelRadius = Math.max(w, h) * 0.48;

      // Warm architectural graphite backdrop matching the scheme
      ctx.fillStyle = "#242521";
      ctx.fillRect(0, 0, w, h);

      const speed = dt * 0.65;
      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        p.z -= speed;
        if (p.z <= MIN_Z) {
          p.z += Z_SPAN;
          p.src = nextPhotoSrc();
        }
      }

      panels.sort((a, b) => b.z - a.z);

      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        const perspective = FOV / p.z;
        const ringR = tunnelRadius * p.radiusScale * perspective;

        const px = cx + Math.cos(p.angle) * ringR;
        const py = cy + Math.sin(p.angle) * ringR;

        const cardW = 320 * perspective;
        const cardH = 210 * perspective;

        if (
          px + cardW < 0 ||
          px - cardW > w ||
          py + cardH < 0 ||
          py - cardH > h
        ) {
          continue;
        }

        const depthNorm = 1 - (p.z - MIN_Z) / Z_SPAN;
        const alpha = Math.min(0.85, Math.max(0.08, depthNorm * 1.1));

        ctx.globalAlpha = alpha;
        const x0 = px - cardW / 2;
        const y0 = py - cardH / 2;

        const img = imageCache.get(p.src);
        if (img && img.complete && img.naturalWidth > 0) {
          drawCoverImage(ctx, img, x0, y0, cardW, cardH);
        } else {
          ctx.fillStyle = "#36372F";
          ctx.fillRect(x0, y0, cardW, cardH);
        }

        ctx.strokeStyle = "rgba(233, 224, 207, 0.25)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x0, y0, cardW, cardH);
      }

      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="fixed inset-0 z-[999] flex items-center justify-center select-none pointer-events-auto overflow-hidden"
      style={{ background: "#242521" }}
      aria-live="polite"
      aria-busy="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div
        className="relative z-10 flex flex-col items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border"
        style={{
          background: "rgba(45, 46, 40, 0.94)",
          borderColor: "#535448",
          color: "#F0EDE3",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span
            className="w-2.5 h-2.5 rounded-full animate-pulse"
            style={{ background: "#B97858" }}
          />
          <p className="text-[11px] font-mono font-bold tracking-[0.22em] uppercase">
            LOADING // AAC
          </p>
        </div>
        <div className="w-40 h-1 rounded-full overflow-hidden" style={{ background: "#36372F" }}>
          <div
            className="h-full rounded-full animate-pulse"
            style={{ width: "68%", background: "linear-gradient(90deg, #B97858, #719889, #DDAF8D)" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
