import React from "react";
import { motion } from "framer-motion";
import AgenticBlueprintLoader from "./AgenticBlueprintLoader";
import { getBlueprintForPath } from "./blueprintRoutes";

// Kept as a no-op export for _app.js compatibility
export function preloadTunnelPhotos() {}

/**
 * GarcyHyperspaceLoader
 * Routes non-Home navigations into AgenticBlueprintLoader (Linux terminal -> wireframe cursor build),
 * and keeps transitions into Home (/ or /moment) clean/minimal so floating cards fly in directly.
 */
export default function GarcyHyperspaceLoader({ targetPath = "", onSequenceComplete }) {
  const blueprint = getBlueprintForPath(targetPath);

  if (blueprint.isHome) {
    return (
      <motion.div
        initial={{ opacity: 0.9 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
        className="fixed inset-0 z-[999] bg-black pointer-events-auto"
        aria-busy="true"
      />
    );
  }

  return (
    <AgenticBlueprintLoader
      targetPath={targetPath}
      onSequenceComplete={onSequenceComplete}
    />
  );
}
