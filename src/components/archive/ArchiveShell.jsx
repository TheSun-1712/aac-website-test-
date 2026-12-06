import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaChevronLeft, FaBars, FaTimes } from "react-icons/fa";

/**
 * ArchiveShell
 * Edge-to-edge architectural stage layout supporting 2.5D Spatial View and Compact List View:
 * - Slim collapsible 280px sticky/docked left directory rail (open by default on desktop)
 * - Atmospheric full-width 2.5D workspace stage with radial overhead architectural glow
 * - Viewport-fixed slide-in right dossier overlay when an item is selected
 * - Slide-over drawer for mobile viewports
 */
export default function ArchiveShell({
  directoryTitle = "Directory",
  directoryContent,
  directoryOpen = true,
  onSetDirectoryOpen,
  mobileDrawerOpen = false,
  onSetMobileDrawerOpen,
  recordCount = 0,
  accentColor = "#B97858",
  stageTint = "rgba(185, 120, 88, 0.08)",
  mainContent,
  dossierContent = null,
}) {
  return (
    <div
      className="relative w-full min-h-[calc(100vh-108px)] flex items-stretch"
      style={{
        background: `radial-gradient(ellipse 85% 55% at 58% 0%, ${stageTint}, transparent 70%), linear-gradient(180deg, #242521 0%, #1E1F1B 100%)`,
      }}
    >
      {/* Subtle architectural perspective floor horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 z-0 opacity-30"
        style={{
          background:
            "radial-gradient(ellipse 90% 100% at 50% 100%, rgba(136, 107, 73, 0.12), transparent 72%)",
        }}
      />

      {/* Sticky Collapsible Left Rail (Desktop) */}
      <AnimatePresence initial={false}>
        {directoryOpen ? (
          <motion.aside
            key="desktop-rail"
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            aria-label={directoryTitle}
            className="hidden lg:block fixed left-3 top-[114px] bottom-3 z-30 w-[280px] overflow-hidden"
          >
            <div
              className="w-full h-full flex flex-col rounded-xl border backdrop-blur-xl shadow-2xl overflow-hidden"
              style={{
                background: "rgba(36, 37, 33, 0.9)",
                borderColor: "rgba(240, 237, 227, 0.16)",
              }}
            >
              <div
                className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0"
                style={{ borderColor: "rgba(240, 237, 227, 0.1)" }}
              >
                <span
                  className="text-[11px] font-mono uppercase tracking-wider font-bold truncate"
                  style={{ color: accentColor }}
                >
                  {directoryTitle} ({recordCount})
                </span>
                {onSetDirectoryOpen && (
                  <button
                    type="button"
                    onClick={() => onSetDirectoryOpen(false)}
                    title="Collapse side directory"
                    aria-label="Collapse side directory"
                    className="p-1.5 rounded-md border cursor-pointer transition-colors hover:bg-white/10"
                    style={{
                      borderColor: "rgba(240, 237, 227, 0.14)",
                      color: "var(--aac-text-secondary)",
                    }}
                  >
                    <FaChevronLeft className="text-[10px]" />
                  </button>
                )}
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-3.5">
                {directoryContent}
              </div>
            </div>
          </motion.aside>
        ) : (
          onSetDirectoryOpen && (
            <button
              type="button"
              onClick={() => onSetDirectoryOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 fixed left-3 top-[116px] z-30 px-3 py-2 rounded-xl border backdrop-blur-md text-[11px] font-mono font-semibold shadow-xl cursor-pointer hover:bg-white/10"
              style={{
                background: "rgba(36, 37, 33, 0.88)",
                borderColor: "rgba(240, 237, 227, 0.16)",
                color: "var(--aac-text-primary)",
              }}
            >
              <FaBars style={{ color: accentColor }} />
              <span>{directoryTitle}</span>
            </button>
          )
        )}
      </AnimatePresence>

      {/* Main 2.5D Interactive Workspace (no CSS transform/overflow-y so sticky works smoothly) */}
      <div className="relative z-10 flex-1 min-w-0">
        {mainContent}
      </div>

      {/* Mobile Full-Height Searchable Directory Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm lg:hidden flex"
            onClick={() => onSetMobileDrawerOpen?.(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[86%] max-w-sm h-full overflow-y-auto p-5 border-r"
              style={{
                background: "var(--aac-surface)",
                borderColor: "var(--aac-border)",
              }}
            >
              <div
                className="flex items-center justify-between mb-4 pb-3 border-b"
                style={{ borderColor: "var(--aac-border)" }}
              >
                <span
                  className="font-mono text-xs uppercase tracking-wider font-bold"
                  style={{ color: accentColor }}
                >
                  {directoryTitle} ({recordCount})
                </span>
                <button
                  type="button"
                  onClick={() => onSetMobileDrawerOpen?.(false)}
                  className="p-2 cursor-pointer"
                  aria-label={`Close ${directoryTitle}`}
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  <FaTimes />
                </button>
              </div>
              {directoryContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Viewport-Docked Slide-In Right Dossier */}
      {dossierContent ? (
        <div className="pointer-events-none fixed top-[114px] bottom-3 right-3 left-3 lg:left-auto z-40 flex justify-end">
          {dossierContent}
        </div>
      ) : null}
    </div>
  );
}
