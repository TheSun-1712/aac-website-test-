import React from "react";

const WING_OPTIONS = [
  { id: "all", label: "All Wings" },
  { id: "competition", label: "Competitions" },
  { id: "research", label: "Research & IP" },
  { id: "institutional", label: "Institutional" },
  { id: "collaborations", label: "Collaborations" },
];

/**
 * AchievementsMenuOverlay
 * Clean minimalist ESC / MENU drawer allowing visitors to jump between:
 * - Level 1: 3D Years Gallery Hall
 * - Level 2: Year-Specific 3D Room or 2D Staggered Wall Gallery
 * - Year selection (2026..2018, Heritage) & Wing filters
 */
export default function AchievementsMenuOverlay({
  open = false,
  theme,
  viewLevel = "years", // "years" | "year-3d" | "year-2d"
  selectedYear = null,
  availableYears = [],
  selectedWing = "all",
  onClose,
  onSelectYearsHall,
  onSelectYear,
  onSelectYearMode,
  onSelectWing,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      style={{
        background: theme.isDark ? "rgba(7, 6, 11, 0.86)" : "rgba(235, 235, 238, 0.88)",
        color: theme.textPrimary,
      }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border p-6 sm:p-8 shadow-2xl space-y-6"
        style={{
          background: theme.isDark ? "#120F1B" : "#F5F5F7",
          borderColor: theme.hudBorder,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: theme.hudBorder }}>
          <div>
            <h2 className="font-sans font-extrabold text-2xl sm:text-3xl tracking-tight">
              Gallery Navigation
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-full border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
            style={{ borderColor: theme.hudBorder, color: theme.textPrimary }}
          >
            Close (ESC)
          </button>
        </div>

        {/* View Mode Switcher */}
        <div className="space-y-2.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            Space View
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectYearsHall();
                onClose();
              }}
              className="px-4 py-2 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
              style={
                viewLevel === "years"
                  ? {
                      background: theme.accent,
                      color: theme.isDark ? "#09070D" : "#FFFFFF",
                      borderColor: theme.accent,
                    }
                  : { borderColor: theme.hudBorder, color: theme.textPrimary }
              }
            >
              3D Years Hall
            </button>

            {selectedYear && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onSelectYearMode("year-3d");
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  style={
                    viewLevel === "year-3d"
                      ? {
                          background: theme.accent,
                          color: theme.isDark ? "#09070D" : "#FFFFFF",
                          borderColor: theme.accent,
                        }
                      : { borderColor: theme.hudBorder, color: theme.textPrimary }
                  }
                >
                  {selectedYear} &bull; 3D Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectYearMode("year-2d");
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  style={
                    viewLevel === "year-2d"
                      ? {
                          background: theme.accent,
                          color: theme.isDark ? "#09070D" : "#FFFFFF",
                          borderColor: theme.accent,
                        }
                      : { borderColor: theme.hudBorder, color: theme.textPrimary }
                  }
                >
                  {selectedYear} &bull; 2D Wall Gallery
                </button>
              </>
            )}
          </div>
        </div>

        {/* Direct Year Selection */}
        <div className="space-y-2.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            Enter Year Gallery
          </div>
          <div className="flex flex-wrap gap-2">
            {availableYears.map((yr) => {
              const isSelected = selectedYear === yr && viewLevel !== "years";
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    onSelectYear(yr);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  style={
                    isSelected
                      ? {
                          background: theme.accent,
                          color: theme.isDark ? "#09070D" : "#FFFFFF",
                          borderColor: theme.accent,
                        }
                      : { borderColor: theme.hudBorder, color: theme.textPrimary }
                  }
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>

        {/* Wing Filter */}
        <div className="space-y-2.5">
          <div className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: theme.textSecondary }}>
            Category Wing Filter
          </div>
          <div className="flex flex-wrap gap-2">
            {WING_OPTIONS.map((w) => {
              const isSelected = selectedWing === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWing(w.id)}
                  className="px-3.5 py-1.5 rounded-lg border font-mono text-xs font-bold uppercase tracking-wider cursor-pointer transition-all"
                  style={
                    isSelected
                      ? {
                          background: theme.accent,
                          color: theme.isDark ? "#09070D" : "#FFFFFF",
                          borderColor: theme.accent,
                        }
                      : { borderColor: theme.hudBorder, color: theme.textSecondary }
                  }
                >
                  {w.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
