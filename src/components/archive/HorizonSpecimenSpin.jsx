import React from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * HorizonSpecimenSpin
 * Architectural horizon centerpiece & scroll-reactive AAC Club Logo emblem:
 * - Features the official AAC crest (/images/AAC3.png) seated cleanly inside a
 *   translucent bronze/graphite medallion with an orbital ring driven smoothly by scroll
 * - Always keeps the club logo upright and readable (no crossed/distorted 3D box meshes)
 * - Swaps giant horizon typography, milestone counters, and atmospheric accent glow per bay
 */
export default function HorizonSpecimenSpin({
  milestones = [], // [{ id, word, subtitle, count, accent }]
  activeIndex = 0,
  spinDeg = 0,
  velocityTiltDeg = 0,
  reducedMotion = false,
  onSelectMilestone,
}) {
  const active = milestones[activeIndex] ||
    milestones[0] || {
      id: "all",
      word: "ARCHIVE",
      subtitle: "AAC COLLECTION",
      count: 0,
      accent: "#B97858",
    };

  const accent = active.accent || "#B97858";
  const clampedTilt = Math.max(-7, Math.min(7, velocityTiltDeg));
  const gentleYawDeg = reducedMotion
    ? 0
    : Math.sin((spinDeg * Math.PI) / 180) * 16;

  return (
    <div className="relative w-full h-[185px] sm:h-[215px] flex flex-col items-center justify-between overflow-hidden px-4 pt-2 pb-1.5 select-none">
      {/* Horizon Dusk/Solar Halo Behind Emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[195px] transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse 46% 85% at 50% 96%, ${accent}38 0%, ${accent}14 48%, transparent 78%)`,
        }}
      />

      {/* Horizon Silhouette Glow Line separating sky from inclined card road */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent 5%, ${accent}66 35%, ${accent} 50%, ${accent}66 65%, transparent 95%)`,
          boxShadow: `0 0 22px 2px ${accent}55`,
        }}
      />

      {/* Giant Swapping Architectural Wordmark Behind Club Emblem */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${active.id}-${active.word}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -24, scale: 1.03 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="font-sans font-black uppercase tracking-[-0.04em] whitespace-nowrap text-center leading-none"
            style={{
              fontSize: "clamp(2.8rem, 8.2vw, 6.4rem)",
              color: accent,
              opacity: 0.16,
              textShadow: `0 0 48px ${accent}40`,
            }}
          >
            {active.word}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Top Subtle Telemetry Subtitle Line */}
      <div className="relative z-10 w-full max-w-5xl flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em]">
        <span style={{ color: "rgba(240, 237, 227, 0.62)" }}>
          {active.subtitle}
        </span>
        <span style={{ color: accent }} className="font-semibold">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(Math.max(1, milestones.length)).padStart(2, "0")} · {active.count}{" "}
          {active.count === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>

      {/* Central Crisp AAC Club Logo Medallion (gentle scroll-reactive shimmer + orbiting ring) */}
      <div
        className="relative z-10 flex-1 flex items-center justify-center"
        style={{ perspective: "900px" }}
      >
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center transition-transform duration-150 ease-out"
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `rotateX(4deg) rotateZ(${clampedTilt.toFixed(2)}deg) rotateY(${gentleYawDeg.toFixed(1)}deg)`,
                  transformStyle: "preserve-3d",
                }
          }
        >
          {/* Orbiting Outer Calibration Ring Driven by Scroll */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-dashed"
            style={{
              transform: reducedMotion ? undefined : `rotate(${spinDeg.toFixed(1)}deg)`,
              borderColor: `${accent}88`,
            }}
          />

          {/* Medallion Disc */}
          <div
            className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 flex items-center justify-center backdrop-blur-md shadow-2xl"
            style={{
              background:
                "radial-gradient(circle at 35% 30%, rgba(58, 59, 50, 0.94), rgba(24, 25, 21, 0.96))",
              borderColor: accent,
              boxShadow: `0 12px 30px rgba(0, 0, 0, 0.6), inset 0 0 22px ${accent}2E`,
            }}
          >
            <img
              src="/images/AAC3.png"
              alt="Advanced Academic Center Logo"
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain pointer-events-none select-none"
              style={{
                filter: "drop-shadow(0 2px 10px rgba(240, 237, 227, 0.25))",
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Interactive Milestone Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 pb-0.5">
        {milestones.map((ms, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={ms.id}
              type="button"
              onClick={() => onSelectMilestone?.(idx, ms)}
              title={ms.word}
              className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer backdrop-blur-md"
              style={{
                background: isCurrent
                  ? `${ms.accent || accent}30`
                  : "rgba(36, 37, 33, 0.78)",
                borderColor: isCurrent
                  ? ms.accent || accent
                  : "rgba(240, 237, 227, 0.16)",
                color: isCurrent ? "#F0EDE3" : "#C9C4B8",
              }}
            >
              <span
                className="w-2 h-2 rounded-full transition-transform group-hover:scale-125"
                style={{ background: ms.accent || accent }}
              />
              <span className="hidden sm:inline max-w-[125px] truncate">{ms.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
