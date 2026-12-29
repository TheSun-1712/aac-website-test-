import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import GarcyLogoParticleField from "@/components/garcy/GarcyLogoParticleField";

/**
 * HorizonSpecimenSpin
 * Architectural horizon centerpiece & compact scroll/hover-reactive 3D Particle Disintegration AAC Logo:
 * - Embeds the compact interactive GarcyLogoParticleField cleanly beside the active section/year wordmark (never obscuring it)
 * - Reacts to active light/dark theme so the gunmetal C stays crisp on dark stages and ink-sharp on light stages
 * - Displays solid triad-colored milestone pills & bold embossed telemetry indicators
 */
export default function HorizonSpecimenSpin({
  milestones = [], // [{ id, word, subtitle, count, accent }]
  activeIndex = 0,
  reducedMotion = false,
  onSelectMilestone,
}) {
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    const syncThemeMode = () => {
      if (typeof document === "undefined") return;
      setIsDarkMode(document.documentElement.dataset.theme !== "light");
    };
    syncThemeMode();
    window.addEventListener("aac:theme-change", syncThemeMode);
    return () => window.removeEventListener("aac:theme-change", syncThemeMode);
  }, []);

  const active = milestones[activeIndex] ||
    milestones[0] || {
      id: "all",
      word: "ARCHIVE",
      subtitle: "AAC COLLECTION",
      count: 0,
      accent: "var(--aac-primary)",
    };

  const accent = active.accent || "var(--aac-primary)";

  return (
    <div className="relative w-full h-[178px] sm:h-[200px] flex flex-col items-center justify-between overflow-hidden px-4 pt-2 pb-2 select-none">
      {/* Dual-Tone Horizon Atmospheric Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[185px] transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse 52% 88% at 45% 96%, color-mix(in srgb, ${accent} 24%, transparent) 0%, color-mix(in srgb, var(--aac-teal) 12%, transparent) 48%, transparent 80%)`,
        }}
      />

      {/* Horizon Silhouette Divider Line separating sky from inclined card road */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-[2px]"
        style={{
          background: `linear-gradient(90deg, transparent 4%, var(--aac-teal) 26%, ${accent} 52%, var(--aac-burgundy) 78%, transparent 96%)`,
          boxShadow: `0 0 22px 2px color-mix(in srgb, ${accent} 32%, transparent)`,
        }}
      />

      {/* Top Subtle Telemetry Subtitle Line */}
      <div className="relative z-10 w-full max-w-5xl flex items-center justify-between text-xs font-mono uppercase tracking-[0.14em] font-bold">
        <span className="aac-emboss-label" style={{ color: "var(--aac-text-secondary)" }}>
          {active.subtitle}
        </span>
        <span
          className="px-2.5 py-0.5 rounded-full text-[11.5px] font-mono font-bold shadow-sm"
          style={{
            background: `color-mix(in srgb, ${accent} 20%, var(--aac-surface))`,
            color: accent,
            border: `1px solid color-mix(in srgb, ${accent} 55%, transparent)`,
          }}
        >
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(Math.max(1, milestones.length)).padStart(2, "0")} · {active.count}{" "}
          {active.count === 1 ? "ITEM" : "ITEMS"}
        </span>
      </div>

      {/* Central Non-Overlapping Lockup: Compact 3D Particle AAC Model + Bold Section/Year Wordmark */}
      <div className="relative z-10 flex-1 w-full max-w-5xl flex items-center justify-center gap-4 sm:gap-7 px-2">
        {/* Compact Interactive Particle Disintegration AAC Model */}
        <div
          className="relative w-[112px] h-[56px] sm:w-[132px] sm:h-[64px] shrink-0 rounded-2xl border px-2 py-1 flex items-center justify-center shadow-lg transition-all hover:scale-[1.03]"
          style={{
            background: "color-mix(in srgb, var(--aac-surface) 92%, var(--aac-bg-elevated))",
            borderColor: "color-mix(in srgb, var(--aac-teal) 55%, var(--aac-border))",
            boxShadow:
              "inset 0 1px 0 color-mix(in srgb, var(--aac-text-primary) 12%, transparent), 0 10px 24px var(--aac-shadow-card)",
          }}
          title="Hover, click, or scroll to disintegrate AAC letters"
        >
          <GarcyLogoParticleField
            logoSrc="/images/aac-letters.jpg"
            reactToScroll
            darkBg={isDarkMode}
            className="w-full h-full"
          />
        </div>

        {/* Geometric Hairline Triad Divider */}
        <div
          aria-hidden="true"
          className="w-[3px] h-10 sm:h-12 rounded-full shrink-0"
          style={{
            background: `linear-gradient(180deg, var(--aac-teal) 0%, ${accent} 55%, var(--aac-burgundy) 100%)`,
          }}
        />

        {/* Crisp Unobstructed Section / Year Display Wordmark */}
        <div className="min-w-0 flex items-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${active.id}-${active.word}`}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 1.02 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="font-sans font-black uppercase tracking-[-0.035em] whitespace-nowrap leading-none truncate"
              style={{
                fontSize: "clamp(2rem, 4.6vw, 4rem)",
                color: accent,
                textShadow: isDarkMode
                  ? `0 4px 24px color-mix(in srgb, ${accent} 28%, transparent)`
                  : `0 1px 0 rgba(255,255,255,0.85)`,
              }}
            >
              {active.word}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Interactive Multi-Color Milestone Pills */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2 pb-0.5">
        {milestones.map((ms, idx) => {
          const isCurrent = idx === activeIndex;
          const msAccent = ms.accent || accent;
          return (
            <button
              key={ms.id}
              type="button"
              onClick={() => onSelectMilestone?.(idx, ms)}
              title={ms.word}
              className="group inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider font-bold border transition-all cursor-pointer shadow-sm"
              style={{
                background: isCurrent
                  ? msAccent
                  : `color-mix(in srgb, ${msAccent} 14%, var(--aac-surface))`,
                borderColor: msAccent,
                color: isCurrent ? "#FFFFFF" : "var(--aac-text-primary)",
              }}
            >
              <span
                className="w-2 h-2 rounded-full transition-transform group-hover:scale-125"
                style={{ background: isCurrent ? "#FFFFFF" : msAccent }}
              />
              <span className="hidden sm:inline max-w-[140px] truncate">{ms.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
