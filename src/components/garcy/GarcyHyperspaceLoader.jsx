import React, { useEffect } from "react";
import { motion } from "framer-motion";

// Pre-sized lightweight assets so the photo tunnel walls stay crisp and pre-decoded
const TUNNEL_PHOTOS = [
  "/images/pic.webp",
  "/images/8.webp",
  "/images/AAC1.png",
  "/images/AAC2.png",
  "/images/AAC3.png",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
  "https://res.cloudinary.com/aacgriet/image/upload/w_320,c_fill,q_auto,f_auto/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
];

let preloadStarted = false;

export function preloadTunnelPhotos() {
  if (typeof window === "undefined" || preloadStarted) return;
  preloadStarted = true;

  const startPreload = () => {
    TUNNEL_PHOTOS.forEach((src) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    });
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(startPreload, { timeout: 2000 });
  } else {
    setTimeout(startPreload, 400);
  }
}

// 4 continuous concentric hexagonal rings (24 GPU layers instead of 40) forming a 3D photo-wall corridor
const RINGS = 4;
const FACETS = 6;
const CYCLE_DURATION = 2.4; // seconds per full corridor pass

const TUNNEL_RINGS = Array.from({ length: RINGS }, (_, rIdx) => {
  const ringDelay = -(rIdx / RINGS) * CYCLE_DURATION;
  const ringTwistDeg = (rIdx % 2) * (180 / FACETS);
  const facets = Array.from({ length: FACETS }, (_, fIdx) => {
    const angleDeg = (fIdx / FACETS) * 360 + ringTwistDeg;
    const src = TUNNEL_PHOTOS[(rIdx * FACETS + fIdx) % TUNNEL_PHOTOS.length];
    return { angleDeg, src, id: `r${rIdx}-f${fIdx}` };
  });
  return { ringDelay, facets, id: `ring-${rIdx}` };
});

/**
 * GarcyHyperspaceLoader
 * Pure GPU-composited 3D CSS perspective photo-wall tunnel that stays silky 60fps
 * even while Next.js hydrates the destination page, opening cleanly at the center portal.
 */
export default function GarcyHyperspaceLoader() {
  useEffect(() => {
    preloadTunnelPhotos();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.12 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[999] overflow-hidden select-none pointer-events-auto flex items-center justify-center"
      style={{
        background: "radial-gradient(circle at center, #2D2E28 0%, #1C1D19 42%, #11120F 100%)",
        perspective: "920px",
        perspectiveOrigin: "50% 50%",
      }}
      aria-live="polite"
      aria-busy="true"
    >
      {/* Subtle receding corridor speed rails */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle at center, rgba(185, 120, 88, 0.14) 0px, rgba(185, 120, 88, 0.14) 1px, transparent 1px, transparent 78px)",
          maskImage: "radial-gradient(circle at center, transparent 6%, black 65%, transparent 98%)",
          WebkitMaskImage: "radial-gradient(circle at center, transparent 6%, black 65%, transparent 98%)",
        }}
      />

      {/* Concentric 3D Photo-Wall Tunnel Rings running purely on GPU transform3d */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        {TUNNEL_RINGS.map((ring) => (
          <div
            key={ring.id}
            className="aac-tunnel-ring"
            style={{
              animationDelay: `${ring.ringDelay}s`,
            }}
          >
            {ring.facets.map((facet) => (
              <div
                key={facet.id}
                className="aac-tunnel-facet"
                style={{
                  transform: `rotate(${facet.angleDeg}deg) translateY(calc(-1 * var(--tunnel-r, 270px))) rotateX(-72deg)`,
                }}
              >
                <img
                  src={facet.src}
                  alt=""
                  draggable={false}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(17,18,15,0.12) 0%, rgba(17,18,15,0.52) 100%)",
                  }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Central Destination Portal Glow (no center progress card or text clutter) */}
      <div
        aria-hidden="true"
        className="aac-tunnel-portal pointer-events-none"
      />

      <style jsx>{`
        .aac-tunnel-ring {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 0;
          height: 0;
          --tunnel-r: clamp(190px, 28vw, 340px);
          transform-style: preserve-3d;
          will-change: transform, opacity;
          animation: aacTunnelFly ${CYCLE_DURATION}s linear infinite;
        }

        .aac-tunnel-facet {
          position: absolute;
          left: calc(-0.5 * clamp(150px, 21vw, 250px));
          top: calc(-0.5 * clamp(110px, 15vw, 175px));
          width: clamp(150px, 21vw, 250px);
          height: clamp(110px, 15vw, 175px);
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(221, 175, 141, 0.34);
          box-shadow: 0 0 24px rgba(0, 0, 0, 0.55);
          background: #242521;
          backface-visibility: hidden;
          transform-origin: center center;
        }

        .aac-tunnel-portal {
          position: absolute;
          left: 50%;
          top: 50%;
          width: clamp(110px, 16vw, 180px);
          height: clamp(110px, 16vw, 180px);
          transform: translate(-50%, -50%);
          border-radius: 9999px;
          background: radial-gradient(
            circle at center,
            rgba(240, 237, 227, 0.42) 0%,
            rgba(221, 175, 141, 0.24) 36%,
            rgba(185, 120, 88, 0.08) 65%,
            transparent 100%
          );
          box-shadow: 0 0 70px 18px rgba(185, 120, 88, 0.24);
          animation: aacPortalPulse 1.4s ease-in-out infinite alternate;
        }

        @keyframes aacTunnelFly {
          0% {
            transform: translate3d(0, 0, -1450px) rotateZ(-14deg) scale(0.28);
            opacity: 0;
          }
          18% {
            opacity: 0.72;
          }
          72% {
            opacity: 0.96;
          }
          100% {
            transform: translate3d(0, 0, 760px) rotateZ(8deg) scale(1.65);
            opacity: 0;
          }
        }

        @keyframes aacPortalPulse {
          from {
            transform: translate(-50%, -50%) scale(0.92);
            opacity: 0.75;
          }
          to {
            transform: translate(-50%, -50%) scale(1.08);
            opacity: 1;
          }
        }
      `}</style>
    </motion.div>
  );
}
