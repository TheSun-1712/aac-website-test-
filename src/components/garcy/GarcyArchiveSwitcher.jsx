import React, { useState } from "react";
import { FaListUl, FaCube } from "react-icons/fa";
import GarcyEditorialArchive from "./GarcyEditorialArchive";
import Garcy3DZoomGallery from "./Garcy3DZoomGallery";

/**
 * GarcyArchiveSwitcher (Option D: Dual-Mode Toggle)
 * Defaults to Editorial Index (Option A) with a clean [ Index | 3D Spotlight ]
 * toggle pill so visitors can switch to the 3D fly-through anytime.
 */
export default function GarcyArchiveSwitcher({
  items = [],
  category = "events", // "events" | "news" | "achievements"
}) {
  const [viewMode, setViewMode] = useState("index"); // "index" | "spotlight"

  return (
    <div className="space-y-6">
      {/* Top View Mode Toggle Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-end">
        <div
          className="inline-flex items-center p-1 rounded-xl border shadow-md"
          style={{
            background: "var(--surface)",
            borderColor: "var(--garcy-border)",
          }}
          role="tablist"
          aria-label="View mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "index"}
            onClick={() => setViewMode("index")}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[11px] font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
            style={
              viewMode === "index"
                ? {
                    background: "var(--garcy-accent)",
                    color: "#08090C",
                  }
                : {
                    color: "var(--garcy-hud)",
                  }
            }
          >
            <FaListUl className="text-[10px]" />
            <span>Index</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "spotlight"}
            onClick={() => setViewMode("spotlight")}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[11px] font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
            style={
              viewMode === "spotlight"
                ? {
                    background: "var(--garcy-accent)",
                    color: "#08090C",
                  }
                : {
                    color: "var(--garcy-hud)",
                  }
            }
          >
            <FaCube className="text-[10px]" />
            <span>3D Spotlight</span>
          </button>
        </div>
      </div>

      {/* Active View */}
      {viewMode === "index" ? (
        <GarcyEditorialArchive items={items} category={category} />
      ) : (
        <Garcy3DZoomGallery items={items} category={category} />
      )}
    </div>
  );
}
