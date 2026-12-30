import React, { useEffect, useMemo, useRef, useState } from "react";
import ScribbleCharacter from "./ScribbleCharacter";
import AdaptiveGalleryFrame from "./AdaptiveGalleryFrame";

/**
 * AchievementsRoom3D
 * Faithful recreation of the 1-point perspective architectural gallery room from the reference video:
 * - Level 1 ("years"): Framed portals for every distinct Year (2026..2018, Heritage) on left/right walls
 * - Level 2 ("year-events"): Framed exhibits for all achievements inside the selected Year
 * - Walkable scribbly character (WASD / Arrow keys / click floor / click frames) + fading ink footprints
 * - Post-and-rail museum stanchions, pitched skylights, hanging track light, floor hotspot circles
 * - Bottom keyboard legend: Move [↑ ← ↓ →] · Open/Close Menu [ESC] · See details [↵]
 */
export default function AchievementsRoom3D({
  mode = "years", // "years" | "year-events"
  exhibits = [], // [{ id, title, subtitle, image, countLabel, raw }]
  wallTitle = "AAC Achievements",
  wallEyebrow = "2018 — 2026",
  wallParagraphs = [],
  theme,
  menuOpen = false,
  paused = false,
  onInspectExhibit,
  onOpenMenu,
  onSwitchTo2DWall,
  onBackToYears,
}) {
  const count = exhibits.length;
  const pairsCount = Math.max(2, Math.ceil(count / 2));
  const frontPad = 380;
  const slotSpacing = count > 10 ? 310 : 390;
  const backPad = 410;
  const roomLength = Math.max(1700, frontPad + pairsCount * slotSpacing + backPad);
  const backWallZ = 340 - roomLength;

  // Build left & right alternating wall frame slots + floor hotspot positions
  const slots = useMemo(() => {
    return exhibits.map((item, idx) => {
      const side = idx % 2 === 0 ? "left" : "right";
      const pairIdx = Math.floor(idx / 2);
      const zWorld = -30 - pairIdx * slotSpacing; // starts comfortably in front of viewer
      const hotspotX = side === "left" ? -315 : 315;
      const wallLocalX = side === "left" ? 340 - zWorld : zWorld - backWallZ;
      return {
        item,
        idx,
        side,
        zWorld,
        hotspotX,
        wallLocalX,
      };
    });
  }, [exhibits, backWallZ, slotSpacing]);

  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  const initialZ = 110;
  const posRef = useRef({ x: 0, z: initialZ });
  const headingRef = useRef(0);
  const targetPointRef = useRef(null);
  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const footstepsDistRef = useRef(0);
  const stepSideRef = useRef(1);
  const footprintsRef = useRef([]);

  const [renderState, setRenderState] = useState({
    x: 0,
    z: initialZ,
    camX: 0,
    camY: 18,
    camZ: 0,
    camYaw: 0,
    isWalking: false,
    headingAngle: 0,
    speedRatio: 0,
    activeSlotIdx: -1,
    footprints: [],
  });
  const [hoveredSlotIdx, setHoveredSlotIdx] = useState(-1);

  // Reset character neatly to hall entrance whenever room mode or list resets
  useEffect(() => {
    posRef.current = { x: 0, z: initialZ };
    headingRef.current = 0;
    targetPointRef.current = null;
    footprintsRef.current = [];
    setRenderState({
      x: 0,
      z: initialZ,
      camX: 0,
      camY: 18,
      camZ: 0,
      camYaw: 0,
      isWalking: false,
      headingAngle: 0,
      speedRatio: 0,
      activeSlotIdx: -1,
      footprints: [],
    });
  }, [mode, wallTitle, count]);

  const findNearestHotspot = (px, pz) => {
    const list = slotsRef.current;
    let bestIdx = -1;
    let bestDist = 108;
    for (let i = 0; i < list.length; i += 1) {
      const s = list[i];
      const d = Math.hypot(px - s.hotspotX, pz - s.zWorld);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  // Keyboard navigation + Enter action
  useEffect(() => {
    if (paused || menuOpen) {
      keysRef.current = { up: false, down: false, left: false, right: false };
      return undefined;
    }

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") {
        e.preventDefault();
        targetPointRef.current = null;
        keysRef.current.up = true;
      } else if (k === "ArrowDown" || k === "s" || k === "S") {
        e.preventDefault();
        targetPointRef.current = null;
        keysRef.current.down = true;
      } else if (k === "ArrowLeft" || k === "a" || k === "A") {
        e.preventDefault();
        targetPointRef.current = null;
        keysRef.current.left = true;
      } else if (k === "ArrowRight" || k === "d" || k === "D") {
        e.preventDefault();
        targetPointRef.current = null;
        keysRef.current.right = true;
      } else if (k === "Enter") {
        const nearest = findNearestHotspot(posRef.current.x, posRef.current.z);
        if (nearest !== -1 && slots[nearest]) {
          e.preventDefault();
          onInspectExhibit?.(slots[nearest].item, nearest);
        }
      }
    };

    const onKeyUp = (e) => {
      const k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") keysRef.current.up = false;
      if (k === "ArrowDown" || k === "s" || k === "S") keysRef.current.down = false;
      if (k === "ArrowLeft" || k === "a" || k === "A") keysRef.current.left = false;
      if (k === "ArrowRight" || k === "d" || k === "D") keysRef.current.right = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  });

  // Main 60fps walk & camera tracking loop
  useEffect(() => {
    if (paused) return undefined;
    let rafId = null;
    let lastTs = performance.now();
    const minZ = backWallZ + 170;
    const maxZ = 190;

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      let dirX = 0;
      let dirZ = 0;
      const ks = keysRef.current;

      if (ks.left) dirX -= 1;
      if (ks.right) dirX += 1;
      if (ks.up) dirZ -= 1;
      if (ks.down) dirZ += 1;

      if (dirX === 0 && dirZ === 0 && targetPointRef.current) {
        const dx = targetPointRef.current.x - posRef.current.x;
        const dz = targetPointRef.current.z - posRef.current.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 14) {
          dirX = dx / dist;
          dirZ = dz / dist;
        } else {
          if (targetPointRef.current.onArrive) {
            const arriveFn = targetPointRef.current.onArrive;
            targetPointRef.current = null;
            arriveFn();
          } else {
            targetPointRef.current = null;
          }
        }
      }

      const speed = 320;
      const isWalking = dirX !== 0 || dirZ !== 0;

      if (isWalking) {
        const len = Math.hypot(dirX, dirZ) || 1;
        const ux = dirX / len;
        const uz = dirZ / len;

        // Shortest-arc responsive turn rotation toward walk vector while keeping crisp original speed
        const desiredHeading = Math.atan2(ux, -uz);
        const hDiff = Math.atan2(
          Math.sin(desiredHeading - headingRef.current),
          Math.cos(desiredHeading - headingRef.current)
        );
        headingRef.current += hDiff * (1 - Math.exp(-18 * dt));

        const prevX = posRef.current.x;
        const prevZ = posRef.current.z;
        posRef.current.x = Math.max(-405, Math.min(405, prevX + ux * speed * dt));
        posRef.current.z = Math.max(minZ, Math.min(maxZ, prevZ + uz * speed * dt));

        const moved = Math.hypot(posRef.current.x - prevX, posRef.current.z - prevZ);
        footstepsDistRef.current += moved;
        if (footstepsDistRef.current >= 38) {
          footstepsDistRef.current = 0;
          stepSideRef.current *= -1;
          const perpX = -uz * stepSideRef.current * 11;
          const perpZ = ux * stepSideRef.current * 11;
          footprintsRef.current.push({
            id: `${now}-${Math.random()}`,
            x: posRef.current.x + perpX,
            z: posRef.current.z + perpZ,
            // Align rounded toe straight along floor travel direction (rotate(0) points +Z / viewer)
            angle: (Math.atan2(ux, uz) * 180) / Math.PI,
            born: now,
          });
          if (footprintsRef.current.length > 26) {
            footprintsRef.current.shift();
          }
        }
      }

      const speedRatio = isWalking ? 1 : 0;

      // Prune faded footprints older than 4.2s
      if (footprintsRef.current.length > 0) {
        footprintsRef.current = footprintsRef.current.filter((fp) => now - fp.born < 4200);
      }

      // Detect floor hotspot entry and smoothly pan/focus camera toward the framed exhibit
      const curSlots = slotsRef.current;
      let activeSlotIdx = -1;
      let bestDist = 108;
      for (let i = 0; i < curSlots.length; i += 1) {
        const s = curSlots[i];
        const d = Math.hypot(posRef.current.x - s.hotspotX, posRef.current.z - s.zWorld);
        if (d < bestDist) {
          bestDist = d;
          activeSlotIdx = i;
        }
      }

      const activeHotspot = activeSlotIdx !== -1 ? curSlots[activeSlotIdx] : null;
      const targetCamX = activeHotspot
        ? activeHotspot.side === "left"
          ? -105
          : 105
        : posRef.current.x * 0.42;
      const targetCamY = activeHotspot ? -6 : 18;
      const targetCamZ = activeHotspot
        ? 230 - activeHotspot.zWorld
        : Math.max(0, 120 - posRef.current.z) * 0.86;
      const targetCamYaw = activeHotspot
        ? activeHotspot.side === "left"
          ? -35
          : 35
        : 0;

      setRenderState((prev) => ({
        x: posRef.current.x,
        z: posRef.current.z,
        camX: prev.camX + (targetCamX - prev.camX) * 0.09,
        camY: (prev.camY ?? 18) + (targetCamY - (prev.camY ?? 18)) * 0.09,
        camZ: prev.camZ + (targetCamZ - prev.camZ) * 0.09,
        camYaw: (prev.camYaw ?? 0) + (targetCamYaw - (prev.camYaw ?? 0)) * 0.085,
        isWalking,
        headingAngle: headingRef.current,
        speedRatio,
        activeSlotIdx,
        footprints: footprintsRef.current.map((fp) => ({
          ...fp,
          opacity: Math.max(0, 1 - (now - fp.born) / 4200),
        })),
      }));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [paused, backWallZ]);

  const walkToHotspotAndInspect = (slot) => {
    const dist = Math.hypot(posRef.current.x - slot.hotspotX, posRef.current.z - slot.zWorld);
    if (dist < 135) {
      onInspectExhibit?.(slot.item, slot.idx);
      return;
    }
    targetPointRef.current = {
      x: slot.hotspotX,
      z: slot.zWorld,
      onArrive: () => onInspectExhibit?.(slot.item, slot.idx),
    };
  };

  // Skylight bays along ceiling length
  const skylightCount = Math.max(3, Math.ceil(roomLength / 520));
  const stanchionStep = 230;
  const sidePostCount = Math.floor((roomLength - 180) / stanchionStep);
  const backPostPositions = [-430, -215, 0, 215, 430];

  const activeSlot =
    renderState.activeSlotIdx !== -1
      ? slots[renderState.activeSlotIdx]
      : hoveredSlotIdx !== -1
        ? slots[hoveredSlotIdx]
        : null;

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background: theme.pageBg,
        color: theme.textPrimary,
        perspective: "820px",
        perspectiveOrigin: "50% 42%",
      }}
    >
      {/* Subtle wall plaster texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          opacity: theme.grainOpacity,
          backgroundImage:
            "radial-gradient(rgba(128,128,128,0.45) 0.75px, transparent 0.75px)",
          backgroundSize: "14px 14px",
        }}
      />

      {/* Top Left Minimal Back / Mode Switcher when inside a Year Room */}
      <div className="fixed top-4 left-5 z-40 flex items-center gap-2">
        {mode === "year-events" && onBackToYears && (
          <button
            type="button"
            onClick={onBackToYears}
            className="px-3.5 py-1.5 rounded-full border font-mono text-xs font-bold tracking-wider uppercase transition-all cursor-pointer backdrop-blur-md hover:scale-[1.03]"
            style={{
              background: theme.hudBg,
              borderColor: theme.hudBorder,
              color: theme.textPrimary,
            }}
          >
            &larr; All Years
          </button>
        )}
        {mode === "year-events" && onSwitchTo2DWall && (
          <button
            type="button"
            onClick={onSwitchTo2DWall}
            className="px-3.5 py-1.5 rounded-full border font-mono text-xs font-bold tracking-wider uppercase transition-all cursor-pointer backdrop-blur-md hover:scale-[1.03]"
            style={{
              background: theme.hudBg,
              borderColor: theme.hudBorder,
              color: theme.accent,
            }}
          >
            2D Wall Gallery
          </button>
        )}
      </div>

      {/* Top Right Minimal MENU Trigger (matches video) */}
      <button
        type="button"
        onClick={onOpenMenu}
        className="fixed top-4 right-5 z-40 px-3.5 py-1.5 rounded-full font-sans text-xs sm:text-sm font-medium tracking-[0.16em] uppercase transition-all cursor-pointer hover:opacity-75"
        style={{
          color: theme.textPrimary,
          background: theme.hudBg,
          border: `1px solid ${theme.hudBorder}`,
          backdropFilter: "blur(10px)",
        }}
      >
        MENU
      </button>

      {/* ====================================================================
          1-POINT PERSPECTIVE 3D ARCHITECTURAL GALLERY WORLD
          ==================================================================== */}
      <div
        className="absolute left-1/2 top-1/2 w-0 h-0 pointer-events-none"
        style={{
          transformStyle: "preserve-3d",
          transform: `translate3d(0px, 0px, 820px) rotateY(${renderState.camYaw}deg) translate3d(${-renderState.camX}px, ${renderState.camY}px, ${renderState.camZ - 820}px)`,
        }}
      >
        {/* 1. GALLERY FLOOR (rotateX(-90deg): +Y goes deep into -Z) */}
        <div
          className="pointer-events-auto"
          onClick={(e) => {
            // Walk directly toward clicked spot on the floor
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
            const relY = ((e.clientY - rect.top) / Math.max(1, rect.height));
            const clickX = Math.max(-400, Math.min(400, relX * 480));
            const clickZ = Math.max(backWallZ + 180, Math.min(185, 340 - relY * roomLength));
            targetPointRef.current = { x: clickX, z: clickZ };
          }}
          style={{
            position: "absolute",
            width: 1190,
            height: roomLength,
            transformOrigin: "50% 0%",
            transform: "translate3d(-595px, 220px, 340px) rotateX(-90deg)",
            background: theme.floorBg,
            boxShadow: `inset 0 0 120px ${theme.isDark ? "rgba(0,0,0,0.65)" : "rgba(0,0,0,0.12)"}`,
          }}
        >
          {/* Glossy Center Floor Sheen */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: theme.floorSheen,
              pointerEvents: "none",
            }}
          />

          {/* Fading Footprints Left Behind by Scribble Explorer */}
          {renderState.footprints.map((fp) => (
            <div
              key={fp.id}
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 595 + fp.x - 9,
                top: 340 - fp.z - 12,
                width: 18,
                height: 24,
                opacity: fp.opacity * 0.85,
                transform: `rotate(${fp.angle}deg)`,
                pointerEvents: "none",
              }}
            >
              <svg viewBox="0 0 24 32" className="w-full h-full">
                <ellipse cx="12" cy="11" rx="6.5" ry="9" fill={theme.footprintColor} />
                <ellipse cx="12" cy="24" rx="4.5" ry="5" fill={theme.footprintColor} />
              </svg>
            </div>
          ))}

          {/* Floor Hotspot Oval Circles in Front of Each Framed Exhibit */}
          {slots.map((slot) => {
            const isStandingInside = renderState.activeSlotIdx === slot.idx;
            const isActive = isStandingInside || hoveredSlotIdx === slot.idx;
            return (
              <button
                key={`hs-${slot.item.id}-${slot.idx}`}
                type="button"
                onClick={(ev) => {
                  ev.stopPropagation();
                  walkToHotspotAndInspect(slot);
                }}
                onMouseEnter={() => setHoveredSlotIdx(slot.idx)}
                onMouseLeave={() => setHoveredSlotIdx(-1)}
                aria-label={`Walk to ${slot.item.title}`}
                className="cursor-pointer transition-all duration-300"
                style={{
                  position: "absolute",
                  left: 595 + slot.hotspotX - 58,
                  top: 340 - slot.zWorld - 58,
                  width: 116,
                  height: 116,
                  borderRadius: "9999px",
                  border: `${isActive ? 3.5 : 2.5}px solid ${
                    isActive ? theme.hotspotActiveBorder : theme.hotspotBorder
                  }`,
                  background: isActive ? theme.hotspotActiveBg : "transparent",
                  boxShadow: isStandingInside
                    ? `0 0 0 12px ${theme.hotspotActiveBg}`
                    : isActive
                    ? `0 0 0 6px ${theme.hotspotActiveBg}`
                    : "none",
                  transform: isStandingInside
                    ? "scale(1.18)"
                    : isActive
                    ? "scale(1.08)"
                    : "scale(1)",
                }}
              >
                {/* Second Concentric Halo Ring Appearing Around Character Upon Entering Circle */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none block rounded-full transition-all duration-500 ease-out"
                  style={{
                    position: "absolute",
                    inset: -20,
                    border: `2.5px solid ${theme.hotspotActiveBorder}`,
                    opacity: isStandingInside ? 0.92 : 0,
                    transform: isStandingInside ? "scale(1)" : "scale(0.62)",
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none block rounded-full transition-all duration-400 ease-out"
                  style={{
                    position: "absolute",
                    inset: 14,
                    border: `2px solid ${theme.accent}`,
                    opacity: isStandingInside ? 0.78 : 0,
                    transform: isStandingInside ? "scale(1)" : "scale(0.55)",
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* 2. PITCHED SKYLIGHT ROOF (Left & Right Slopes + Track Lights) */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 625,
            height: roomLength,
            transformOrigin: "0% 0%",
            transform: "translate3d(-595px, -300px, 340px) rotateZ(-16deg) rotateX(-90deg)",
            background: theme.ceilingBg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            padding: "90px 46px",
          }}
        >
          {Array.from({ length: skylightCount }).map((_, i) => (
            <div
              key={`sky-l-${i}`}
              style={{
                height: 220,
                border: `10px solid ${theme.skylightBorder}`,
                background: theme.skylightPane,
                boxShadow: theme.isDark ? "0 0 28px rgba(200, 162, 255, 0.14)" : "none",
              }}
            />
          ))}
        </div>

        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 625,
            height: roomLength,
            transformOrigin: "100% 0%",
            transform: "translate3d(-30px, -300px, 340px) rotateZ(16deg) rotateX(-90deg)",
            background: theme.ceilingBg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-around",
            padding: "90px 46px",
          }}
        >
          {Array.from({ length: skylightCount }).map((_, i) => (
            <div
              key={`sky-r-${i}`}
              style={{
                height: 220,
                border: `10px solid ${theme.skylightBorder}`,
                background: theme.skylightPane,
                boxShadow: theme.isDark ? "0 0 28px rgba(200, 162, 255, 0.14)" : "none",
              }}
            />
          ))}
        </div>

        {/* Center Hanging Crossbar Track Light */}
        {Array.from({ length: Math.min(4, skylightCount) }).map((_, i) => {
          const tz = 30 - i * 440;
          return (
            <div
              key={`track-${i}`}
              aria-hidden="true"
              style={{
                position: "absolute",
                transform: `translate3d(-40px, -468px, ${tz}px)`,
                width: 80,
                height: 95,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div style={{ width: 8, height: 68, background: theme.trackFixture }} />
              <div style={{ width: 76, height: 10, background: theme.trackFixture, borderRadius: 3 }} />
            </div>
          );
        })}

        {/* 3. BACK WALL CENTERPIECE */}
        <div
          style={{
            position: "absolute",
            width: 1190,
            height: 520,
            transform: `translate3d(-595px, -300px, ${backWallZ}px)`,
            background: theme.wallBack,
            borderBottom: `1px solid ${theme.isDark ? "rgba(200,162,255,0.16)" : "rgba(0,0,0,0.08)"}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "48px 160px",
            textAlign: "left",
          }}
        >
          {/* Peaked gable extension */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              bottom: "100%",
              left: 0,
              right: 0,
              height: 175,
              background: theme.wallBack,
              clipPath: "polygon(0% 100%, 50% 4%, 100% 100%)",
            }}
          />

          <div
            style={{
              position: "relative",
              maxWidth: 480,
              padding: "20px 24px 24px",
              borderRight: `1.5px solid ${theme.isDark ? "rgba(200,162,255,0.35)" : "rgba(17,17,20,0.35)"}`,
              borderBottom: `1.5px solid ${theme.isDark ? "rgba(200,162,255,0.35)" : "rgba(17,17,20,0.35)"}`,
            }}
          >
            <div className="mb-3">
              <div
                className={`font-sans font-extrabold tracking-tight leading-none ${
                  count > 10 ? "text-5xl sm:text-6xl" : "text-3xl sm:text-4xl"
                }`}
                style={{ color: theme.textPrimary }}
              >
                {wallTitle}
              </div>
              <div
                className="font-mono text-xs uppercase tracking-[0.32em] font-semibold mt-1.5"
                style={{ color: theme.accent }}
              >
                {wallEyebrow}
              </div>
            </div>
            <div
              className="space-y-2.5 text-xs sm:text-[13px] font-sans leading-relaxed font-medium"
              style={{ color: theme.textSecondary }}
            >
              {wallParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        {/* 4. LEFT WALL + GENTLY ANGLED DISPLAY BAYS */}
        <div
          className="pointer-events-auto"
          style={{
            position: "absolute",
            width: roomLength,
            height: 520,
            transformOrigin: "0% 50%",
            transform: "translate3d(-595px, -300px, 340px) rotateY(90deg)",
            transformStyle: "preserve-3d",
            background: theme.wallSide,
          }}
        >
          {slots
            .filter((s) => s.side === "left")
            .map((slot) => {
              const isHighlighted = renderState.activeSlotIdx === slot.idx || hoveredSlotIdx === slot.idx;
              return (
                <div
                  key={`frame-l-${slot.item.id}-${slot.idx}`}
                  style={{
                    position: "absolute",
                    left: slot.wallLocalX,
                    top: 232,
                    transform: "translate(-50%, -50%) translateZ(68px) rotateY(-24deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <AdaptiveGalleryFrame
                    src={slot.item.image}
                    alt={slot.item.title}
                    title={slot.item.title}
                    subtitle={slot.item.countLabel}
                    theme={theme}
                    highlighted={isHighlighted}
                    maxWidth={245}
                    maxHeight={220}
                    onClick={() => walkToHotspotAndInspect(slot)}
                    onMouseEnter={() => setHoveredSlotIdx(slot.idx)}
                    onMouseLeave={() => setHoveredSlotIdx(-1)}
                  />
                </div>
              );
            })}
        </div>

        {/* 5. RIGHT WALL + GENTLY ANGLED DISPLAY BAYS */}
        <div
          className="pointer-events-auto"
          style={{
            position: "absolute",
            width: roomLength,
            height: 520,
            transformOrigin: "0% 50%",
            transform: `translate3d(595px, -300px, ${backWallZ}px) rotateY(-90deg)`,
            transformStyle: "preserve-3d",
            background: theme.wallSideRight,
          }}
        >
          {slots
            .filter((s) => s.side === "right")
            .map((slot) => {
              const isHighlighted = renderState.activeSlotIdx === slot.idx || hoveredSlotIdx === slot.idx;
              return (
                <div
                  key={`frame-r-${slot.item.id}-${slot.idx}`}
                  style={{
                    position: "absolute",
                    left: slot.wallLocalX,
                    top: 232,
                    transform: "translate(-50%, -50%) translateZ(68px) rotateY(24deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  <AdaptiveGalleryFrame
                    src={slot.item.image}
                    alt={slot.item.title}
                    title={slot.item.title}
                    subtitle={slot.item.countLabel}
                    theme={theme}
                    highlighted={isHighlighted}
                    maxWidth={245}
                    maxHeight={220}
                    onClick={() => walkToHotspotAndInspect(slot)}
                    onMouseEnter={() => setHoveredSlotIdx(slot.idx)}
                    onMouseLeave={() => setHoveredSlotIdx(-1)}
                  />
                </div>
              );
            })}
        </div>

        {/* 6. MUSEUM STANCHION BARRIERS (Left, Right & Back Railings) */}
        {/* Left Horizontal Rail */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: roomLength - 180,
            height: 8,
            transformOrigin: "0% 50%",
            transform: "translate3d(-460px, 146px, 260px) rotateY(90deg)",
            background: theme.stanchionColor,
          }}
        />
        {/* Right Horizontal Rail */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: roomLength - 180,
            height: 8,
            transformOrigin: "0% 50%",
            transform: `translate3d(460px, 146px, ${backWallZ + 100}px) rotateY(-90deg)`,
            background: theme.stanchionColor,
          }}
        />
        {/* Back Horizontal Rail */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            width: 920,
            height: 8,
            transform: `translate3d(-460px, 146px, ${backWallZ + 100}px)`,
            background: theme.stanchionColor,
          }}
        />
        {/* Stanchion Vertical Posts */}
        {Array.from({ length: sidePostCount }).map((_, idx) => {
          const pz = 250 - idx * stanchionStep;
          return (
            <React.Fragment key={`post-lr-${idx}`}>
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  width: 9,
                  height: 74,
                  transform: `translate3d(-464px, 146px, ${pz}px)`,
                  background: theme.stanchionColor,
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  width: 9,
                  height: 74,
                  transform: `translate3d(455px, 146px, ${pz}px)`,
                  background: theme.stanchionColor,
                }}
              />
            </React.Fragment>
          );
        })}
        {backPostPositions.map((bx) => (
          <div
            key={`post-b-${bx}`}
            aria-hidden="true"
            style={{
              position: "absolute",
              width: 9,
              height: 74,
              transform: `translate3d(${bx - 4}px, 146px, ${backWallZ + 100}px)`,
              background: theme.stanchionColor,
            }}
          />
        ))}

        {/* 7. ANIMATED SCRIBBLY EXPLORER IN 3D FLOOR COORDINATES */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            transform: `translate3d(${renderState.x}px, 220px, ${renderState.z}px) translate(-50%, -94%)`,
            pointerEvents: "none",
            zIndex: 30,
          }}
        >
          <ScribbleCharacter
            width={116}
            height={152}
            inkColor={theme.inkColor}
            secondaryInk={theme.inkSecondary}
            shadowColor={theme.inkShadow}
            isWalking={renderState.isWalking}
            headingAngle={renderState.headingAngle}
            speedRatio={renderState.speedRatio}
          />
        </div>
      </div>

      {/* Active Hotspot Action Prompt Floating Cleanly at Top Center During Camera Focus */}
      {activeSlot && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => onInspectExhibit?.(activeSlot.item, activeSlot.idx)}
            className="flex items-center gap-2.5 px-4 py-2 rounded-full border shadow-lg font-sans text-xs sm:text-sm font-medium cursor-pointer transition-all hover:scale-105"
            style={{
              background: theme.hudBg,
              borderColor: theme.hotspotActiveBorder,
              color: theme.textPrimary,
              backdropFilter: "blur(10px)",
            }}
          >
            <span>
              {mode === "years"
                ? `Enter ${activeSlot.item.title}`
                : "See details"}
            </span>
            <span
              className="px-1.5 py-0.5 rounded border text-[11px] font-mono leading-none"
              style={{
                borderColor: theme.hudBorder,
                color: theme.textSecondary,
              }}
            >
              &crarr;
            </span>
          </button>
        </div>
      )}

      {/* Bottom Keyboard Legend HUD Matching Reference Video */}
      <div
        className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center gap-6 px-4 py-2 rounded-xl pointer-events-none"
        style={{ color: theme.textPrimary }}
      >
        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>Move</span>
          <div className="grid grid-cols-3 gap-0.5 w-[66px]">
            <span />
            <span
              className="h-5 rounded-[3px] border flex items-center justify-center text-[10px]"
              style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
            >
              &uarr;
            </span>
            <span />
            <span
              className="h-5 rounded-[3px] border flex items-center justify-center text-[10px]"
              style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
            >
              &larr;
            </span>
            <span
              className="h-5 rounded-[3px] border flex items-center justify-center text-[10px]"
              style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
            >
              &darr;
            </span>
            <span
              className="h-5 rounded-[3px] border flex items-center justify-center text-[10px]"
              style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
            >
              &rarr;
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>Open/Close Menu</span>
          <span
            className="px-2 h-6 rounded-[3px] border flex items-center justify-center text-[10px] font-mono"
            style={{ borderColor: theme.hudBorder, background: theme.hudBg }}
          >
            ESC
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs font-sans font-medium">
          <span style={{ color: theme.textSecondary }}>
            {mode === "years" ? "Enter year" : "See details"}
          </span>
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
