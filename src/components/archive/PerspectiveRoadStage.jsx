import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import HorizonSpecimenSpin from "@/components/archive/HorizonSpecimenSpin";

/**
 * PerspectiveRoadStage
 * Self-contained viewport-tall 2.5D architectural boulevard + Horizon Specimen Spinner:
 * - Upper Band (pinned): HorizonSpecimenSpin with rotating centerpiece + giant label swap
 * - Lower Band: Gently angled (~14deg outward-facing) 2–3-column perspective road where
 *   mouse wheel / touch swipe / scrubber / milestone dots smoothly drive cards through
 *   the foreground without ever escaping into empty black page void.
 */
export default function PerspectiveRoadStage({
  specimenVariant = "prism", // "prism" | "seal" | "trophy"
  groups = [], // [{ id, word, subtitle, accent, items: [{ id, item, tagLabel }] }]
  selectedId = null,
  renderCard, // ({ item, id, rowIdx, colIdx, group, isHovered, isSelected, onHoverChange }) => ReactNode
  defaultAccent = "#B97858",
}) {
  const stageViewportRef = useRef(null);
  const roadStageRef = useRef(null);
  const roadContentRef = useRef(null);
  const rangeRef = useRef(null);

  const [hoveredId, setHoveredId] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isCompactMobile, setIsCompactMobile] = useState(false);
  const [activeMilestoneIdx, setActiveMilestoneIdx] = useState(0);
  const [canScrollRoad, setCanScrollRoad] = useState(false);

  const physicsRef = useRef({
    targetProgress: 0,
    currentProgress: 0,
    prevProgress: 0,
    maxTravelPx: 0,
    pointerNx: 0,
    pointerNy: 0,
    smoothNx: 0,
    smoothNy: 0,
    touchStartY: null,
    rafId: null,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const checkViewport = () => setIsCompactMobile(window.innerWidth < 768);
    setReducedMotion(mqMotion.matches);
    checkViewport();

    const onMotion = (e) => setReducedMotion(e.matches);
    mqMotion.addEventListener("change", onMotion);
    window.addEventListener("resize", checkViewport);
    return () => {
      mqMotion.removeEventListener("change", onMotion);
      window.removeEventListener("resize", checkViewport);
    };
  }, []);

  // Build balanced 2-3 cards per highway row across all active groups (no lonely 1-card rows when >= 2 items exist)
  const { rows, milestones } = useMemo(() => {
    const flatEntries = [];
    const msMap = new Map();

    groups.forEach((grp) => {
      const grpItems = Array.isArray(grp.items) ? grp.items : [];
      if (grpItems.length === 0) return;
      if (!msMap.has(grp.id)) {
        msMap.set(grp.id, {
          id: grp.id,
          word: grp.word,
          subtitle: grp.subtitle,
          count: 0,
          accent: grp.accent || defaultAccent,
          startRow: 0,
        });
      }
      msMap.get(grp.id).count += grpItems.length;

      grpItems.forEach((entry) => {
        flatEntries.push({
          ...entry,
          group: grp,
        });
      });
    });

    const count = flatEntries.length;
    const colsPerRow = count <= 1 ? 1 : count === 2 || count === 4 ? 2 : 3;

    const builtRows = [];
    for (let i = 0; i < count; i += colsPerRow) {
      const slice = flatEntries.slice(i, i + colsPerRow);
      builtRows.push({
        rowIdx: builtRows.length,
        entries: slice,
        primaryGroup: slice[0]?.group || groups[0],
      });
    }

    // Bind each milestone's startRow to the first row containing an item from that group
    const msList = Array.from(msMap.values()).map((ms) => {
      const foundRow = builtRows.find((r) =>
        r.entries.some((e) => e.group?.id === ms.id)
      );
      return {
        ...ms,
        startRow: foundRow ? foundRow.rowIdx : 0,
      };
    });

    return { rows: builtRows, milestones: msList };
  }, [groups, defaultAccent]);

  const totalRows = Math.max(1, rows.length);

  // Measure actual road height vs viewport so driving stops cleanly at the last row (no dark void!)
  const measureTravelBounds = useCallback(() => {
    const stageEl = roadStageRef.current;
    const contentEl = roadContentRef.current;
    if (!stageEl || !contentEl) return;
    const viewportH = stageEl.clientHeight;
    const contentH = contentEl.scrollHeight;
    const maxPx = Math.max(0, contentH - viewportH + 48);
    physicsRef.current.maxTravelPx = maxPx;
    setCanScrollRoad(maxPx > 8);
  }, []);

  useEffect(() => {
    measureTravelBounds();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => measureTravelBounds());
    if (roadStageRef.current) ro.observe(roadStageRef.current);
    if (roadContentRef.current) ro.observe(roadContentRef.current);
    return () => ro.disconnect();
  }, [measureTravelBounds, rows.length]);

  const wakeRef = useRef(null);

  // On-demand spring animation loop: runs only while scrolling/tilting and sleeps cleanly once settled
  useEffect(() => {
    if (isCompactMobile) return;
    const st = physicsRef.current;

    const tick = () => {
      const ease = reducedMotion ? 1 : 0.14;
      const targetP = st.targetProgress;
      const targetNx = st.pointerNx;
      const targetNy = st.pointerNy;

      st.currentProgress += (targetP - st.currentProgress) * ease;
      const velocity = (st.currentProgress - st.prevProgress) * 240;
      st.prevProgress = st.currentProgress;

      st.smoothNx += (targetNx - st.smoothNx) * 0.12;
      st.smoothNy += (targetNy - st.smoothNy) * 0.12;

      const p = st.currentProgress;
      const travelPx = p * st.maxTravelPx;

      let nextMsIdx = 0;
      if (milestones.length > 1) {
        const currentApproxRow = p * Math.max(0, totalRows - 1);
        for (let m = 0; m < milestones.length; m += 1) {
          if (currentApproxRow >= milestones[m].startRow - 0.25) {
            nextMsIdx = m;
          }
        }
      }

      const nextSpinDeg = p * 360 + nextMsIdx * 48;
      const clampedTilt = Math.max(-7, Math.min(7, velocity));
      const gentleYawDeg = reducedMotion ? 0 : Math.sin((nextSpinDeg * Math.PI) / 180) * 16;

      // Apply 60fps transforms directly to DOM nodes so React never re-renders cards on scroll
      if (roadContentRef.current && !reducedMotion) {
        const cursorSwayX = -st.smoothNx * 12;
        const roadPitchDeg = 14 - st.smoothNy * 1.8;
        roadContentRef.current.style.transform = `rotateX(${roadPitchDeg.toFixed(2)}deg) translate3d(${cursorSwayX.toFixed(1)}px, ${(-travelPx).toFixed(1)}px, 0px)`;
      }
      if (stageViewportRef.current && !reducedMotion) {
        stageViewportRef.current.style.setProperty("--specimen-spin", `${nextSpinDeg.toFixed(1)}deg`);
        stageViewportRef.current.style.setProperty("--specimen-tilt", `${clampedTilt.toFixed(2)}deg`);
        stageViewportRef.current.style.setProperty("--specimen-yaw", `${gentleYawDeg.toFixed(1)}deg`);
      }
      if (rangeRef.current) {
        const pct = String(Math.round(p * 100));
        if (rangeRef.current.value !== pct) rangeRef.current.value = pct;
      }

      setActiveMilestoneIdx((prev) => (prev === nextMsIdx ? prev : nextMsIdx));

      const settled =
        Math.abs(targetP - st.currentProgress) < 0.0003 &&
        Math.abs(velocity) < 0.03 &&
        Math.abs(targetNx - st.smoothNx) < 0.001 &&
        Math.abs(targetNy - st.smoothNy) < 0.001;

      if (settled) {
        st.rafId = null;
      } else {
        st.rafId = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!st.rafId) {
        st.rafId = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;
    wake();

    return () => {
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.rafId = null;
      wakeRef.current = null;
    };
  }, [isCompactMobile, reducedMotion, milestones, totalRows]);

  // Non-passive wheel listener: captures smooth wheel driving INSIDE the road unless already at outer boundary
  useEffect(() => {
    if (isCompactMobile) return;
    const el = stageViewportRef.current;
    if (!el) return;

    const onWheel = (e) => {
      const st = physicsRef.current;
      if (st.maxTravelPx <= 8) return; // Fits comfortably in viewport -> let wheel cycle specimen subtly or scroll naturally

      const delta = e.deltaY;
      if (Math.abs(delta) < 0.5) return;

      const atTop = st.targetProgress <= 0.001 && delta < 0;
      const atBottom = st.targetProgress >= 0.999 && delta > 0;

      // Only release outer page scroll cleanly once at the very end/start of the road
      if (atTop || atBottom) {
        return;
      }

      e.preventDefault();
      const step = delta / Math.max(680, st.maxTravelPx * 1.15);
      st.targetProgress = Math.max(0, Math.min(1, st.targetProgress + step));
      wakeRef.current?.();
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
    };
  }, [isCompactMobile]);

  const scrollToRow = useCallback(
    (rowIdx) => {
      const st = physicsRef.current;
      if (totalRows <= 1 || st.maxTravelPx <= 4) {
        st.targetProgress = 0;
        wakeRef.current?.();
        return;
      }
      const ratio = Math.min(1, Math.max(0, rowIdx / (totalRows - 1)));
      st.targetProgress = ratio;
      wakeRef.current?.();
    },
    [totalRows]
  );

  // When a user clicks an item in the Directory or Next/Prev navbar buttons, scroll smoothly to its row
  useEffect(() => {
    if (!selectedId || isCompactMobile) return;
    const matchRow = rows.find((r) => r.entries.some((e) => e.id === selectedId));
    if (matchRow) {
      scrollToRow(matchRow.rowIdx);
    }
  }, [selectedId, isCompactMobile, rows, scrollToRow]);

  const handleStageMouseMove = (e) => {
    if (reducedMotion || !roadStageRef.current) return;
    const rect = roadStageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    physicsRef.current.pointerNx = Math.max(-1, Math.min(1, nx));
    physicsRef.current.pointerNy = Math.max(-1, Math.min(1, ny));
    wakeRef.current?.();
  };

  const handleStageMouseLeave = () => {
    physicsRef.current.pointerNx = 0;
    physicsRef.current.pointerNy = 0;
    wakeRef.current?.();
  };

  const activeMilestone = milestones[activeMilestoneIdx] || milestones[0];
  const activeAccent = activeMilestone?.accent || defaultAccent;

  // Compact mobile fallback: cleanly scrollable without perspective compression
  if (isCompactMobile) {
    return (
      <div className="w-full px-3 py-4 space-y-6">
        <HorizonSpecimenSpin
          variant={specimenVariant}
          milestones={milestones}
          activeIndex={activeMilestoneIdx}
          spinDeg={18 + activeMilestoneIdx * 45}
          reducedMotion={reducedMotion}
          onSelectMilestone={(idx) => setActiveMilestoneIdx(idx)}
        />
        <div className="grid grid-cols-1 gap-4 pb-10">
          {rows.flatMap((row) =>
            row.entries.map((entry, colIdx) =>
              renderCard({
                ...entry,
                rowIdx: row.rowIdx,
                colIdx,
                group: entry.group,
                isHovered: hoveredId === entry.id,
                isSelected: selectedId === entry.id,
                onHoverChange: setHoveredId,
              })
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageViewportRef}
      className="relative w-full h-[calc(100vh-102px)] min-h-[600px] overflow-hidden flex flex-col select-none"
    >
      {/* Upper Pinned Horizon & Rotating 2.5D Specimen */}
      <HorizonSpecimenSpin
        variant={specimenVariant}
        milestones={milestones}
        activeIndex={activeMilestoneIdx}
        spinDeg={activeMilestoneIdx * 48}
        velocityTiltDeg={0}
        reducedMotion={reducedMotion}
        onSelectMilestone={(idx, ms) => {
          setActiveMilestoneIdx(idx);
          if (ms && typeof ms.startRow === "number") {
            scrollToRow(ms.startRow);
          }
        }}
      />

      {/* Lower Gently-Angled (~14deg outward-facing) 2.5D Card Highway */}
      <div
        ref={roadStageRef}
        onMouseMove={handleStageMouseMove}
        onMouseLeave={handleStageMouseLeave}
        className="relative flex-1 w-full overflow-hidden"
        style={{
          perspective: "1250px",
          perspectiveOrigin: "50% 8%",
        }}
      >
        {/* Horizon Mist Band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 z-20"
          style={{
            background:
              "linear-gradient(180deg, rgba(36, 37, 33, 0.72) 0%, transparent 100%)",
          }}
        />

        {/* Interactive Drive Scrubber Rail on Right */}
        {canScrollRoad && (
          <div
            className="hidden sm:flex flex-col items-center gap-1.5 absolute right-4 top-1/2 -translate-y-1/2 z-30"
            title="Click or drag along road track"
          >
            <span className="text-[9px] font-mono uppercase tracking-widest opacity-60">
              Road
            </span>
            <input
              ref={rangeRef}
              type="range"
              aria-label="Drive along 2.5D road"
              min={0}
              max={100}
              defaultValue={0}
              onChange={(e) => {
                physicsRef.current.targetProgress = Number(e.target.value) / 100;
                wakeRef.current?.();
              }}
              className="w-24 h-1.5 cursor-pointer accent-current -rotate-90 my-12"
              style={{ color: activeAccent }}
            />
          </div>
        )}

        {/* Gently Inclined Multi-Lane Card Road */}
        <div
          ref={roadContentRef}
          className="relative w-full max-w-[1280px] mx-auto px-6 sm:px-10 pt-5 pb-20"
          style={{
            transformOrigin: "50% 6%",
            transformStyle: "preserve-3d",
            transform: reducedMotion
              ? undefined
              : "rotateX(14deg) translate3d(0px, 0px, 0px)",
          }}
        >
          {/* Road Edges & Dashed Telemetry Center Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 right-4 sm:left-8 sm:right-8 border-x rounded-t-3xl"
            style={{
              borderColor: `${activeAccent}42`,
              background:
                "linear-gradient(180deg, rgba(45,46,40,0.34) 0%, rgba(27,28,24,0.68) 100%)",
              boxShadow: "inset 0 0 80px rgba(0, 0, 0, 0.45)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px]"
            style={{
              background: `repeating-linear-gradient(180deg, ${activeAccent}77 0px, ${activeAccent}77 18px, transparent 18px, transparent 42px)`,
            }}
          />

          {/* Balanced 2–3 Cards Per Row Along the Boulevard */}
          <div className="relative z-10 space-y-10">
            {rows.map((row) => {
              const rowAccent = row.primaryGroup?.accent || activeAccent;
              const rowStepLabel = String(row.rowIdx + 1).padStart(2, "0");

              return (
                <div key={row.rowIdx} className="relative">
                  {/* Row Marker Strip */}
                  <div className="flex items-center justify-center mb-3.5">
                    <button
                      type="button"
                      onClick={() => scrollToRow(row.rowIdx)}
                      className="px-3.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-[0.2em] border cursor-pointer transition-transform hover:scale-105"
                      style={{
                        background: "rgba(27, 28, 24, 0.9)",
                        borderColor: `${rowAccent}55`,
                        color: rowAccent,
                      }}
                    >
                      ROW {rowStepLabel} · {row.entries.length}{" "}
                      {row.entries.length === 1 ? "ITEM" : "ITEMS"}
                    </button>
                  </div>

                  {/* Multi-Lane Row: Always renders 2 or 3 cards side-by-side cleanly */}
                  <div
                    className={`grid gap-6 items-stretch ${
                      row.entries.length === 1
                        ? "grid-cols-1 max-w-md mx-auto"
                        : row.entries.length === 2
                          ? "grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto"
                          : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                    }`}
                  >
                    {row.entries.map((entry, colIdx) => {
                      const isHovered = hoveredId === entry.id;
                      const isSelected = selectedId === entry.id;
                      const hoveredIdxInRow = row.entries.findIndex(
                        (e) => e.id === hoveredId
                      );
                      let pushX = 0;
                      if (hoveredIdxInRow !== -1 && hoveredIdxInRow !== colIdx) {
                        pushX = colIdx < hoveredIdxInRow ? -10 : 10;
                      }

                      // Hover/Selected card straightens cleanly upright (0deg relative to eye) & lifts toward viewer
                      const slotTransform = reducedMotion
                        ? undefined
                        : isSelected || isHovered
                          ? `rotateX(-14deg) translate3d(0px, -10px, 38px) scale(1.035)`
                          : `translate3d(${pushX}px, 0px, 0px)`;

                      return (
                        <div
                          key={entry.id}
                          onMouseEnter={() => setHoveredId(entry.id)}
                          onMouseLeave={() =>
                            setHoveredId((prev) => (prev === entry.id ? null : prev))
                          }
                          className="transition-transform duration-300 ease-out will-change-transform"
                          style={{
                            transformStyle: "preserve-3d",
                            transform: slotTransform,
                            zIndex: isSelected ? 30 : isHovered ? 25 : 1,
                          }}
                        >
                          {renderCard({
                            ...entry,
                            rowIdx: row.rowIdx,
                            colIdx,
                            group: entry.group,
                            isHovered,
                            isSelected,
                            onHoverChange: setHoveredId,
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Subtle Drive Cue */}
        <div
          className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full border text-[10px] font-mono uppercase tracking-widest hidden sm:block"
          style={{
            background: "rgba(27, 28, 24, 0.84)",
            borderColor: "rgba(240, 237, 227, 0.14)",
            color: "#C0BBAE",
          }}
        >
          {canScrollRoad
            ? "Scroll inside road to drive smoothly · Hover to straighten · Click any card"
            : "Hover any card to straighten · Click milestone pills or any card to inspect"}
        </div>
      </div>
    </div>
  );
}
