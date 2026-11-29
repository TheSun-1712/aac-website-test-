import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaArrowRight, FaCalendarAlt, FaMapMarkerAlt, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

/**
 * GarcyEditorialArchive (Option A: Interactive Editorial Index + Floating Hover Preview)
 * Replaces one-by-one 3D gallery with a high-density, scannable typographic index
 * paired with a live sticky/floating preview card that crossfades on row hover.
 */
export default function GarcyEditorialArchive({
  items = [],
  category = "events", // "events" | "news" | "achievements"
}) {
  const [hoveredIdx, setHoveredIdx] = useState(0);
  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    setHoveredIdx(0);
  }, [items.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setModalItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!items || items.length === 0) {
    return (
      <div
        className="max-w-6xl mx-auto px-4 py-20 text-center rounded-2xl border"
        style={{
          background: "var(--surface)",
          borderColor: "var(--garcy-border)",
          color: "var(--garcy-hud)",
        }}
      >
        <p className="font-mono text-xs uppercase tracking-widest">
          No {category} entries match the current filter.
        </p>
      </div>
    );
  }

  const activeIndex = Math.min(hoveredIdx, items.length - 1);
  const activeItem = items[activeIndex];
  const activeImg = resolveItemImage(
    activeItem?.mainImageUrl || activeItem?.image || activeItem?.img,
    category,
    activeIndex
  );

  const getItemHref = (item) => {
    if (!item) return null;
    if (item.path || item.link || item.ctaLink) return item.path || item.link || item.ctaLink;
    if (category === "news" && (item.id || item._id)) return `/News/${item.id || item._id}`;
    if (category === "achievements" && (item.id || item._id)) return `/Achievements/${item.id || item._id}`;
    if (category === "events" && (item.slug || item.id || item._id)) return `/Events/${item.slug || item.id || item._id}`;
    return null;
  };

  const getItemDate = (item) => {
    if (!item) return "";
    if (item.date) return item.date;
    if (item.publishedAt) {
      try {
        return new Date(item.publishedAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      } catch {
        return String(item.publishedAt);
      }
    }
    return item.year || "2024–2025";
  };

  const activeHref = getItemHref(activeItem);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* LEFT: HIGH-DENSITY EDITORIAL INDEX */}
        <div
          className="lg:col-span-7 border-t"
          style={{ borderColor: "var(--garcy-border)" }}
        >
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            const title = item.title || item.event || "Untitled Entry";
            const badge = item.category || item.categories || item.type || category;
            const dateStr = getItemDate(item);
            const href = getItemHref(item);

            const rowContent = (
              <div
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                className="group flex items-center justify-between gap-4 py-4 px-3 sm:px-4 border-b transition-all duration-200 cursor-pointer"
                style={{
                  borderColor: "var(--garcy-border)",
                  background: isActive ? "rgba(197, 155, 39, 0.08)" : "transparent",
                }}
              >
                <div className="flex items-baseline gap-4 min-w-0 flex-1">
                  <span
                    className="font-mono text-[11px] font-bold flex-shrink-0 w-7"
                    style={{ color: isActive ? "var(--garcy-accent)" : "var(--garcy-hud)" }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3
                      className="font-sans font-bold text-sm sm:text-base truncate transition-colors"
                      style={{
                        color: isActive ? "var(--garcy-accent)" : "var(--cloud-white)",
                      }}
                    >
                      {title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span
                        className="font-mono text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded border"
                        style={{
                          color: "var(--garcy-accent)",
                          borderColor: "rgba(197, 155, 39, 0.3)",
                          background: "rgba(197, 155, 39, 0.08)",
                        }}
                      >
                        {badge}
                      </span>
                      <span
                        className="font-mono text-[10px]"
                        style={{ color: "var(--garcy-hud)" }}
                      >
                        {dateStr}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs transition-transform duration-200 flex-shrink-0 ${
                    isActive ? "translate-x-1" : ""
                  }`}
                  style={{ color: isActive ? "var(--garcy-accent)" : "var(--garcy-hud)" }}
                >
                  <FaArrowRight />
                </span>
              </div>
            );

            return href ? (
              <Link key={item.id || item._id || idx} href={href} className="block">
                {rowContent}
              </Link>
            ) : (
              <div
                key={item.id || item._id || idx}
                onClick={() => setModalItem({ item, img: resolveItemImage(item.mainImageUrl || item.image || item.img, category, idx) })}
              >
                {rowContent}
              </div>
            );
          })}
        </div>

        {/* RIGHT: STICKY FLOATING PREVIEW CARD */}
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          {activeItem && (
            <div
              className="rounded-2xl border overflow-hidden shadow-2xl transition-all duration-300"
              style={{
                background: "var(--surface)",
                borderColor: "var(--garcy-border)",
              }}
            >
              {/* Preview Image */}
              <div className="relative h-60 sm:h-68 overflow-hidden bg-black/10">
                <img
                  key={activeImg}
                  src={activeImg}
                  alt={activeItem.title || activeItem.event || "Preview"}
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = "/images/pic.webp";
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full bg-black/65 text-[#E5A93C] border border-[#E5A93C]/40 font-bold">
                    {activeItem.category || activeItem.categories || activeItem.type || category}
                  </span>
                  <span className="font-mono text-[10px] text-white/85 flex items-center gap-1.5">
                    <FaCalendarAlt className="text-[#E5A93C]" />
                    {getItemDate(activeItem)}
                  </span>
                </div>
              </div>

              {/* Preview Details */}
              <div className="p-6 space-y-4">
                <h3
                  className="font-sans font-extrabold text-xl sm:text-2xl leading-snug"
                  style={{ color: "var(--cloud-white)" }}
                >
                  {activeItem.title || activeItem.event}
                </h3>

                {(activeItem.location || activeItem.venue || activeItem.registry) && (
                  <div
                    className="flex items-center gap-2 text-xs font-mono"
                    style={{ color: "var(--garcy-hud)" }}
                  >
                    <FaMapMarkerAlt style={{ color: "var(--garcy-accent)" }} />
                    <span>{activeItem.location || activeItem.venue || activeItem.registry}</span>
                  </div>
                )}

                <p
                  className="text-xs sm:text-sm leading-relaxed line-clamp-4 font-sans"
                  style={{ color: "var(--garcy-hud)" }}
                >
                  {activeItem.description ||
                    activeItem.content ||
                    activeItem.detailedDescription ||
                    activeItem.desc ||
                    "Explore full details and outcomes from this AAC milestone."}
                </p>

                <div className="pt-2">
                  {activeHref ? (
                    <Link
                      href={activeHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all"
                      style={{
                        background: "var(--garcy-accent)",
                        color: "#08090C",
                      }}
                    >
                      <span>{activeItem.ctaText || "Open Full Story"}</span>
                      <FaExternalLinkAlt className="text-[10px]" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setModalItem({ item: activeItem, img: activeImg })}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer"
                      style={{
                        background: "var(--garcy-accent)",
                        color: "#08090C",
                      }}
                    >
                      <span>Read Details</span>
                      <FaArrowRight className="text-[10px]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fallback Detail Modal when no dedicated route exists */}
      {modalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border overflow-hidden shadow-2xl max-h-[88vh] flex flex-col"
            style={{
              background: "var(--surface)",
              borderColor: "var(--garcy-border)",
              color: "var(--cloud-white)",
            }}
          >
            <div className="relative h-64 flex-shrink-0">
              <img
                src={modalItem.img}
                alt={modalItem.item.title || modalItem.item.event}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-black/70 text-white flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3">
              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--garcy-accent)" }}>
                {modalItem.item.category || modalItem.item.categories || category} // {getItemDate(modalItem.item)}
              </span>
              <h3 className="font-sans font-extrabold text-2xl">{modalItem.item.title || modalItem.item.event}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--garcy-hud)" }}>
                {modalItem.item.description || modalItem.item.content || modalItem.item.detailedDescription || modalItem.item.desc}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
