import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

// Curated pool of all real AAC event, hackathon, award, lab & project photos
const RAW_TUNNEL_PHOTOS = [
  "https://res.cloudinary.com/aacgriet/image/upload/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/hii5cxqnnt9ekjikleyq.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/lvkx4w5x2uxolt150lmh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/fnrbjznpwfwttmdv3ufi.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730825550/AAC-web/news_events/opulence2023/xewna19isjw3rzcdmf5f.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/elfucxyscblhhnazhxcu.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730825380/AAC-web/news_events/opulence2023/gor2ysygdbqylqjgqybv.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/zdcnmfzelmh4u20wyr1x.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave2_z2ywmk.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave5_c7y3bg.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085801/AAC-web/news_events/conclave%20data%20analytics/dataconclave4_kmen6q.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave3_v0oibd.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/conclave%20data%20analytics/dataconclave1_vauoxi.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration7_gw5x8k.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration1_b2oyum.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration8_rmwzso.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration3_ndi6na.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085801/AAC-web/news_events/aac%20lab%20inaugural/inauguration2_qgnkgz.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085804/AAC-web/news_events/aac%20award/award4_sdipga.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award2_f2nfyb.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award3_z3pyxp.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award1_rpypyb.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar5_dqqcl6.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar4_dwaux4.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar2_fmf5un.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/Cyber/seminar3_i9q4eu.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/Cyber/seminar1_lz6zzy.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1667145729/AAC-web/news_events/expo2022/DSC_0020_r9zqem.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1667145730/AAC-web/news_events/expo2022/DSC_0569_d1dg8n.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0008_rrbc8y.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0462_kfsrq6.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/v1667145733/AAC-web/news_events/expo2022/DSC_0383_cqn39u.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
  "/images/pic.webp",
  "/images/8.webp",
];

// Inject lightweight Cloudinary sizing so all tunnel photos preload rapidly
const TUNNEL_PHOTOS = RAW_TUNNEL_PHOTOS.map((url) =>
  url.includes("/image/upload/v")
    ? url.replace("/image/upload/", "/image/upload/w_480,c_fill,q_auto,f_auto/")
    : url
);

// Module-level image cache so route transitions render photos immediately
const imageCache = new Map();
let preloadStarted = false;

export function preloadTunnelPhotos() {
  if (typeof window === "undefined" || preloadStarted) return;
  preloadStarted = true;

  TUNNEL_PHOTOS.forEach((src) => {
    if (imageCache.has(src)) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.src = src;
    imageCache.set(src, img);
  });
}

/**
 * Draw an image cropped like CSS `object-fit: cover` into (dx, dy, dw, dh).
 */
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
 * 60fps HTML5 Canvas 3D Zooming Photo Tunnel covered with all AAC event,
 * hackathon, lab, and award photos during Next.js route transitions.
 */
export default function GarcyHyperspaceLoader() {
  const canvasRef = useRef(null);

  useEffect(() => {
    preloadTunnelPhotos();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // 6 concentric depth rings x 8 radial wall panels = 48 photo panels in flight
    const RINGS = 6;
    const SLOTS_PER_RING = 8;
    const MAX_Z = 1560;
    const MIN_Z = 55;
    const Z_SPAN = MAX_Z - MIN_Z;
    const FOV = 520;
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
          z: baseZ + (Math.random() - 0.5) * 45,
          radiusScale: 0.92 + (s % 2) * 0.14,
          src: nextPhotoSrc(),
          tilt: (Math.random() - 0.5) * 0.08,
        });
      }
    }

    let lastTime = performance.now();

    const render = (now) => {
      const dt = Math.min(now - lastTime, 48);
      lastTime = now;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const tunnelRadius = Math.max(w, h) * 0.48;

      // Pure black tunnel void
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      // Advance panels rapidly toward the viewer
      const speed = dt * 0.72;
      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        p.z -= speed;
        if (p.z <= MIN_Z) {
          p.z += Z_SPAN;
          p.src = nextPhotoSrc();
        }
      }

      // Painter's algorithm: draw farthest panels first, closest last
      panels.sort((a, b) => b.z - a.z);

      for (let i = 0; i < panels.length; i++) {
        const p = panels[i];
        const perspective = FOV / p.z;
        const ringR = tunnelRadius * p.radiusScale * perspective;

        const px = cx + Math.cos(p.angle) * ringR;
        const py = cy + Math.sin(p.angle) * ringR;

        const cardW = 360 * perspective;
        const cardH = 240 * perspective;

        // Skip off-screen panels for fast rendering
        if (
          px + cardW < 0 ||
          px - cardW > w ||
          py + cardH < 0 ||
          py - cardH > h
        ) {
          continue;
        }

        // Smooth fade-in from the deep vanishing point, full clarity near camera
        const depthNorm = 1 - (p.z - MIN_Z) / Z_SPAN;
        const alpha = Math.min(1, Math.max(0.06, depthNorm * 1.25));

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.tilt);
        ctx.globalAlpha = alpha;

        const x0 = -cardW / 2;
        const y0 = -cardH / 2;

        const img = imageCache.get(p.src);
        if (img && img.complete && img.naturalWidth > 0) {
          drawCoverImage(ctx, img, x0, y0, cardW, cardH);
        } else {
          ctx.fillStyle = "#111318";
          ctx.fillRect(x0, y0, cardW, cardH);
        }

        // Subtle crisp frame around each photo panel
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.18 * alpha})`;
        ctx.lineWidth = Math.max(1, 1.5 * perspective);
        ctx.strokeRect(x0, y0, cardW, cardH);
        ctx.restore();
      }

      // Deep vanishing-point radial vignette at the center
      const vignette = ctx.createRadialGradient(
        cx,
        cy,
        12,
        cx,
        cy,
        Math.min(w, h) * 0.42
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0.92)");
      vignette.addColorStop(0.45, "rgba(0, 0, 0, 0.35)");
      vignette.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[999] bg-black flex items-center justify-center select-none pointer-events-auto overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10 flex flex-col items-center gap-2.5 px-5 py-3 rounded-full bg-black/75 backdrop-blur-md border border-white/15 shadow-2xl">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#E5A93C] shadow-[0_0_12px_#E5A93C] animate-pulse" />
          <p className="text-white/90 text-[10.5px] font-mono tracking-[0.26em] uppercase">
            LOADING // AAC
          </p>
        </div>
      </div>
    </motion.div>
  );
}
