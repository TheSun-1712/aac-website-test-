import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";

/**
 * GarcyHyperspaceLoader
 * 60fps HTML5 Canvas Gold & Ivory Hyperspace Star-Streak Tunnel
 * rendered during Next.js route transitions.
 */
export default function GarcyHyperspaceLoader() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const STAR_COUNT = 160;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 2000,
      z: Math.random() * 1400 + 100,
      pz: 1400,
      gold: Math.random() > 0.35,
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.fillStyle = "rgba(8, 9, 12, 0.35)";
      ctx.fillRect(0, 0, w, h);

      // Subtle central warp glow
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 240);
      glow.addColorStop(0, "rgba(229, 169, 60, 0.28)");
      glow.addColorStop(1, "rgba(8, 9, 12, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.pz = s.z;
        s.z -= 48;

        if (s.z <= 10) {
          s.x = (Math.random() - 0.5) * 2000;
          s.y = (Math.random() - 0.5) * 2000;
          s.z = 1400;
          s.pz = 1400;
        }

        const sx = cx + (s.x / s.z) * 420;
        const sy = cy + (s.y / s.z) * 420;
        const px = cx + (s.x / s.pz) * 420;
        const py = cy + (s.y / s.pz) * 420;

        const alpha = Math.min(1, (1400 - s.z) / 900);
        ctx.strokeStyle = s.gold
          ? `rgba(229, 169, 60, ${alpha})`
          : `rgba(250, 246, 237, ${alpha * 0.85})`;
        ctx.lineWidth = Math.max(0.8, (1 - s.z / 1400) * 2.8);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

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
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[999] bg-[#08090C] flex items-center justify-center select-none pointer-events-auto"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      <div className="relative z-10 flex flex-col items-center gap-3 px-6 py-4 rounded-2xl bg-[#08090C]/70 backdrop-blur-md border border-[#E5A93C]/30 shadow-2xl">
        <div className="w-3 h-3 rounded-full bg-[#E5A93C] shadow-[0_0_18px_#E5A93C] animate-pulse" />
        <p className="text-[#FAF6ED] text-[11px] font-mono tracking-[0.25em] uppercase">
          WARPING NODE // AAC
        </p>
      </div>
    </motion.div>
  );
}
