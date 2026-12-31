import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaExternalLinkAlt,
  FaGithub,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

/**
 * Garcy3DZoomGallery
 * Recreates the authentic 3D Z-axis camera fly-through from the reference video:
 * - Only photos fly and scale smoothly through 3D space (no double-exposed text clutter).
 * - The active description dossier sits cleanly beside the 3D tunnel, updating with fluid crossfade.
 * - Buttery-smooth continuous scrolling with inertia, drag, keyboard arrows, and step buttons.
 */
export default function Garcy3DZoomGallery({
  items = [],
  category = "events", // "events" | "news" | "achievements"
}) {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const wheelTimeout = useRef(null);
  const dragStartY = useRef(0);
  const isDragging = useRef(false);
  const wakeRef = useRef(null);

  // Clamp target progress if items change
  useEffect(() => {
    if (targetProgress.current >= items.length) {
      targetProgress.current = Math.max(0, items.length - 1);
      wakeRef.current?.();
    }
  }, [items.length]);

  // On-demand spring loop: sleeps cleanly when scroll/drag settles instead of burning 60fps idle
  useEffect(() => {
    let animId = null;
    const update = () => {
      const diff = targetProgress.current - currentProgress.current;
      if (Math.abs(diff) > 0.0005) {
        currentProgress.current += diff * 0.11;
        setScrollProgress(currentProgress.current);
        animId = requestAnimationFrame(update);
      } else {
        if (currentProgress.current !== targetProgress.current) {
          currentProgress.current = targetProgress.current;
          setScrollProgress(targetProgress.current);
        }
        animId = null;
      }
    };
    const wake = () => {
      if (!animId) animId = requestAnimationFrame(update);
    };
    wakeRef.current = wake;
    wake();
    return () => {
      if (animId) cancelAnimationFrame(animId);
      wakeRef.current = null;
    };
  }, [items.length]);

  // Non-passive wheel listener attached to container to prevent page scroll jitter while zooming
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY * 0.0018;
      targetProgress.current = Math.max(
        0,
        Math.min(items.length - 1, targetProgress.current + delta)
      );
      wakeRef.current?.();

      clearTimeout(wheelTimeout.current);
      wheelTimeout.current = setTimeout(() => {
        targetProgress.current = Math.round(targetProgress.current);
        wakeRef.current?.();
      }, 200);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [items.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        targetProgress.current = Math.min(items.length - 1, Math.round(targetProgress.current) + 1);
        wakeRef.current?.();
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        targetProgress.current = Math.max(0, Math.round(targetProgress.current) - 1);
        wakeRef.current?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [items.length]);

  // Touch and drag interactions
  const handleTouchStart = (e) => {
    dragStartY.current = e.touches ? e.touches[0].clientY : e.clientY;
    isDragging.current = true;
  };

  const handleTouchMove = (e) => {
    if (!isDragging.current) return;
    const currentY = e.touches ? e.touches[0].clientY : e.clientY;
    const diff = (dragStartY.current - currentY) * 0.004;
    targetProgress.current = Math.max(
      0,
      Math.min(items.length - 1, targetProgress.current + diff)
    );
    dragStartY.current = currentY;
    wakeRef.current?.();
  };

  const handleTouchEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    targetProgress.current = Math.round(targetProgress.current);
    wakeRef.current?.();
  };

  const handleStep = (direction) => {
    const next = Math.round(targetProgress.current) + direction;
    targetProgress.current = Math.max(0, Math.min(items.length - 1, next));
    wakeRef.current?.();
  };

  const activeIndex = Math.max(
    0,
    Math.min(items.length - 1, Math.round(scrollProgress))
  );
  const activeItem = items[activeIndex] || items[0];

  if (!items || items.length === 0) {
    return (
      <div className="w-full py-20 text-center text-[var(--aac-text-secondary)] font-sans text-sm font-medium">
        No entries available.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseMove={handleTouchMove}
      onMouseUp={handleTouchEnd}
      className="relative w-full max-w-7xl mx-auto select-none flex flex-col justify-between"
    >
      {/* ====================================================================
          MAIN STAGE: 3D ZOOM IMAGE TUNNEL (LEFT) + CLEAN DESCRIPTION (RIGHT)
          ==================================================================== */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center min-h-[520px] lg:min-h-[580px]">
        
        {/* ------------------------------------------------------------------
            LEFT: 3D CAMERA ZOOM VIEWPORT (IMAGES ONLY - SMOOTH & DIRECT)
            ------------------------------------------------------------------ */}
        <div
          className="lg:col-span-7 relative w-full h-[360px] sm:h-[440px] lg:h-[540px] rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--aac-border)] bg-[var(--aac-surface)] shadow-2xl flex items-center justify-center cursor-grab active:cursor-grabbing"
          style={{ perspective: "1000px" }}
        >
          {items.map((item, idx) => {
            const rel = idx - scrollProgress;

            // Only render items within visible 3D horizon
            if (rel < -1.2 || rel > 3.0) return null;

            // Authentic 3D fly-through physics from reference video:
            // 1. Z-Depth: approaching items travel along Z-axis toward user
            const z = rel * -480;

            // 2. Scale: smooth zoom forward into camera as rel approaches 0 and passes
            const scale = rel <= 0 ? 1 + -rel * 1.35 : Math.max(0.35, 1 - rel * 0.28);

            // 3. Opacity: Crisp 1.0 at focal point; fades out smoothly as it zooms past
            let opacity = 1;
            if (rel > 0) {
              opacity = Math.max(0.15, 1 - rel * 0.32);
            } else {
              opacity = Math.max(0, 1 - -rel * 1.35);
            }

            const resolvedImg = resolveItemImage(
              item.mainImageUrl || item.image || item.img,
              category,
              idx
            );

            return (
              <div
                key={item.id || item._id || idx}
                style={{
                  position: "absolute",
                  inset: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `translate3d(0px, 0px, ${z}px) scale(${scale})`,
                  opacity: opacity,
                  zIndex: Math.round(100 - rel * 10),
                  pointerEvents: "none",
                  willChange: "transform, opacity",
                }}
              >
                <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[var(--aac-border)] bg-[var(--aac-bg-elevated)] shadow-2xl flex items-center justify-center">
                  <img
                    src={resolvedImg}
                    alt={item.title || "Club Event"}
                    className="w-full h-full object-contain select-none"
                    onError={(e) => {
                      e.currentTarget.src = "/images/pic.webp";
                    }}
                  />
                  {/* Subtle dark bottom vignette */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090C]/70 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            );
          })}
        </div>

        {/* ------------------------------------------------------------------
            RIGHT: CRISP, CLEAN DESCRIPTION DOSSIER (NO OVERLAPPING TEXT)
            ------------------------------------------------------------------ */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6 text-left p-2 sm:p-4">
          {activeItem && (
            <div className="space-y-5 animate-fadeIn">
              {/* Category & Date Line */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[var(--aac-burgundy)] text-white text-xs font-mono font-bold uppercase tracking-wider shadow-sm">
                  {activeItem.category || activeItem.categories || activeItem.type || "Event"}
                </span>

                <span className="px-2.5 py-0.5 rounded-full bg-[color-mix(in_srgb,var(--aac-teal)_18%,var(--aac-surface))] border border-[var(--aac-teal)] text-xs text-[var(--aac-text-primary)] flex items-center gap-1.5 font-mono font-bold">
                  <FaCalendarAlt className="text-[var(--aac-teal)] text-xs" />
                  <span>
                    {activeItem.date ||
                      (activeItem.publishedAt
                        ? new Date(activeItem.publishedAt).toLocaleDateString()
                        : "2024–2025")}
                  </span>
                </span>
              </div>

              {/* Event Title */}
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[var(--aac-text-primary)] font-sans tracking-tight leading-snug">
                {activeItem.title || activeItem.event}
              </h2>

              {/* Venue / Location */}
              {(activeItem.location || activeItem.venue || activeItem.registry) && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[var(--aac-text-secondary)]">
                  <FaMapMarkerAlt className="text-[var(--aac-primary)] text-xs flex-shrink-0" />
                  <span className="text-[var(--aac-text-primary)] font-bold">
                    {activeItem.location || activeItem.venue || activeItem.registry}
                  </span>
                </div>
              )}

              {/* Full Event Narrative Description */}
              <div className="bg-[var(--aac-surface)] border border-[var(--aac-border)] p-5 sm:p-6 rounded-2xl text-sm font-medium text-[var(--aac-text-primary)] leading-relaxed font-sans shadow-lg">
                <p>
                  {activeItem.description ||
                    activeItem.content ||
                    activeItem.detailedDescription ||
                    activeItem.desc ||
                    "Official event hosted by the Advanced Academic Center."}
                </p>

                {activeItem.participants && (
                  <div className="mt-3 pt-3 border-t border-[var(--aac-border)] text-xs text-[var(--aac-teal)] font-mono font-bold">
                    Delegation: <span className="text-[var(--aac-text-primary)] font-semibold">{activeItem.participants}</span>
                  </div>
                )}
              </div>

              {/* Primary Call to Action Button */}
              <div className="pt-2 flex items-center gap-3">
                {activeItem.path || activeItem.link || activeItem.ctaLink ? (
                  <Link
                    href={activeItem.path || activeItem.link || activeItem.ctaLink || "#"}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--aac-primary)] hover:bg-[var(--aac-primary-hover)] text-[var(--aac-primary-contrast)] text-xs font-bold uppercase tracking-wider transition-all shadow-[0_0_15px_color-mix(in_srgb,var(--aac-primary)_35%,transparent)] cursor-pointer"
                  >
                    <span>{activeItem.ctaText || "Explore Details"}</span>
                    <FaExternalLinkAlt className="text-xs" />
                  </Link>
                ) : null}

                {activeItem.githubRepo && (
                  <a
                    href={activeItem.githubRepo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-[var(--aac-surface)] border border-[var(--aac-border)] hover:border-[var(--aac-teal)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-teal)] flex items-center justify-center transition-all cursor-pointer"
                    title="GitHub Repository"
                  >
                    <FaGithub className="text-base" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ====================================================================
          CLEAN BOTTOM NAVIGATION CONTROLS (Prev / Next & Item Title)
          ==================================================================== */}
      <div className="mt-8 pt-4 border-t border-[var(--aac-border)] flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-[var(--aac-text-secondary)]">
        {/* Left & Right Step Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={activeIndex <= 0}
            className="w-9 h-9 rounded-xl bg-[var(--aac-surface)] border border-[var(--aac-border)] text-[var(--aac-text-primary)] hover:text-[var(--aac-primary)] hover:border-[var(--aac-primary)] disabled:opacity-30 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Previous"
          >
            <FaChevronLeft className="text-xs" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={activeIndex >= items.length - 1}
            className="w-9 h-9 rounded-xl bg-[var(--aac-surface)] border border-[var(--aac-border)] text-[var(--aac-text-primary)] hover:text-[var(--aac-primary)] hover:border-[var(--aac-primary)] disabled:opacity-30 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Next"
          >
            <FaChevronRight className="text-xs" />
          </button>
          <span className="ml-2 font-mono text-xs text-[var(--aac-primary)] font-bold">
            {activeIndex + 1} / {items.length}
          </span>
        </div>

        {/* Center Current Title */}
        <div className="text-center font-sans font-bold text-[var(--aac-text-primary)] text-sm truncate max-w-sm sm:max-w-md">
          {activeItem?.title || activeItem?.event}
        </div>

        {/* Step Dots */}
        <div className="flex items-center gap-1.5">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                targetProgress.current = i;
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                activeIndex === i
                  ? "w-6 bg-[var(--aac-primary)]"
                  : "w-2 bg-[var(--aac-border)] hover:bg-[var(--aac-text-secondary)]"
              }`}
              aria-label={`Jump to ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
