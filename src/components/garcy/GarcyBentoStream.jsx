import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FaArrowRight, FaCalendarAlt, FaMapMarkerAlt, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

/**
 * GarcyBentoStream (Option B: Asymmetric Editorial Bento / Magazine Stream)
 * Curated magazine-style asymmetric layout:
 * - Hero Spotlight (full-width 12-col feature)
 * - Alternating wide split cards, tall vertical feature blocks, and compact dossier strips
 */
export default function GarcyBentoStream({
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

  const getItemDesc = (item) =>
    item?.description ||
    item?.content ||
    item?.detailedDescription ||
    item?.desc ||
    "Explore full details and outcomes from this AAC milestone.";

  const renderCardLink = (item, idx, children, className = "") => {
    const href = getItemHref(item);
    const img = resolveItemImage(item.mainImageUrl || item.image || item.img, category, idx);
    return href ? (
      <Link href={href} className={`block group ${className}`}>
        {children}
      </Link>
    ) : (
      <div
        onClick={() => setModalItem({ item, img })}
        className={`group cursor-pointer ${className}`}
      >
        {children}
      </div>
    );
  };

  const heroItem = items[0];
  const heroImg = resolveItemImage(heroItem.mainImageUrl || heroItem.image || heroItem.img, category, 0);
  const restItems = items.slice(1);

  // Chunk remaining items into repeating 5-item magazine bands
  const bands = [];
  for (let i = 0; i < restItems.length; i += 5) {
    bands.push({
      startIndex: i + 1,
      slice: restItems.slice(i, i + 5),
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* 01 // HERO SPOTLIGHT */}
      {renderCardLink(
        heroItem,
        0,
        <article
          className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border overflow-hidden shadow-2xl transition-all duration-300 hover:border-[#C59B27]/70"
          style={{
            background: "var(--surface)",
            borderColor: "var(--garcy-border)",
          }}
        >
          <div className="lg:col-span-7 relative h-72 sm:h-96 lg:h-[420px] overflow-hidden bg-black/15">
            <img
              src={heroImg}
              alt={heroItem.title || heroItem.event}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = "/images/pic.webp";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
            <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-[#E5A93C]/40 text-[#E5A93C] font-mono text-[10px] font-bold uppercase tracking-widest">
              FEATURED // {heroItem.category || heroItem.categories || category}
            </span>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 font-mono text-[11px]" style={{ color: "var(--garcy-hud)" }}>
                <FaCalendarAlt style={{ color: "var(--garcy-accent)" }} />
                <span>{getItemDate(heroItem)}</span>
              </div>

              <h2
                className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight transition-colors group-hover:text-[#C59B27]"
                style={{ color: "var(--cloud-white)" }}
              >
                {heroItem.title || heroItem.event}
              </h2>

              {(heroItem.location || heroItem.venue || heroItem.registry) && (
                <div className="flex items-center gap-2 font-mono text-xs" style={{ color: "var(--garcy-hud)" }}>
                  <FaMapMarkerAlt style={{ color: "var(--garcy-accent)" }} />
                  <span>{heroItem.location || heroItem.venue || heroItem.registry}</span>
                </div>
              )}

              <p className="text-sm leading-relaxed line-clamp-4 font-sans" style={{ color: "var(--garcy-hud)" }}>
                {getItemDesc(heroItem)}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: "var(--garcy-border)" }}>
              <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--garcy-accent)" }}>
                {heroItem.ctaText || "Read Full Feature"}
              </span>
              <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1.5" style={{ color: "var(--garcy-accent)" }} />
            </div>
          </div>
        </article>
      )}

      {/* ASYMMETRIC MAGAZINE BANDS */}
      {bands.map((band, bIdx) => {
        const s = band.slice;
        const base = band.startIndex;

        return (
          <div key={bIdx} className="space-y-8">
            {/* Row A: Wide Horizontal Split (7 cols) + Tall Vertical Feature (5 cols) */}
            {(s[0] || s[1]) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {s[0] &&
                  renderCardLink(
                    s[0],
                    base,
                    <article
                      className="h-full grid grid-cols-1 sm:grid-cols-12 rounded-2xl border overflow-hidden shadow-lg transition-all duration-300 hover:border-[#C59B27]/60"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--garcy-border)",
                      }}
                    >
                      <div className="sm:col-span-6 relative min-h-[220px] overflow-hidden bg-black/15">
                        <img
                          src={resolveItemImage(s[0].mainImageUrl || s[0].image || s[0].img, category, base)}
                          alt={s[0].title || s[0].event}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/pic.webp";
                          }}
                        />
                      </div>
                      <div className="sm:col-span-6 p-6 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded border"
                              style={{
                                color: "var(--garcy-accent)",
                                borderColor: "rgba(197,155,39,0.35)",
                              }}
                            >
                              {s[0].category || s[0].categories || category}
                            </span>
                            <span className="font-mono text-[10px]" style={{ color: "var(--garcy-hud)" }}>
                              {getItemDate(s[0])}
                            </span>
                          </div>
                          <h3
                            className="font-sans font-bold text-lg sm:text-xl leading-snug group-hover:text-[#C59B27] transition-colors"
                            style={{ color: "var(--cloud-white)" }}
                          >
                            {s[0].title || s[0].event}
                          </h3>
                          <p className="text-xs leading-relaxed line-clamp-3" style={{ color: "var(--garcy-hud)" }}>
                            {getItemDesc(s[0])}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider font-bold" style={{ color: "var(--garcy-accent)" }}>
                          <span>Explore</span>
                          <FaArrowRight className="text-[9px] group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </article>,
                    s[1] ? "lg:col-span-7" : "lg:col-span-12"
                  )}

                {s[1] &&
                  renderCardLink(
                    s[1],
                    base + 1,
                    <article
                      className="h-full flex flex-col rounded-2xl border overflow-hidden shadow-lg transition-all duration-300 hover:border-[#C59B27]/60"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--garcy-border)",
                      }}
                    >
                      <div className="relative h-52 overflow-hidden bg-black/15">
                        <img
                          src={resolveItemImage(s[1].mainImageUrl || s[1].image || s[1].img, category, base + 1)}
                          alt={s[1].title || s[1].event}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/pic.webp";
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-4 font-mono text-[10px] uppercase tracking-wider text-[#E5A93C] font-bold">
                          {s[1].category || s[1].categories || category} // {getItemDate(s[1])}
                        </span>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h3
                            className="font-sans font-bold text-lg leading-snug group-hover:text-[#C59B27] transition-colors mb-2"
                            style={{ color: "var(--cloud-white)" }}
                          >
                            {s[1].title || s[1].event}
                          </h3>
                          <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "var(--garcy-hud)" }}>
                            {getItemDesc(s[1])}
                          </p>
                        </div>
                        <div className="flex items-center justify-end">
                          <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" style={{ color: "var(--garcy-accent)" }} />
                        </div>
                      </div>
                    </article>,
                    "lg:col-span-5"
                  )}
              </div>
            )}

            {/* Row B: Asymmetric Trio — Typographic Dossier (4 cols) + Visual Spotlight (5 cols) + Compact Stack (3 cols) */}
            {(s[2] || s[3] || s[4]) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {s[2] &&
                  renderCardLink(
                    s[2],
                    base + 2,
                    <article
                      className="h-full p-6 rounded-2xl border flex flex-col justify-between gap-4 transition-all duration-300 hover:border-[#C59B27]/60"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--garcy-border)",
                      }}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-serif italic text-3xl font-bold" style={{ color: "var(--garcy-accent)" }}>
                            {String(base + 3).padStart(2, "0")}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--garcy-hud)" }}>
                            {getItemDate(s[2])}
                          </span>
                        </div>
                        <h3
                          className="font-sans font-extrabold text-xl leading-snug group-hover:text-[#C59B27] transition-colors"
                          style={{ color: "var(--cloud-white)" }}
                        >
                          {s[2].title || s[2].event}
                        </h3>
                        <p className="text-xs leading-relaxed line-clamp-4" style={{ color: "var(--garcy-hud)" }}>
                          {getItemDesc(s[2])}
                        </p>
                      </div>
                      <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: "var(--garcy-border)" }}>
                        <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--garcy-accent)" }}>
                          {s[2].category || s[2].categories || category}
                        </span>
                        <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" style={{ color: "var(--garcy-accent)" }} />
                      </div>
                    </article>,
                    s[3] || s[4] ? "lg:col-span-4" : "lg:col-span-12"
                  )}

                {s[3] &&
                  renderCardLink(
                    s[3],
                    base + 3,
                    <article
                      className="h-full relative min-h-[260px] rounded-2xl border overflow-hidden shadow-lg transition-all duration-300 hover:border-[#C59B27]/60"
                      style={{ borderColor: "var(--garcy-border)" }}
                    >
                      <img
                        src={resolveItemImage(s[3].mainImageUrl || s[3].image || s[3].img, category, base + 3)}
                        alt={s[3].title || s[3].event}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src = "/images/pic.webp";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                      <div className="relative z-10 h-full p-6 flex flex-col justify-end gap-2">
                        <span className="font-mono text-[9.5px] uppercase tracking-widest text-[#E5A93C] font-bold">
                          {s[3].category || s[3].categories || category} &bull; {getItemDate(s[3])}
                        </span>
                        <h3 className="font-sans font-bold text-lg sm:text-xl text-[#FAF6ED] leading-snug group-hover:text-[#E5A93C] transition-colors">
                          {s[3].title || s[3].event}
                        </h3>
                      </div>
                    </article>,
                    s[4] ? "lg:col-span-5" : "lg:col-span-8"
                  )}

                {s[4] &&
                  renderCardLink(
                    s[4],
                    base + 4,
                    <article
                      className="h-full p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-all duration-300 hover:border-[#C59B27]/60"
                      style={{
                        background: "var(--surface)",
                        borderColor: "var(--garcy-border)",
                      }}
                    >
                      <div className="relative h-32 rounded-xl overflow-hidden bg-black/15">
                        <img
                          src={resolveItemImage(s[4].mainImageUrl || s[4].image || s[4].img, category, base + 4)}
                          alt={s[4].title || s[4].event}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "/images/pic.webp";
                          }}
                        />
                      </div>
                      <div>
                        <div className="font-mono text-[9.5px] uppercase tracking-wider mb-1" style={{ color: "var(--garcy-accent)" }}>
                          {getItemDate(s[4])}
                        </div>
                        <h3
                          className="font-sans font-bold text-base leading-snug line-clamp-2 group-hover:text-[#C59B27] transition-colors"
                          style={{ color: "var(--cloud-white)" }}
                        >
                          {s[4].title || s[4].event}
                        </h3>
                      </div>
                    </article>,
                    "lg:col-span-3"
                  )}
              </div>
            )}
          </div>
        );
      })}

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
                {modalItem.item.category || modalItem.item.categories || category} // {getItemDate(modalItem.item)}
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
