import React from "react";
import { motion } from "framer-motion";

// Kept as a no-op export for _app.js compatibility (image-wall tunnel removed)
export function preloadTunnelPhotos() {}

/**
 * GarcyHyperspaceLoader
 * Minimalist black page-transition screen with only the AAC club logo centered
 * and a lightweight GPU breathing pulse animation.
 */
export default function GarcyHyperspaceLoader() {
  return (
    <motion.div
      initial={{ opacity: 0.92 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[999] bg-black flex items-center justify-center overflow-hidden select-none pointer-events-auto"
      aria-live="polite"
      aria-busy="true"
    >
      <img
        src="/images/AAC3.png"
        alt="AAC Logo"
        draggable={false}
        className="aac-loader-logo w-24 h-24 sm:w-28 sm:h-28 object-contain"
      />

      <style jsx>{`
        .aac-loader-logo {
          will-change: transform, opacity;
          animation: aacLogoPulse 1.3s ease-in-out infinite alternate;
        }

        @keyframes aacLogoPulse {
          0% {
            transform: scale(0.94);
            opacity: 0.78;
          }
          100% {
            transform: scale(1.06);
            opacity: 1;
          }
        }
      `}</style>
    </motion.div>
  );
}
