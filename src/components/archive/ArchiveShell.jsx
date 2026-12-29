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
  accentColor = "#E5A93C",
  stageTint = "rgba(229, 169, 60, 0.08)",
  mainContent,
  dossierContent = null,
}) {
  return (
    <div
      className="relative w-full min-h-[calc(100vh-var(--aac-header-height,138px)-8px)] flex items-stretch"
      style={{
        background: `radial-gradient(ellipse 68% 50% at 24% 4%, ${stageTint}, transparent 68%), radial-gradient(ellipse 65% 48% at 78% 12%, color-mix(in srgb, var(--aac-teal) 14%, transparent), transparent 68%), linear-gradient(180deg, var(--aac-bg) 0%, var(--aac-bg) 100%)`,
      }}
    >
      {/* Subtle architectural perspective floor horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-44 z-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 90% 100% at 50% 100%, color-mix(in srgb, var(--aac-primary) 16%, var(--aac-teal)), transparent 72%)",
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
            className="hidden lg:block fixed left-3 bottom-3 z-30 w-[280px] overflow-hidden"
            style={{ top: "calc(var(--aac-header-height, 138px) + 12px)" }}
          >
            <div
              className="w-full h-full flex flex-col rounded-xl border backdrop-blur-xl shadow-2xl overflow-hidden"
              style={{
                background: "var(--aac-rail-bg)",
                borderColor: `color-mix(in srgb, ${accentColor} 40%, var(--aac-border))`,
              }}
            >
              <div
                className="px-3.5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0"
                style={{
                  background: `color-mix(in srgb, ${accentColor} 14%, var(--aac-bg-elevated))`,
                  borderColor: "var(--aac-border)",
                }}
              >
                <span
                  className="text-xs font-mono uppercase tracking-wider font-bold truncate"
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
                    className="p-1.5 rounded-md border cursor-pointer transition-colors"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaChevronLeft className="text-xs" />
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
              className="hidden lg:inline-flex items-center gap-2 fixed left-3 z-30 px-3.5 py-2 rounded-xl border backdrop-blur-md text-xs font-mono font-bold shadow-xl cursor-pointer transition-transform hover:scale-[1.03]"
              style={{
                top: "calc(var(--aac-header-height, 138px) + 12px)",
                background: "var(--aac-teal)",
                borderColor: "var(--aac-teal)",
                color: "#FFFFFF",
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

      {/* Viewport-Docked Slide-In Right Dossier (Always Cleared Below Navbar + Sub-Bar) */}
      {dossierContent ? (
        <div
          className="pointer-events-none fixed bottom-3 right-3 left-3 lg:left-auto z-40 flex justify-end"
          style={{ top: "calc(var(--aac-header-height, 138px) + 12px)" }}
        >
          {dossierContent}
        </div>
      ) : null}
    </div>
  );
}
