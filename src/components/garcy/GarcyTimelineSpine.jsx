import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { FaArrowRight, FaCalendarAlt, FaMapMarkerAlt, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

/**
 * GarcyTimelineSpine (Option C: Chronological Gold Timeline Spine)
 * Anchors items along a central vertical gold rail grouped by Year,
 * alternating left and right with varied editorial proportions.
 */
export default function GarcyTimelineSpine({
  items = [],
  category = "events", // "events" | "news" | "achievements"
}) {
  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setModalItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const getItemYear = (item) => {
    if (!item) return "2024";
    if (item.year) {
      const m = String(item.year).match(/\d{4}/);
      if (m) return m[0];
    }
    if (item.publishedAt) {
      const d = new Date(item.publishedAt);
      if (!isNaN(d.getTime())) return String(d.getFullYear());
    }
    if (item.date) {
      const m = String(item.date).match(/\d{4}/);
      if (m) return m[0];
    }
    return "2024";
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

  const getItemHref = (item) => {
    if (!item) return null;
    if (item.path || item.link || item.ctaLink) return item.path || item.link || item.ctaLink;
    if (category === "news" && (item.id || item._id)) return `/News/${item.id || item._id}`;
    if (category === "achievements" && (item.id || item._id)) return `/Achievements/${item.id || item._id}`;
    if (category === "events" && (item.slug || item.id || item._id)) return `/Events/${item.slug || item.id || item._id}`;
    return null;
  };

  const getItemDesc = (item) =>
    item?.description ||
    item?.content ||
    item?.detailedDescription ||
    item?.desc ||
    "Explore full details and outcomes from this AAC milestone.";

  const groupedByYear = useMemo(() => {
    const map = new Map();
    items.forEach((item, originalIdx) => {
      const yr = getItemYear(item);
      if (!map.has(yr)) map.set(yr, []);
      map.get(yr).push({ item, originalIdx });
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [items]);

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

  let runningIndex = 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      {/* Vertical Gold Spine */}
      <div
        aria-hidden="true"
        className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px md:-translate-x-1/2"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--garcy-accent) 8%, var(--garcy-accent) 92%, transparent)",
          opacity: 0.45,
        }}
      />

      <div className="space-y-14">
        {groupedByYear.map(([year, entries]) => (
          <div key={year} className="relative space-y-10">
            {/* Year Milestone Badge on Spine */}
            <div className="relative z-10 flex items-center md:justify-center pl-12 md:pl-0">
              <div
                className="px-5 py-1.5 rounded-full border shadow-lg font-serif italic font-bold text-lg sm:text-xl tracking-wide"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--garcy-accent)",
                  color: "var(--garcy-accent)",
                  boxShadow: "0 0 24px rgba(197, 155, 39, 0.2)",
                }}
              >
                {year}
              </div>
            </div>

            {/* Alternating Left / Right Timeline Entries */}
            <div className="space-y-10">
              {entries.map(({ item, originalIdx }) => {
                const isLeft = runningIndex % 2 === 0;
                const isCompact = runningIndex % 3 === 2;
                runningIndex += 1;

                const href = getItemHref(item);
                const img = resolveItemImage(item.mainImageUrl || item.image || item.img, category, originalIdx);
                const badge = item.category || item.categories || item.type || category;
                const dateStr = getItemDate(item);

                const cardInner = (
                  <article
                    className={`rounded-2xl border overflow-hidden shadow-xl transition-all duration-300 group hover:border-[#C8A2FF]/75 ${
                      isCompact ? "p-5 sm:p-6" : ""
                    }`}
                    style={{
                      background: "var(--surface)",
                      borderColor: "var(--garcy-border)",
                    }}
                  >
                    {!isCompact && (
                      <div className="relative h-48 sm:h-52 overflow-hidden bg-black/15">
                        <img
                          src={img}
                          alt={item.title || item.event}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/pic.webp";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                        <span className="absolute bottom-3 left-4 font-mono text-[9.5px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-black/75 text-[#C8A2FF] border border-[#C8A2FF]/40 font-bold">
                          {badge}
                        </span>
                      </div>
                    )}

                    <div className={isCompact ? "space-y-3" : "p-5 sm:p-6 space-y-3"}>
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]" style={{ color: "var(--garcy-hud)" }}>
                        <span className="flex items-center gap-1.5">
                          <FaCalendarAlt style={{ color: "var(--garcy-accent)" }} />
                          {dateStr}
                        </span>
                        {isCompact && (
                          <span
                            className="uppercase tracking-wider px-2 py-0.5 rounded border"
                            style={{ color: "var(--garcy-accent)", borderColor: "rgba(200,162,255,0.35)" }}
                          >
                            {badge}
                          </span>
                        )}
                      </div>

                      <h3
                        className="font-sans font-extrabold text-lg sm:text-xl leading-snug group-hover:text-[#C8A2FF] transition-colors"
                        style={{ color: "var(--cloud-white)" }}
                      >
                        {item.title || item.event}
                      </h3>

                      {(item.location || item.venue || item.registry) && (
                        <div className="flex items-center gap-1.5 font-mono text-[11px]" style={{ color: "var(--garcy-hud)" }}>
                          <FaMapMarkerAlt style={{ color: "var(--garcy-accent)" }} />
                          <span>{item.location || item.venue || item.registry}</span>
                        </div>
                      )}

                      <p className="text-xs sm:text-sm leading-relaxed line-clamp-3" style={{ color: "var(--garcy-hud)" }}>
                        {getItemDesc(item)}
                      </p>

                      <div className="pt-2 flex items-center justify-between border-t" style={{ borderColor: "var(--garcy-border)" }}>
                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--garcy-accent)" }}>
                          {item.ctaText || "Explore Entry"}
                        </span>
                        <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" style={{ color: "var(--garcy-accent)" }} />
                      </div>
                    </div>
                  </article>
                );

                return (
                  <div
                    key={item.id || item._id || originalIdx}
                    className="relative grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-14 items-center pl-12 md:pl-0"
                  >
                    {/* Spine Node Dot */}
                    <div
                      aria-hidden="true"
                      className="absolute left-[18px] md:left-1/2 top-8 w-3.5 h-3.5 rounded-full md:-translate-x-1/2 z-10 border-2"
                      style={{
                        background: "var(--bg)",
                        borderColor: "var(--garcy-accent)",
                        boxShadow: "0 0 12px rgba(197, 155, 39, 0.55)",
                      }}
                    />

                    {/* Left Slot */}
                    <div className={isLeft ? "md:pr-4" : "hidden md:block"}>
                      {isLeft &&
                        (href ? (
                          <Link href={href} className="block">
                            {cardInner}
                          </Link>
                        ) : (
                          <div onClick={() => setModalItem({ item, img })} className="cursor-pointer">
                            {cardInner}
                          </div>
                        ))}
                    </div>

                    {/* Right Slot */}
                    <div className={!isLeft ? "md:pl-4" : "hidden md:block"}>
                      {!isLeft &&
                        (href ? (
                          <Link href={href} className="block">
                            {cardInner}
                          </Link>
                        ) : (
                          <div onClick={() => setModalItem({ item, img })} className="cursor-pointer">
                            {cardInner}
                          </div>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Fallback Detail Modal */}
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
                {modalItem.item.category || modalItem.item.categories || category} {"//"} {getItemDate(modalItem.item)}
              </span>
              <h3 className="font-sans font-extrabold text-2xl">{modalItem.item.title || modalItem.item.event}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--garcy-hud)" }}>
                {getItemDesc(modalItem.item)}
              </p>
              {getItemHref(modalItem.item) && (
                <div className="pt-2">
                  <Link
                    href={getItemHref(modalItem.item)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase"
                    style={{ background: "var(--garcy-accent)", color: "#08090C" }}
                  >
                    <span>Open Full Page</span>
                    <FaExternalLinkAlt className="text-[10px]" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
