import React, { useEffect, useRef, useState } from "react";
import ScribbleCharacter from "./ScribbleCharacter";
import AdaptiveGalleryFrame from "./AdaptiveGalleryFrame";

/**
 * AchievementsWall2D
 * Recreates the horizontal side-scrolling orthographic 2D Gallery Wall from frame f_012:
 * - Upper & lower staggered matte-black frames along a continuous wall
 * - Left "Gallery ↙" + "← 3D Hall" entry portal cue
 * - Reflective floor strip with hotspot oval circles + walking scribble figure + footprints
 */
export default function AchievementsWall2D({
  yearLabel = "2026",
  exhibits = [],
  availableYears = [],
  theme,
  paused = false,
  onInspectExhibit,
  onSelectYear,
  onBackToYears,
}) {
  const spacingX = 310;
  const startOffsetX = 430;
  const exhibitsCount = exhibits.length;
  const otherYears = availableYears.filter((yr) => yr !== yearLabel);
  const hasSignpost = otherYears.length > 0 && typeof onSelectYear === "function";
  const signpostX = startOffsetX + Math.max(0, exhibitsCount - 1) * spacingX + (hasSignpost ? 340 : 0);
  const wallTotalWidth = Math.max(1440, signpostX + (hasSignpost ? 320 : 260));

  const charXRef = useRef(150);
  const headingRef = useRef(Math.PI * 0.5);
  const targetXRef = useRef(null);
  const keysRef = useRef({ left: false, right: false });
  const stepDistRef = useRef(0);
  const footprintsRef = useRef([]);

  const [viewState, setViewState] = useState({
    charX: 150,
    scrollX: 0,
    isWalking: false,
    headingAngle: Math.PI * 0.5,
    speedRatio: 0,
    activeIdx: -1,
    footprints: [],
  });
  const [hoveredIdx, setHoveredIdx] = useState(-1);

  useEffect(() => {
    charXRef.current = 150;
    headingRef.current = Math.PI * 0.5;
    targetXRef.current = null;
    footprintsRef.current = [];
  }, [yearLabel, exhibits.length]);

  const findNearest = (cx) => {
    let best = -1;
    let bestDist = 110;
    for (let i = 0; i < exhibits.length; i += 1) {
      const fx = startOffsetX + i * spacingX;
      const d = Math.abs(cx - fx);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  };

  useEffect(() => {
    if (paused) {
      keysRef.current = { left: false, right: false };
      return undefined;
    }

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        targetXRef.current = null;
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        targetXRef.current = null;
        keysRef.current.right = true;
      } else if (e.key === "Enter") {
        const nearest = findNearest(charXRef.current);
        if (nearest !== -1 && exhibits[nearest]) {
          e.preventDefault();
          onInspectExhibit?.(exhibits[nearest], nearest);
        } else if (charXRef.current < 190) {
          onBackToYears?.();
        }
      }
    };

    const onKeyUp = (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keysRef.current.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keysRef.current.right = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  // Mouse wheel horizontal glide
  const handleWheel = (e) => {
    if (paused) return;
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    charXRef.current = Math.max(
      85,
      Math.min(wallTotalWidth - 180, charXRef.current + delta * 0.55)
    );
  };

  useEffect(() => {
    if (paused) return undefined;
    let rafId = null;
    let lastTs = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      let dir = 0;
      if (keysRef.current.left) dir -= 1;
      if (keysRef.current.right) dir += 1;

      if (dir === 0 && targetXRef.current) {
        const dx = targetXRef.current.x - charXRef.current;
        if (Math.abs(dx) > 10) {
          dir = dx > 0 ? 1 : -1;
        } else {
          const cb = targetXRef.current.onArrive;
          targetXRef.current = null;
          cb?.();
        }
      }

      const isWalking = dir !== 0;
      const speedRatio = isWalking ? 1 : 0;

      if (isWalking) {
        const desiredHeading = dir >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        const hDiff = Math.atan2(
          Math.sin(desiredHeading - headingRef.current),
          Math.cos(desiredHeading - headingRef.current)
        );
        headingRef.current += hDiff * (1 - Math.exp(-18 * dt));

        const prev = charXRef.current;
        charXRef.current = Math.max(85, Math.min(wallTotalWidth - 180, prev + dir * 360 * dt));
        stepDistRef.current += Math.abs(charXRef.current - prev);
        if (stepDistRef.current >= 42) {
          stepDistRef.current = 0;
          footprintsRef.current.push({
            id: `${now}-${Math.random()}`,
            x: charXRef.current,
            dir: dir >= 0 ? 1 : -1,
            born: now,
          });
          if (footprintsRef.current.length > 20) footprintsRef.current.shift();
        }
      }

      if (footprintsRef.current.length > 0) {
        footprintsRef.current = footprintsRef.current.filter((fp) => now - fp.born < 3800);
      }

      const vpW = typeof window !== "undefined" ? window.innerWidth : 1280;
      const maxScroll = Math.max(0, wallTotalWidth - vpW);
      const targetScroll = Math.max(0, Math.min(maxScroll, charXRef.current - vpW * 0.36));

      let activeIdx = -1;
      let bestDist = 110;
      for (let i = 0; i < exhibitsCount; i += 1) {
        const fx = startOffsetX + i * spacingX;
        const d = Math.abs(charXRef.current - fx);
        if (d < bestDist) {
          bestDist = d;
          activeIdx = i;
        }
      }

      setViewState((prev) => ({
        charX: charXRef.current,
        scrollX: prev.scrollX + (targetScroll - prev.scrollX) * 0.12,
        isWalking,
        headingAngle: headingRef.current,
        speedRatio,
        activeIdx,
        footprints: footprintsRef.current.map((fp) => ({
          ...fp,
          opacity: Math.max(0, 1 - (now - fp.born) / 3800),
        })),
      }));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [paused, wallTotalWidth, exhibitsCount]);

  const walkAndInspect = (idx) => {
    const targetX = startOffsetX + idx * spacingX;
    if (Math.abs(charXRef.current - targetX) < 95) {
      onInspectExhibit?.(exhibits[idx], idx);
      return;
    }
    targetXRef.current = {
      x: targetX,
      onArrive: () => onInspectExhibit?.(exhibits[idx], idx),
    };
  };

  return (
    <div
      onWheel={handleWheel}
      className="relative w-full h-full overflow-hidden select-none flex flex-col justify-between"
      style={{
        background: theme.wallFront,
        color: theme.textPrimary,
      }}
    >
      {/* Top Left Navigation Controls */}
      <div className="fixed top-4 left-5 z-40 flex items-center gap-2">
        {onBackToYears && (
          <button
            type="button"
            onClick={onBackToYears}
            className="px-3.5 py-1.5 rounded-full border font-mono text-xs font-bold tracking-wider uppercase cursor-pointer backdrop-blur-md hover:scale-[1.03]"
            style={{
              background: theme.hudBg,
              borderColor: theme.hudBorder,
              color: theme.textPrimary,
            }}
          >
            &larr; All Years (ESC)
          </button>
        )}
      </div>

      {/* Scrolling Horizontal Gallery World */}
      <div
        className="relative flex-1 flex flex-col justify-end"
        style={{
          width: wallTotalWidth,
          transform: `translate3d(${-viewState.scrollX}px, 0, 0)`,
        }}
      >
        {/* Main Plaster / Obsidian Wall Zone with Staggered Frames */}
        <div
          className="relative flex-1 w-full"
          style={{
            backgroundImage:
              "radial-gradient(rgba(128,128,128,0.22) 0.7px, transparent 0.7px)",
            backgroundSize: "16px 16px",
          }}
        >
          {/* Left Sign matching reference frame f_012 ("Gallery" + arrow) */}
          <div className="absolute left-8 bottom-32 flex flex-col items-start">
            <button
              type="button"
              onClick={onBackToYears}
              className="group cursor-pointer text-left mb-3"
            >
              <span
                className="font-sans font-extrabold text-2xl sm:text-3xl tracking-tight block"
                style={{ color: theme.textPrimary }}
              >
                {yearLabel} Wall
              </span>
              <svg width="110" height="22" viewBox="0 0 110 22" className="mt-1">
                <path
                  d="M0 4 L48 4 L60 17 L72 4 L106 4"
                  fill="none"
                  stroke={theme.inkSecondary}
                  strokeWidth="1.4"
                />
              </svg>
            </button>
            <span
              className="font-mono text-xs uppercase tracking-widest"
              style={{ color: theme.textSecondary }}
            >
              &larr; Return to Years Hall
            </span>
          </div>

          {/* Staggered Framed Achievements (Upper & Lower Alternating Rows matching f_012) */}
          {exhibits.map((item, idx) => {
            const x = startOffsetX + idx * spacingX;
            const isUpper = idx % 2 === 1;
            const isHighlighted = viewState.activeIdx === idx || hoveredIdx === idx;
            return (
              <div
                key={`wall2d-${item.id}-${idx}`}
                style={{
                  position: "absolute",
                  left: x,
                  bottom: isUpper ? 245 : 36,
                  transform: "translateX(-50%)",
                }}
              >
                <AdaptiveGalleryFrame
                  src={item.image}
                  alt={item.title}
                  title={item.title}
                  theme={theme}
                  highlighted={isHighlighted}
                  maxWidth={270}
                  maxHeight={230}
                  onClick={() => walkAndInspect(idx)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(-1)}
                />
              </div>
            );
          })}

          {/* Grounded Wayfinder Year Signpost ("Arrow Map") at the Right End of the Wall */}
          {hasSignpost && (
            <div
              className="pointer-events-auto"
              style={{
                position: "absolute",
                left: signpostX,
                bottom: -64,
                transform: "translateX(-50%)",
                zIndex: 28,
              }}
            >
              <div className="relative flex flex-col items-center">
                <div
                  className="relative flex flex-col items-center gap-2.5 pb-14"
                  style={{ minHeight: 280 }}
                >
                  {/* Vertical Grounded Signpost Pole */}
                  <div
                    aria-hidden="true"
                    className="absolute top-2 bottom-0 w-3 rounded-t-full"
                    style={{
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: theme.isDark
                        ? "linear-gradient(180deg, #C8A2FF 0%, #3E3354 35%, #1E182B 100%)"
                        : "linear-gradient(180deg, #4B4652 0%, #2D2A33 100%)",
                      boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
                    }}
                  />
                  {/* Post Top Finial Cap */}
                  <div
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full border-2 z-10 mb-1"
                    style={{
                      background: theme.accent,
                      borderColor: theme.isDark ? "#0D0B14" : "#F5F5F7",
                      boxShadow: `0 0 14px ${theme.hotspotActiveBg}`,
                    }}
                  />

                  {/* Wayfinder Year Arrows Branching Left & Right */}
                  {otherYears.slice(0, 8).map((yr, idx) => {
                    const pointRight = idx % 2 === 0;
                    const arrowClip = pointRight
                      ? "polygon(0% 0%, 84% 0%, 100% 50%, 84% 100%, 0% 100%)"
                      : "polygon(16% 0%, 100% 0%, 100% 100%, 16% 100%, 0% 50%)";
                    return (
                      <button
                        key={`sign-${yr}`}
                        type="button"
                        onClick={() => onSelectYear(yr)}
                        aria-label={`Travel to ${yr} wall gallery`}
                        className="group relative z-20 cursor-pointer transition-all duration-200 hover:scale-105"
                        style={{
                          transform: pointRight ? "translateX(54px)" : "translateX(-54px)",
                        }}
                      >
                        <div
                          className="px-5 py-1.5 min-w-[116px] flex items-center justify-center gap-2 shadow-lg transition-colors"
                          style={{
                            clipPath: arrowClip,
                            background: theme.isDark ? "#1B1628" : "#1D1B22",
                            color: "#F5F2FB",
                            borderBottom: `2px solid ${theme.accent}`,
                            paddingLeft: pointRight ? 16 : 24,
                            paddingRight: pointRight ? 24 : 16,
                          }}
                        >
                          {!pointRight && (
                            <span
                              className="font-mono text-xs font-bold transition-transform group-hover:-translate-x-0.5"
                              style={{ color: theme.accent }}
                            >
                              &larr;
                            </span>
                          )}
                          <span className="font-sans font-extrabold text-sm tracking-wider">
                            {yr}
                          </span>
                          {pointRight && (
                            <span
                              className="font-mono text-xs font-bold transition-transform group-hover:translate-x-0.5"
                              style={{ color: theme.accent }}
                            >
                              &rarr;
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Base Ground Socket Ring Anchored Into Floor */}
                <div
                  aria-hidden="true"
                  className="w-16 h-5 rounded-full border -mt-2"
                  style={{
                    background: theme.isDark ? "rgba(200,162,255,0.16)" : "rgba(0,0,0,0.16)",
                    borderColor: theme.hotspotActiveBorder,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Glossy Floor Strip + Hotspot Ovals + Walking Scribble Character */}
        <div
          className="relative w-full h-[132px] shrink-0"
          style={{
            background: theme.floorBg,
            borderTop: `1px solid ${theme.isDark ? "rgba(200,162,255,0.22)" : "rgba(0,0,0,0.12)"}`,
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: theme.floorSheen,
              pointerEvents: "none",
            }}
          />

          {/* Footprints pointing in travel direction */}
          {viewState.footprints.map((fp) => (
            <div
              key={fp.id}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: fp.x - 10,
                top: 62,
                width: 20,
                height: 14,
                opacity: fp.opacity * 0.9,
                transform: `scaleX(${fp.dir || 1})`,
                pointerEvents: "none",
              }}
            >
              <svg viewBox="0 0 28 18" className="w-full h-full">
                <ellipse cx="18" cy="9" rx="8" ry="5.5" fill={theme.footprintColor} />
                <ellipse cx="6" cy="9" rx="4.5" ry="4" fill={theme.footprintColor} />
              </svg>
            </div>
          ))}

          {/* Floor Hotspot Ovals Aligned Under Each Frame */}
          {exhibits.map((item, idx) => {
            const x = startOffsetX + idx * spacingX;
            const isHighlighted = viewState.activeIdx === idx || hoveredIdx === idx;
            return (
              <button
                key={`oval-${item.id}-${idx}`}
                type="button"
                onClick={() => walkAndInspect(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(-1)}
                aria-label={`Inspect ${item.title}`}
                className="cursor-pointer transition-all"
                style={{
                  position: "absolute",
                  left: x - 56,
                  top: 42,
                  width: 112,
                  height: 36,
                  borderRadius: "50%",
                  border: `${isHighlighted ? 3 : 2}px solid ${isHighlighted ? theme.hotspotActiveBorder : theme.hotspotBorder
                    }`,
                  background: isHighlighted ? theme.hotspotActiveBg : "transparent",
                }}
              />
            );
          })}

          {/* Scribbly Character Standing on Floor */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: viewState.charX,
              top: 58,
              transform: "translate(-50%, -94%)",
              pointerEvents: "none",
              zIndex: 25,
            }}
          >
            <ScribbleCharacter
              width={108}
              height={142}
              inkColor={theme.inkColor}
              secondaryInk={theme.inkSecondary}
              shadowColor={theme.inkShadow}
              isWalking={viewState.isWalking}
              headingAngle={viewState.headingAngle}
              speedRatio={viewState.speedRatio}
            />
          </div>
        </div>
      </div>

      {/* Bottom Keyboard Legend */}
      <div
        className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center gap-6 px-4 py-1.5 rounded-xl pointer-events-none"
        style={{ color: theme.textPrimary }}
      >
        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>Walk / Scroll</span>
          <span
            className="px-2 h-6 rounded-[3px] border flex items-center justify-center text-[11px] font-mono"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            &larr; &rarr;
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>Years Hall</span>
          <span
            className="px-2 h-6 rounded-[3px] border flex items-center justify-center text-[10px] font-mono"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            ESC
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>See details</span>
          <span
            className="w-6 h-6 rounded-[3px] border flex items-center justify-center text-[11px] font-mono"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            &crarr;
          </span>
        </div>
      </div>
    </div>
  );
}
