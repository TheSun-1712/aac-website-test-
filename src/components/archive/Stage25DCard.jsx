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
  accentColor = "var(--aac-primary)",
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
        : `color-mix(in srgb, ${accentColor} 38%, var(--aac-border))`;

  const cardTintSurface = isSelected
    ? `linear-gradient(165deg, color-mix(in srgb, ${accentColor} 20%, var(--aac-surface)) 0%, var(--aac-surface) 100%)`
    : `linear-gradient(165deg, color-mix(in srgb, ${accentColor} 12%, var(--aac-surface)) 0%, var(--aac-surface) 100%)`;

  const depthShadow = isSelected
    ? `0 22px 46px -12px var(--aac-shadow-card), 0 0 0 1.5px ${accentColor}, 0 0 28px -8px color-mix(in srgb, ${accentColor} 42%, transparent)`
    : hoverState.active
      ? `0 20px 42px -12px var(--aac-shadow-card), 0 0 20px -8px color-mix(in srgb, ${accentColor} 30%, transparent)`
      : `inset 0 1px 0 color-mix(in srgb, var(--aac-text-primary) 10%, transparent), 0 14px 32px -12px var(--aac-shadow-card)`;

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
              background: "var(--aac-card-back)",
              borderColor: "var(--aac-border)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 translate-x-[2.5px] translate-y-[2.5px] rounded-xl border"
            style={{
              background: "var(--aac-card-back)",
              borderColor: "var(--aac-border)",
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
          background: cardTintSurface,
          borderColor: activeBorderColor,
          boxShadow: depthShadow,
          color: "var(--aac-text-primary)",
        }}
      >
        {/* Top Multi-Tone Machined Accent Band */}
        <div
          className="h-2 w-full shrink-0 transition-opacity"
          style={{
            background: isSelected
              ? accentColor
              : `linear-gradient(90deg, ${accentColor} 0%, color-mix(in srgb, ${accentColor} 62%, var(--aac-teal)) 65%, color-mix(in srgb, ${accentColor} 35%, var(--aac-burgundy)) 100%)`,
            opacity: 1,
          }}
        />

        {/* Cursor-Tracked Specular Architectural Sheen */}
        {!reducedMotion && hoverState.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
            style={{
              background: `radial-gradient(360px circle at ${hoverState.gx}% ${hoverState.gy}%, color-mix(in srgb, var(--aac-text-primary) 7%, transparent), transparent 65%)`,
            }}
          />
        )}

        {/* Card Interior */}
        <div className="relative z-0 flex-1 flex flex-col">{children}</div>
      </div>

      {/* Stepped Color-Tinted Museum Pedestal Lip for Plinth / Easel Variants */}
      {(variant === "plinth" || variant === "easel") && (
        <div
          aria-hidden="true"
          className="mx-3 h-3 rounded-b-lg border-x border-b flex items-center justify-center transition-colors"
          style={{
            background: `linear-gradient(180deg, color-mix(in srgb, ${accentColor} 20%, var(--aac-bg-elevated)) 0%, var(--aac-bg-elevated) 100%)`,
            borderColor: isSelected ? accentColor : `color-mix(in srgb, ${accentColor} 40%, var(--aac-border))`,
            boxShadow: "0 8px 16px -6px var(--aac-shadow-card)",
          }}
        >
          {plinthFooter || (
            <span
              className="h-[2px] w-12 rounded-full"
              style={{ background: isSelected ? accentColor : "var(--aac-border)" }}
            />
          )}
        </div>
      )}
    </div>
  );
}
