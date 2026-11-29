import React, { useEffect, useRef } from "react";

/**
 * GarcyLogoParticleField
 * True-color 3D Particle Disintegration & Reassembly Club Logo.
 * - Samples the actual RGB colors of /images/logo.png
 * - Projects (x, y, z) particles with 3D perspective
 * - Disintegrates outward in 3D space with curl turbulence on hover, click, or scroll
 * - Reassembles smoothly via spring physics
 */
export default function GarcyLogoParticleField({
  logoSrc = "/images/aac-letters.jpg",
  reactToScroll = false,
  darkBg = false,
  className = "",
  style = {},
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let particles = [];
    const mouse = { x: -9999, y: -9999, active: false };
    let burstEnergy = 0;
    let lastScrollY = typeof window !== "undefined" ? window.scrollY || 0 : 0;
    // Ultra-high-density aspect-matched sampling grid (~7,000 points) for crisp idle "AAC" letters
    const SAMPLE_W = 400;
    const SAMPLE_H = 176;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth || 180;
      const h = parent.clientHeight || 180;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layoutTargets(w, h);
    };

    let rawSamples = [];
    const layoutTargets = (w, h) => {
      if (rawSamples.length === 0) return;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min((w * 0.92) / SAMPLE_W, (h * 0.88) / SAMPLE_H);

      if (particles.length !== rawSamples.length) {
        particles = rawSamples.map((pt) => {
          const tx = cx + (pt.x - SAMPLE_W / 2) * scale;
          const ty = cy + (pt.y - SAMPLE_H / 2) * scale;
          return {
            rx: pt.x,
            ry: pt.y,
            tx,
            ty,
            tz: 0,
            x: tx + (Math.random() - 0.5) * 90,
            y: ty + (Math.random() - 0.5) * 90,
            z: (Math.random() - 0.5) * 140,
            vx: 0,
            vy: 0,
            vz: 0,
            r: pt.r,
            g: pt.g,
            b: pt.b,
            a: pt.a,
            size: pt.size,
            phase: Math.random() * Math.PI * 2,
          };
        });
      } else {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.tx = cx + (p.rx - SAMPLE_W / 2) * scale;
          p.ty = cy + (p.ry - SAMPLE_H / 2) * scale;
        }
      }
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = logoSrc;
    img.onload = () => {
      const off = document.createElement("canvas");
      off.width = SAMPLE_W;
      off.height = SAMPLE_H;
      const oCtx = off.getContext("2d");

      // Crop strictly to the "AAC" letters in /images/aac-letters.jpg (excluding "ADVANCED ACADEMIC CENTER")
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const sx = 0;
      const sy = ih * 0.235;
      const sw = iw;
      const sh = ih * 0.44;

      oCtx.drawImage(img, sx, sy, sw, sh, 0, 0, SAMPLE_W, SAMPLE_H);
      const data = oCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;

      const samples = [];
      const step = 2;
      for (let y = 0; y < SAMPLE_H; y += step) {
        for (let x = 0; x < SAMPLE_W; x += step) {
          const idx = (y * SAMPLE_W + x) * 4;
          let r = data[idx];
          let g = data[idx + 1];
          let b = data[idx + 2];
          const a = data[idx + 3];

          // Skip transparent or white/near-white background pixels
          const isWhiteBg = r > 218 && g > 218 && b > 218;
          if (a > 60 && !isWhiteBg) {
            // Keep black magnet C legible on dark backgrounds while preserving its dark charcoal tone
            if (darkBg && r < 55 && g < 55 && b < 55) {
              r += 48;
              g += 54;
              b += 66;
            }
            samples.push({
              x,
              y,
              r,
              g,
              b,
              a: Math.min(1, a / 255),
              size: a > 200 ? 1.15 : 0.9,
            });
          }
        }
      }
      rawSamples = samples;
      resize();
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active =
        mouse.x >= 0 &&
        mouse.x <= rect.width &&
        mouse.y >= 0 &&
        mouse.y <= rect.height;
    };

    const onPointerLeave = () => {
      mouse.active = false;
    };

    const onClick = (e) => {
      e.stopPropagation();
      burstEnergy = 24;
    };

    const onScroll = () => {
      if (!reactToScroll) return;
      const y = window.scrollY || 0;
      const dy = Math.abs(y - lastScrollY);
      lastScrollY = y;
      burstEnergy = Math.min(20, burstEnergy + dy * 0.16);
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    window.addEventListener("resize", resize);
    if (reactToScroll) window.addEventListener("scroll", onScroll, { passive: true });

    let t = 0;
    const FOV = 380;

    const render = () => {
      t += 0.022;
      burstEnergy *= 0.9;
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 180;
      const h = parent ? parent.clientHeight : 180;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Subtle 3D harmonic breathing (kept tight so the idle letters stay razor-sharp)
        const bx = p.tx + Math.sin(t + p.phase) * 0.45;
        const by = p.ty + Math.cos(t * 0.9 + p.phase) * 0.45;
        const bz = Math.sin(t * 0.7 + p.phase) * 1.5;

        p.vx += (bx - p.x) * 0.085;
        p.vy += (by - p.y) * 0.085;
        p.vz += (bz - p.z) * 0.085;

        // 3D pointer disintegration + curl turbulence
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          const radius = Math.min(w, h) * 0.42;
          if (distSq < radius * radius && distSq > 0.5) {
            const dist = Math.sqrt(distSq);
            const force = ((radius - dist) / radius) * 5.4;
            p.vx += (dx / dist) * force - (dy / dist) * force * 0.45;
            p.vy += (dy / dist) * force + (dx / dist) * force * 0.45;
            p.vz += (Math.sin(p.phase + t * 2) * 0.8 + 0.4) * force * 3.2;
          }
        }

        // Click / scroll 3D radial burst
        if (burstEnergy > 0.4) {
          const dx = p.x - cx;
          const dy = p.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          p.vx += (dx / dist) * burstEnergy * 0.45 + Math.sin(p.phase + t) * burstEnergy * 0.16;
          p.vy += (dy / dist) * burstEnergy * 0.45 + Math.cos(p.phase + t) * burstEnergy * 0.16;
          p.vz += Math.sin(p.phase * 3 + t) * burstEnergy * 1.4;
        }

        p.vx *= 0.82;
        p.vy *= 0.82;
        p.vz *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // 3D perspective projection around center
        const depthScale = Math.max(0.25, FOV / (FOV + p.z));
        const px = cx + (p.x - cx) * depthScale;
        const py = cy + (p.y - cy) * depthScale;
        const radius = Math.max(0.7, p.size * depthScale);

        ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.a})`;
        ctx.fillRect(px - radius * 0.5, py - radius * 0.5, radius * 1.45, radius * 1.45);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("resize", resize);
      if (reactToScroll) window.removeEventListener("scroll", onScroll);
    };
  }, [logoSrc, reactToScroll, darkBg]);

  return (
    <canvas
      ref={canvasRef}
      title="Hover or click to disintegrate AAC logo"
      className={className}
      style={{
        display: "block",
        cursor: "pointer",
        ...style,
      }}
    />
  );
}
