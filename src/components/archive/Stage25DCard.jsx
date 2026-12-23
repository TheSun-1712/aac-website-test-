import React, { useRef, useState, useEffect } from "react";

/**
 * Stage25DCard
 * Interactive GPU-composited 2.5D physical surface wrapper supporting three
 * architectural variants without requiring WebGL or camera orbiting:
 * - "monograph": layered ivory/slate academic folio with stacked paper-edge ridges
 * - "easel": curved studio press frame with bronze perimeter lip & subtle rest tilt
 * - "plinth": museum display plaque mounted on a stepped dark-stone & bronze base
 */
export default function Stage25DCard({
  variant = "plinth",
  accentColor = "#B97858",
  isSelected = false,
  isHighlighted = false,
  tiltBiasDeg = 0,
  disableSelfTilt = false,
  onClick,
  children,
  plinthFooter = null,
  className = "",
}) {
  const cardRef = useRef(null);
  const [hoverState, setHoverState] = useState({ active: false, rx: 0, ry: 0, gx: 50, gy: 50 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const handleMouseMove = (e) => {
    if (reducedMotion || disableSelfTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const ry = (px - 0.5) * 6.5;
    const rx = (0.5 - py) * 5.0;
    setHoverState({
      active: true,
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handleMouseLeave = () => {
    if (disableSelfTilt) return;
    setHoverState({ active: false, rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  // Gentle idle 2.5D depth angle that straightens cleanly when hovered or selected
  const restRotateX = isSelected || hoverState.active ? 0 : 2.2;
  const restRotateY = isSelected || hoverState.active ? 0 : tiltBiasDeg;
  const translateY = isSelected ? -6 : hoverState.active ? -5 : 0;
  const scale = isSelected ? 1.015 : hoverState.active ? 1.01 : 1;

  const transformStyle =
    reducedMotion || disableSelfTilt
      ? { transformStyle: "preserve-3d" }
      : {
          transform: `perspective(1200px) rotateX(${
            hoverState.active ? hoverState.rx : restRotateX
          }deg) rotateY(${
            hoverState.active ? hoverState.ry : restRotateY
          }deg) translateY(${translateY}px) scale(${scale})`,
          transformStyle: "preserve-3d",
        };

  const activeBorderColor = isSelected
    ? accentColor
    : isHighlighted
      ? accentColor
      : hoverState.active
        ? accentColor
        : "rgba(240, 237, 227, 0.14)";

  const depthShadow = isSelected
    ? `0 22px 46px -12px rgba(0, 0, 0, 0.72), 0 0 0 1px ${accentColor}, 0 0 28px -8px ${accentColor}55`
    : hoverState.active
      ? `0 20px 42px -12px rgba(0, 0, 0, 0.68), 0 0 20px -8px ${accentColor}38`
      : "0 14px 32px -12px rgba(0, 0, 0, 0.62)";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative transition-transform duration-300 ease-out will-change-transform ${className}`}
      style={transformStyle}
    >
      {/* Back Extruded Paper Layers for Monograph Variant */}
      {variant === "monograph" && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-[5px] translate-y-[5px] rounded-xl border"
            style={{
              background: "#2A2C26",
              borderColor: "rgba(233, 224, 207, 0.14)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[2.5px] rounded-xl border"
            style={{
              background: "#31332C",
              borderColor: "rgba(233, 224, 207, 0.18)",
            }}
          />
        </>
      )}

      {/* Main Physical Interactive Card Surface */}
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.(e);
          }
        }}
        aria-pressed={isSelected}
        className="relative w-full text-left rounded-xl border overflow-hidden cursor-pointer transition-all duration-300 flex flex-col focus:outline-none focus-visible:ring-2"
        style={{
          background:
            variant === "easel"
              ? "linear-gradient(165deg, #2D2E28 0%, #23241F 100%)"
              : variant === "monograph"
                ? "linear-gradient(165deg, #2C2E28 0%, #22241F 100%)"
                : "linear-gradient(165deg, #2E2E28 0%, #22231E 100%)",
          borderColor: activeBorderColor,
          boxShadow: depthShadow,
        }}
      >
        {/* Top Machined Metallic / Spine Trim */}
        <div
          className="h-1.5 w-full shrink-0 transition-opacity"
          style={{
            background: isSelected
              ? accentColor
              : `linear-gradient(90deg, ${accentColor}, rgba(136, 107, 73, 0.65))`,
            opacity: isSelected || hoverState.active || isHighlighted ? 1 : 0.72,
          }}
        />

        {/* Cursor-Tracked Specular Architectural Sheen */}
        {!reducedMotion && hoverState.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              background: `radial-gradient(360px circle at ${hoverState.gx}% ${hoverState.gy}%, rgba(240, 237, 227, 0.08), transparent 65%)`,
            }}
          />
        )}

        {/* Card Interior */}
        <div className="relative z-0 flex-1 flex flex-col">{children}</div>
      </div>

      {/* Stepped Museum Pedestal Lip for Plinth / Easel Variants */}
      {(variant === "plinth" || variant === "easel") && (
        <div
          aria-hidden="true"
          className="mx-3 h-2.5 rounded-b-lg border-x border-b flex items-center justify-center transition-colors"
          style={{
            background:
              variant === "plinth"
                ? "linear-gradient(180deg, #3A3931 0%, #252620 100%)"
                : "linear-gradient(180deg, #323029 0%, #22231E 100%)",
            borderColor: isSelected
              ? accentColor
              : "rgba(136, 107, 73, 0.45)",
            boxShadow: "0 8px 16px -6px rgba(0,0,0,0.65)",
          }}
        >
          {plinthFooter || (
            <span
              className="h-[2px] w-12 rounded-full"
              style={{ background: isSelected ? accentColor : "rgba(136, 107, 73, 0.5)" }}
            />
          )}
        </div>
      )}
    </div>
  );
}
