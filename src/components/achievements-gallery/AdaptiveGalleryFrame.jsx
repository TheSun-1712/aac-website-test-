import React, { useMemo, useState } from "react";

/**
 * AdaptiveGalleryFrame
 * Museum-grade bevelled gallery frame that probes each photo's natural aspect ratio
 * on load and sizes both the frame molding and passe-partout mat around the full,
 * uncropped original resolution image.
 */
export default function AdaptiveGalleryFrame({
  src,
  alt = "Exhibit",
  title = "",
  subtitle = "",
  theme,
  highlighted = false,
  maxWidth = 280,
  maxHeight = 250,
  showPlacard = true,
  isLightbox = false,
  imgFilter = "none",
  imgOpacity = 1,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = "",
  style = {},
}) {
  const [ratio, setRatio] = useState(1.33);
  const [broken, setBroken] = useState(false);

  const dims = useMemo(() => {
    const safeRatio = Math.max(0.55, Math.min(2.15, ratio || 1.33));
    let imgW = maxWidth;
    let imgH = imgW / safeRatio;
    if (imgH > maxHeight) {
      imgH = maxHeight;
      imgW = imgH * safeRatio;
    }
    return {
      imgW: Math.round(imgW),
      imgH: Math.round(imgH),
    };
  }, [ratio, maxWidth, maxHeight]);

  const effectiveSrc = broken ? "/images/pic.webp" : src;
  const matPad = isLightbox ? 14 : 10;
  const bezelPad = isLightbox ? 12 : 8;

  return (
    <div
      className={`flex flex-col items-center ${className}`}
      style={style}
    >
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        aria-label={title ? `View ${title}` : alt}
        className={`relative group transition-all duration-300 text-left ${
          onClick ? "cursor-pointer" : "cursor-default"
        }`}
        style={{
          padding: bezelPad,
          background: theme.frameBevel,
          borderRadius: isLightbox ? 6 : 4,
          border: `1.5px solid ${
            highlighted ? theme.accent : theme.frameInnerBorder
          }`,
          boxShadow: highlighted
            ? `0 22px 48px ${theme.isDark ? "rgba(200,162,255,0.22)" : "rgba(0,0,0,0.28)"}, 0 0 0 3px ${theme.hotspotActiveBg}`
            : theme.frameShadow,
          transform: highlighted && !isLightbox ? "scale(1.045) translateY(-4px)" : "scale(1)",
        }}
      >
        {/* Subtle top highlight keyline inside molding */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[2px] rounded-[3px] border"
          style={{
            borderColor: theme.isDark
              ? "rgba(255, 255, 255, 0.08)"
              : "rgba(255, 255, 255, 0.14)",
          }}
        />

        {/* Museum Passe-Partout Inner Mat */}
        <div
          style={{
            padding: matPad,
            background: theme.frameInnerMat,
            border: `1px solid ${theme.frameInnerBorder}`,
            boxShadow: theme.isDark
              ? "inset 0 2px 10px rgba(0, 0, 0, 0.6)"
              : "inset 0 1px 6px rgba(0, 0, 0, 0.14)",
          }}
        >
          {/* Crisp Recessed Cutout Aperture Hugging Exact Natural Aspect Ratio */}
          <div
            className="relative overflow-hidden flex items-center justify-center"
            style={{
              width: isLightbox ? undefined : dims.imgW,
              height: isLightbox ? undefined : dims.imgH,
              background: isLightbox
                ? "transparent"
                : theme.isDark
                  ? "#0D0B14"
                  : "#ECECEE",
              boxShadow: isLightbox ? "none" : "inset 0 0 0 1px rgba(0,0,0,0.18)",
            }}
          >
            <img
              src={effectiveSrc}
              alt={alt}
              loading="eager"
              decoding="sync"
              onLoad={(e) => {
                const nw = e.currentTarget.naturalWidth;
                const nh = e.currentTarget.naturalHeight;
                if (nw > 0 && nh > 0) {
                  setRatio(nw / nh);
                }
              }}
              onError={() => setBroken(true)}
              className={
                isLightbox
                  ? "max-w-[76vw] sm:max-w-[54vw] lg:max-w-[46vw] max-h-[58vh] lg:max-h-[70vh] w-auto h-auto object-contain block"
                  : "w-full h-full object-contain block"
              }
              style={{
                filter: imgFilter,
                opacity: imgOpacity,
              }}
            />
          </div>
        </div>
      </button>

      {/* Clean Gallery Wall Placard Beneath Frame */}
      {showPlacard && title && (
        <div
          className="mt-2.5 px-3 py-1.5 rounded-md border text-center max-w-[285px] shadow-sm transition-colors"
          style={{
            background: theme.placardBg,
            borderColor: highlighted ? theme.accent : theme.placardBorder,
            backdropFilter: "blur(6px)",
          }}
        >
          <div
            className="font-sans font-extrabold text-xs sm:text-[13px] leading-snug line-clamp-2"
            style={{ color: theme.textPrimary }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              className="font-mono text-[10px] uppercase tracking-wider font-bold mt-0.5 truncate"
              style={{ color: theme.accent }}
            >
              {subtitle}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
