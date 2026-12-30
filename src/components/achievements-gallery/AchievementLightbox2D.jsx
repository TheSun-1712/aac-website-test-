import React, { useEffect, useState } from "react";
import Link from "next/link";
import ScribbleCharacter from "./ScribbleCharacter";
import AdaptiveGalleryFrame from "./AdaptiveGalleryFrame";
import { formatAchievementDisplayDate } from "./galleryTheme";

/**
 * AchievementLightbox2D
 * Faithful recreation of the 2D Framed Lightbox from screencast frames f_018–f_029:
 * - Centered matte-black framed zoomed uncropped photography
 * - Animated SVG watercolor / ink-ripple displacement filter when stepping prev/next
 * - Top-left metadata stack (Title, Date, Category, Registry)
 * - Bottom-left full details stack (Description, Team/Tag, Dossier link)
 * - Centered Left/Right arrows + bottom-right idle scribble companion beside prompt + cursor
 */
export default function AchievementLightbox2D({
  exhibits = [],
  activeIdx = 0,
  theme,
  onChangeIdx,
  onClose,
  onOpenMenu,
}) {
  const [rippleScale, setRippleScale] = useState(0);
  const current = exhibits[activeIdx] || exhibits[0];
  const raw = current?.raw || {};

  // Trigger ink/watercolor displacement wave smoothly on image step
  useEffect(() => {
    setRippleScale(46);
    const t1 = setTimeout(() => setRippleScale(16), 110);
    const t2 = setTimeout(() => setRippleScale(0), 310);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [activeIdx]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (activeIdx > 0) onChangeIdx(activeIdx - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (activeIdx < exhibits.length - 1) onChangeIdx(activeIdx + 1);
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, exhibits.length, onChangeIdx, onClose]);

  if (!current) return null;

  const hasPrev = activeIdx > 0;
  const hasNext = activeIdx < exhibits.length - 1;
  const formattedDate = formatAchievementDisplayDate(raw.date || raw.year || current.yearLabel);
  const detailHref = raw.id || raw._id || raw.slug ? `/Achievements/${encodeURIComponent(raw.id || raw._id || raw.slug)}` : null;

  return (
    <div
      className="fixed inset-0 z-[70] overflow-hidden flex items-center justify-center p-4 sm:p-8 select-none"
      style={{
        background: theme.lightboxBg,
        color: theme.textPrimary,
      }}
    >
      {/* Inline SVG Turbulence + Displacement Filter for Ink-Ripple Morph */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter id="aac-ink-ripple">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.025"
              numOctaves="3"
              seed={activeIdx + 5}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={rippleScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Subtle Paper Grain Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: theme.grainOpacity,
          backgroundImage:
            "radial-gradient(rgba(128,128,128,0.45) 0.7px, transparent 0.7px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Top Right MENU Button */}
      <button
        type="button"
        onClick={onOpenMenu}
        className="fixed top-4 right-5 z-50 px-3.5 py-1.5 rounded-full font-sans text-xs sm:text-sm font-medium tracking-[0.16em] uppercase transition-all cursor-pointer hover:opacity-75"
        style={{
          color: theme.textPrimary,
          background: theme.hudBg,
          border: `1px solid ${theme.hudBorder}`,
          backdropFilter: "blur(10px)",
        }}
      >
        MENU
      </button>

      {/* Top Left Back-to-Room Pill */}
      <button
        type="button"
        onClick={onClose}
        className="fixed top-4 left-5 z-50 px-3.5 py-1.5 rounded-full border font-mono text-xs font-bold tracking-wider uppercase transition-all cursor-pointer hover:scale-[1.03]"
        style={{
          color: theme.textPrimary,
          background: theme.hudBg,
          borderColor: theme.hudBorder,
          backdropFilter: "blur(10px)",
        }}
      >
        &larr; Back to Room (ESC)
      </button>

      {/* Main Centered Exhibit Row: Left Metadata + Frame + Right Arrow */}
      <div className="relative z-10 w-full max-w-[1440px] flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10">
        {/* Top-Left Metadata Block (Placed directly left of the center frame as in f_018/f_024/f_029) */}
        <div className="w-full lg:w-[270px] flex flex-col justify-between lg:self-stretch py-2 lg:py-4 text-left order-2 lg:order-1">
          <div className="space-y-1.5">
            <h1
              className="font-sans font-extrabold text-xl sm:text-2xl leading-tight"
              style={{ color: theme.textPrimary }}
            >
              {current.title}
            </h1>
            {formattedDate && (
              <div className="font-sans text-sm font-medium" style={{ color: theme.textSecondary }}>
                {formattedDate}
              </div>
            )}
            {raw.category && (
              <div className="font-sans text-sm font-medium" style={{ color: theme.textSecondary }}>
                {raw.category}
              </div>
            )}
            {raw.registry && (
              <div className="font-sans text-xs font-semibold pt-0.5" style={{ color: theme.accent }}>
                {raw.registry}
              </div>
            )}
          </div>

          {/* Bottom-Left Details Stack (matching Sold / Year / Description corner placement) */}
          <div className="mt-6 lg:mt-auto space-y-2.5 text-left">
            {(raw.desc || raw.description) && (
              <p
                className="font-sans text-xs sm:text-sm leading-relaxed font-medium line-clamp-5"
                style={{ color: theme.textSecondary }}
              >
                {raw.desc || raw.description}
              </p>
            )}
            <div className="space-y-0.5 font-sans text-xs font-semibold" style={{ color: theme.textSecondary }}>
              {raw.tag && <div style={{ color: theme.accent }}>{raw.tag}</div>}
              <div>
                Item {String(activeIdx + 1).padStart(2, "0")} of{" "}
                {String(exhibits.length).padStart(2, "0")}
              </div>
            </div>
            {detailHref && (
              <div className="pt-1">
                <Link
                  href={detailHref}
                  className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider hover:underline"
                  style={{ color: theme.accent }}
                >
                  <span>Full Record</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Left Arrow Control */}
        <button
          type="button"
          onClick={() => hasPrev && onChangeIdx(activeIdx - 1)}
          disabled={!hasPrev}
          aria-label="Previous achievement"
          className="hidden lg:flex w-11 h-11 rounded-full items-center justify-center text-xl transition-all cursor-pointer disabled:opacity-20 order-2 hover:scale-110"
          style={{ color: theme.textPrimary }}
        >
          &larr;
        </button>

        {/* CENTER MUSEUM BEVEL FRAMED ZOOMED PHOTOGRAPH (Original full resolution, uncropped) */}
        <div className="order-1 lg:order-3">
          <AdaptiveGalleryFrame
            key={current.id}
            src={current.image}
            alt={current.title}
            theme={theme}
            highlighted
            showPlacard={false}
            isLightbox
            imgFilter={rippleScale > 0 ? "url(#aac-ink-ripple)" : "none"}
          />
        </div>

        {/* Right Arrow Control */}
        <button
          type="button"
          onClick={() => hasNext && onChangeIdx(activeIdx + 1)}
          disabled={!hasNext}
          aria-label="Next achievement"
          className="hidden lg:flex w-11 h-11 rounded-full items-center justify-center text-xl transition-all cursor-pointer disabled:opacity-20 order-4 hover:scale-110"
          style={{ color: theme.textPrimary }}
        >
          &rarr;
        </button>

        {/* Mobile Prev/Next Strip */}
        <div className="flex lg:hidden items-center justify-center gap-6 order-5">
          <button
            type="button"
            onClick={() => hasPrev && onChangeIdx(activeIdx - 1)}
            disabled={!hasPrev}
            className="px-4 py-2 rounded-full border font-mono text-xs font-bold disabled:opacity-25 cursor-pointer"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            &larr; Prev
          </button>
          <button
            type="button"
            onClick={() => hasNext && onChangeIdx(activeIdx + 1)}
            disabled={!hasNext}
            className="px-4 py-2 rounded-full border font-mono text-xs font-bold disabled:opacity-25 cursor-pointer"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            Next &rarr;
          </button>
        </div>
      </div>

      {/* Bottom-Right Idle Scribbly Companion + Prompt with Blinking Block Cursor */}
      <button
        type="button"
        onClick={onClose}
        className="fixed bottom-3 right-5 z-40 hidden sm:flex items-end gap-2 cursor-pointer group"
      >
        <div className="pb-3 flex items-center gap-1 font-sans text-xs font-semibold" style={{ color: theme.textSecondary }}>
          <span className="group-hover:underline">Back to gallery</span>
          <span
            className="inline-block w-2 h-3.5 animate-pulse"
            style={{ background: theme.textSecondary }}
          />
        </div>
        <ScribbleCharacter
          width={92}
          height={124}
          inkColor={theme.inkColor}
          secondaryInk={theme.inkSecondary}
          shadowColor={theme.inkShadow}
          isWalking={false}
          facingX={-1}
        />
      </button>
    </div>
  );
}
