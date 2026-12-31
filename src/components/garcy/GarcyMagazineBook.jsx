import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaTimes,
  FaBookmark,
  FaBookOpen,
  FaSearch,
  FaSlidersH,
  FaStream,
} from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

if (typeof window !== "undefined") {
  void import("./GarcyBook3DCanvas");
}

const GarcyBook3DCanvas = dynamic(() => import("./GarcyBook3DCanvas"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-screen min-h-[700px] flex items-center justify-center relative"
      style={{
        perspective: "1400px",
        background: "radial-gradient(ellipse at 25% 18%, #261A12 0%, #140D09 55%, #0A0706 100%)",
      }}
    >
      <div
        className="w-[310px] sm:w-[350px] h-[420px] sm:h-[470px] rounded-r-xl rounded-l-sm border flex flex-col items-center justify-center p-6 text-center shadow-2xl"
        style={{
          background: "linear-gradient(155deg, #1A202D 0%, #141923 55%, #0B0E15 100%)",
          borderColor: "rgba(200, 158, 70, 0.55)",
          transform: "rotateX(16deg) rotateY(-12deg)",
          boxShadow: "-12px 24px 48px rgba(0,0,0,0.55), 8px 0 0 #FAF8F3",
        }}
      >
        <div
          className="w-20 h-20 rounded-full border-2 flex items-center justify-center mb-4 font-serif italic font-bold text-2xl"
          style={{ borderColor: "#C89E46", color: "#C89E46" }}
        >
          AAC
        </div>
        <div
          className="text-2xl font-serif font-bold tracking-tight"
          style={{ color: "#FAF8F3" }}
        >
          CHRONICLE
        </div>
        <span
          className="text-xs font-mono font-bold uppercase tracking-widest animate-pulse mt-1"
          style={{ color: "#C89E46" }}
        >
          Setting Up Study Desk...
        </span>
      </div>
    </div>
  ),
});

/**
 * GarcyMagazineBook
 * Full-viewport 3D study desk with unified spreadIndex state (0 = cover, 1 = contents, 2..N+1 = events),
 * left Contents bookmark dock, right collapsible Search & Filter ledger, and click-to-enlarge lightbox.
 */
export default function GarcyMagazineBook({
  items = [],
  category = "events",
  filterKey = "",
  searchTerm = "",
  onSearchChange,
  categoryFilter = "all",
  onCategoryChange,
  categories = [],
  selectedYear = "all",
  onYearChange,
  availableYears = [],
  viewMode = "magazine",
  onViewModeChange,
  totalCount = 0,
}) {
  // Unified book spread position: 0 = Closed Cover, 1 = Index, 2+ = Event i (i = spreadIndex - 2)
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [programTurn, setProgramTurn] = useState({ trigger: 0, dir: "next", target: 0 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const initialFilterKeyRef = useRef(filterKey);
  const hasFilterInteractedRef = useRef(false);

  const maxSpread = items.length + 1;
  const bookState =
    spreadIndex === 0 ? "cover" : spreadIndex === 1 ? "contents" : "event";
  const activeIdx = Math.max(0, Math.min(items.length - 1, spreadIndex - 2));

  const requestSpreadTurn = (nextSpread) => {
    const clamped = Math.max(0, Math.min(maxSpread, nextSpread));
    if (clamped === spreadIndex) return;
    // Direct Cover <-> Index or step +/- 1 triggers animated flip unless jumping from/to Cover directly
    if (spreadIndex === 0 || clamped === 0) {
      setSpreadIndex(clamped);
      setPhotoIdx(0);
      setContentsOpen(false);
      return;
    }
    const dir = clamped > spreadIndex ? "next" : "prev";
    setProgramTurn((p) => ({
      trigger: p.trigger + 1,
      dir,
      target: clamped,
    }));
    setContentsOpen(false);
  };

  const handlePrev = () => {
    if (spreadIndex > 0) requestSpreadTurn(spreadIndex - 1);
  };

  const handleNext = () => {
    if (spreadIndex < maxSpread) requestSpreadTurn(spreadIndex + 1);
  };

  // Only flip to Event 1 when user explicitly changes search/category/year AFTER mount
  useEffect(() => {
    if (!hasFilterInteractedRef.current) {
      if (filterKey === initialFilterKeyRef.current) return;
      hasFilterInteractedRef.current = true;
    }
    if (!items || items.length === 0) return;
    setSpreadIndex(2);
    setPhotoIdx(0);
  }, [filterKey, items]);

  const activeItem = items[activeIdx] || null;

  const eventGallery = useMemo(() => {
    if (!activeItem) return [];
    const rawList =
      Array.isArray(activeItem.galleryImages) && activeItem.galleryImages.length > 0
        ? activeItem.galleryImages
        : Array.isArray(activeItem.images) && activeItem.images.length > 0
          ? activeItem.images
          : [
            resolveItemImage(
              activeItem.mainImageUrl || activeItem.image || activeItem.img,
              category,
              activeIdx
            ),
          ];
    return rawList.filter(Boolean);
  }, [activeItem, category, activeIdx]);

  const currentPhoto =
    eventGallery[Math.min(photoIdx, Math.max(0, eventGallery.length - 1))] ||
    "/images/pic.webp";

  // Keyboard navigation for spreads & lightbox
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (lightboxOpen) {
        if (e.key === "Escape") setLightboxOpen(false);
        else if (e.key === "ArrowRight" && eventGallery.length > 1) {
          setPhotoIdx((p) => (p + 1) % eventGallery.length);
        } else if (e.key === "ArrowLeft" && eventGallery.length > 1) {
          setPhotoIdx((p) => (p - 1 + eventGallery.length) % eventGallery.length);
        }
        return;
      }
      if (e.key === "Escape" && (contentsOpen || ledgerOpen)) {
        setContentsOpen(false);
        setLedgerOpen(false);
        return;
      }
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const hasActiveFilter =
    Boolean(searchTerm.trim()) ||
    categoryFilter !== "all" ||
    selectedYear !== "all";

  return (
    <div className="w-full h-screen min-h-[700px] relative overflow-hidden">
      {/* FULL-SCREEN 3D STUDY DESK & BOOK CANVAS */}
      {items.length > 0 ? (
        <GarcyBook3DCanvas
          spreadIndex={spreadIndex}
          items={items}
          photoIdx={photoIdx}
          galleryUrls={eventGallery}
          programTurn={programTurn}
          onCommitSpread={(nextIdx) => {
            setSpreadIndex(nextIdx);
            setPhotoIdx(0);
          }}
          onSelectPhoto={(idx) => {
            if (idx === photoIdx && eventGallery.length > 0) {
              setLightboxOpen(true);
            } else {
              setPhotoIdx(idx);
            }
          }}
          onStepPhoto={(delta) =>
            setPhotoIdx((p) =>
              eventGallery.length > 0
                ? (p + delta + eventGallery.length) % eventGallery.length
                : 0
            )
          }
          onInspectPhoto={() => {
            if (eventGallery.length > 0) setLightboxOpen(true);
          }}
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-6 text-center"
          style={{
            background: "radial-gradient(ellipse at 30% 20%, #241911 0%, #120C08 60%, #090605 100%)",
          }}
        >
          <p className="font-serif italic text-2xl mb-2" style={{ color: "#FAF8F3" }}>
            No matching archive entries
          </p>
          <p className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: "#C89E46" }}>
            Adjust or clear filters in the right ledger to reopen the chronicle
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange?.("");
              onCategoryChange?.("all");
              onYearChange?.("all");
            }}
            className="px-4 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
            style={{ background: "#C89E46", color: "#14100C" }}
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* =====================================================================
          LEFT FLOATING DOCK: BOOK CONTENTS, COVER & INDEX (THEMED TO DESK)
          ===================================================================== */}
      <div className="fixed sm:absolute left-4 sm:left-6 top-5 z-20 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setContentsOpen((o) => !o);
            setLedgerOpen(false);
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-serif text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer shadow-xl"
          style={{
            background: contentsOpen ? "#7F1D2B" : "rgba(21, 16, 12, 0.88)",
            borderColor: contentsOpen ? "#C89E46" : "rgba(200, 158, 70, 0.42)",
            color: "#FAF6EE",
            backdropFilter: "blur(8px)",
          }}
        >
          <FaBookmark className="text-[11px]" style={{ color: "#C89E46" }} />
          <span>Contents</span>
          {items.length > 0 && (
            <span className="font-mono text-[11px] opacity-80">
              ({bookState === "event" ? String(activeIdx + 1).padStart(2, "0") : bookState === "contents" ? "IDX" : "CVR"}/
              {String(items.length).padStart(2, "0")})
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => requestSpreadTurn(0)}
          className="px-3 py-2 rounded-xl border font-mono text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer shadow-lg"
          style={{
            background: spreadIndex === 0 ? "#C89E46" : "rgba(21, 16, 12, 0.82)",
            borderColor: spreadIndex === 0 ? "#C89E46" : "rgba(200, 158, 70, 0.3)",
            color: spreadIndex === 0 ? "#14100C" : "#DFD5C5",
            backdropFilter: "blur(8px)",
          }}
        >
          Cover
        </button>

        <button
          type="button"
          onClick={() => requestSpreadTurn(1)}
          className="px-3 py-2 rounded-xl border font-mono text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer shadow-lg"
          style={{
            background: spreadIndex === 1 ? "#7F1D2B" : "rgba(21, 16, 12, 0.82)",
            borderColor: spreadIndex === 1 ? "#C89E46" : "rgba(200, 158, 70, 0.3)",
            color: "#FAF6EE",
            backdropFilter: "blur(8px)",
          }}
        >
          Index
        </button>
      </div>

      {/* =====================================================================
          RIGHT FLOATING DOCK: COLLAPSIBLE ARCHIVE SEARCH & FILTER LEDGER
          ===================================================================== */}
      <div className="fixed sm:absolute right-4 sm:right-6 top-5 z-20 flex flex-col items-end">
        <button
          type="button"
          onClick={() => {
            setLedgerOpen((o) => !o);
            setContentsOpen(false);
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border font-serif text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer shadow-xl"
          style={{
            background: ledgerOpen ? "#7F1D2B" : "rgba(21, 16, 12, 0.88)",
            borderColor: ledgerOpen || hasActiveFilter ? "#C89E46" : "rgba(200, 158, 70, 0.42)",
            color: "#FAF6EE",
            backdropFilter: "blur(8px)",
          }}
        >
          <FaSlidersH className="text-[11px]" style={{ color: "#C89E46" }} />
          <span>Archive Search</span>
          {hasActiveFilter && (
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: "#C89E46" }}
              aria-label="Filters active"
            />
          )}
        </button>

        {ledgerOpen && (
          <div
            className="mt-2.5 w-[290px] sm:w-[325px] rounded-2xl border p-4 shadow-2xl space-y-3.5"
            style={{
              background: "rgba(20, 15, 11, 0.94)",
              borderColor: "rgba(200, 158, 70, 0.42)",
              color: "#FAF6EE",
              backdropFilter: "blur(12px)",
              boxShadow: "0 24px 48px rgba(0, 0, 0, 0.72)",
            }}
          >
            {/* Header + Count */}
            <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: "rgba(200, 158, 70, 0.22)" }}>
              <div>
                <div className="font-serif italic text-sm font-bold" style={{ color: "#C89E46" }}>
                  Archive Ledger
                </div>
                <div className="font-mono text-[11px]" style={{ color: "#B8AEA0" }}>
                  Showing {items.length} of {totalCount || items.length} records
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLedgerOpen(false)}
                className="p-1.5 rounded-lg border cursor-pointer"
                style={{ borderColor: "rgba(200, 158, 70, 0.25)", color: "#DFD5C5" }}
                aria-label="Close Archive Ledger"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>

            {/* Study Search Input */}
            <div className="relative">
              <FaSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
                style={{ color: "#C89E46" }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search title, venue, keyword..."
                className="w-full pl-8 pr-8 py-2 rounded-lg border text-xs font-sans focus:outline-none"
                style={{
                  background: "rgba(10, 8, 6, 0.7)",
                  borderColor: "rgba(200, 158, 70, 0.35)",
                  color: "#FAF6EE",
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 cursor-pointer"
                  style={{ color: "#B8AEA0" }}
                  aria-label="Clear search"
                >
                  <FaTimes className="text-[11px]" />
                </button>
              )}
            </div>

            {/* Categories */}
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: "#C89E46" }}>
                Collection
              </div>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = categoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onCategoryChange?.(cat.id)}
                      className="px-2.5 py-1 rounded-lg border text-[11px] font-serif font-semibold transition-all cursor-pointer"
                      style={{
                        background: active ? "#7F1D2B" : "rgba(255,255,255,0.04)",
                        borderColor: active ? "#C89E46" : "rgba(200, 158, 70, 0.22)",
                        color: active ? "#FAF6EE" : "#CFC5B6",
                      }}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chronological Years */}
            {availableYears.length > 2 && (
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest mb-1.5" style={{ color: "#C89E46" }}>
                  Chronicle Year
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableYears.map((yr) => {
                    const active = selectedYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => onYearChange?.(yr)}
                        className="px-2.5 py-1 rounded-md border font-mono text-[11px] font-bold transition-all cursor-pointer"
                        style={{
                          background: active ? "#C89E46" : "rgba(255,255,255,0.04)",
                          borderColor: active ? "#C89E46" : "rgba(200, 158, 70, 0.22)",
                          color: active ? "#14100C" : "#CFC5B6",
                        }}
                      >
                        {yr === "all" ? "All" : yr}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Mode Switch & Clear */}
            <div className="pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: "rgba(200, 158, 70, 0.22)" }}>
              <div
                className="inline-flex items-center p-0.5 rounded-lg border"
                style={{ background: "rgba(10, 8, 6, 0.7)", borderColor: "rgba(200, 158, 70, 0.28)" }}
              >
                <button
                  type="button"
                  onClick={() => onViewModeChange?.("magazine")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase font-bold cursor-pointer"
                  style={
                    viewMode === "magazine"
                      ? { background: "#7F1D2B", color: "#FAF6EE" }
                      : { color: "#B8AEA0" }
                  }
                >
                  <FaBookOpen className="text-[10px]" />
                  <span>3D Book</span>
                </button>
                <button
                  type="button"
                  onClick={() => onViewModeChange?.("timeline")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-mono uppercase font-bold cursor-pointer"
                  style={
                    viewMode === "timeline"
                      ? { background: "#7F1D2B", color: "#FAF6EE" }
                      : { color: "#B8AEA0" }
                  }
                >
                  <FaStream className="text-[10px]" />
                  <span>Timeline</span>
                </button>
              </div>

              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange?.("");
                    onCategoryChange?.("all");
                    onYearChange?.("all");
                  }}
                  className="text-[11px] font-mono underline cursor-pointer"
                  style={{ color: "#C89E46" }}
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SLIDE-OVER 3D MINI HARDCOVER CONTENTS BOOK DRAWER (LEFT SIDE) */}
      {contentsOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs flex items-start justify-start pt-16 pl-4 sm:pl-8 pr-4"
          onClick={() => setContentsOpen(false)}
        >
          <div
            className="mini-contents-book w-full max-w-[390px]"
            style={{ perspective: "1200px" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="mini-book-body relative rounded-r-xl rounded-l-sm border overflow-hidden transition-transform duration-500"
              style={{
                background: "#FAF8F3",
                borderColor: "#D6CFC0",
                transform: "rotateY(10deg) rotateX(2deg)",
                transformStyle: "preserve-3d",
                boxShadow:
                  "-10px 18px 40px rgba(0,0,0,0.55), 6px 0 0 -1px #E6E1D5, 11px 5px 0 -2px #CFC8B8",
              }}
            >
              <div
                aria-hidden="true"
                className="absolute left-0 top-0 bottom-0 w-5 z-10 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(90deg, #7F1D2B 0%, #141923 65%, rgba(0,0,0,0.22) 100%)",
                }}
              />

              <div
                className="pl-8 pr-5 pt-5 pb-3.5 border-b flex items-center justify-between"
                style={{ borderColor: "#D6CFC0" }}
              >
                <h3
                  className="font-serif italic font-bold text-2xl sm:text-3xl mt-0.5"
                  style={{ color: "#1D1916" }}
                >
                  Contents
                </h3>
                <button
                  type="button"
                  onClick={() => setContentsOpen(false)}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: "#D6CFC0", color: "#1D1916" }}
                  aria-label="Close Contents"
                >
                  <FaTimes className="text-xs" />
                </button>
              </div>

              <div className="pl-7 pr-4 py-3 max-h-[62vh] overflow-y-auto space-y-1.5">
                {items.map((ev, idx) => {
                  const isCurrent = bookState === "event" && idx === activeIdx;
                  const title = ev.title || ev.event || "Event";
                  return (
                    <button
                      key={ev.id || ev._id || idx}
                      type="button"
                      onClick={() => requestSpreadTurn(idx + 2)}
                      className="w-full text-left px-3 py-2.5 rounded-lg transition-all cursor-pointer flex items-start gap-3 group"
                      style={{
                        background: isCurrent ? "rgba(127, 29, 43, 0.1)" : "transparent",
                        borderLeft: isCurrent ? "3px solid #7F1D2B" : "3px solid transparent",
                      }}
                    >
                      <span
                        className="font-mono text-xs font-bold mt-0.5 flex-shrink-0"
                        style={{ color: isCurrent ? "#7F1D2B" : "#4E4740" }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="font-serif text-sm sm:text-[15px] font-bold leading-snug line-clamp-2"
                          style={{ color: isCurrent ? "#7F1D2B" : "#1D1916" }}
                        >
                          {title}
                        </div>
                        <div
                          className="font-mono text-xs uppercase tracking-wider mt-0.5 font-semibold"
                          style={{ color: "#6A6258" }}
                        >
                          {ev.date || "AAC EVENT"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          COMPACT FLOATING BOTTOM CONTROLS (KEEPS FULL BOOK CLEARLY VISIBLE)
          ===================================================================== */}
      {items.length > 0 && (
        <div
          className="fixed sm:absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-2xl border flex items-center gap-3 shadow-2xl max-w-[94vw]"
          style={{
            background: "rgba(21, 16, 12, 0.88)",
            borderColor: "rgba(200, 158, 70, 0.42)",
            backdropFilter: "blur(10px)",
          }}
        >
          <button
            type="button"
            disabled={spreadIndex === 0}
            onClick={handlePrev}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-mono text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              background: "rgba(10, 8, 6, 0.65)",
              borderColor: "rgba(200, 158, 70, 0.3)",
              color: "#FAF6EE",
            }}
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            disabled={spreadIndex >= maxSpread}
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-[11px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
            style={{
              background: "#C89E46",
              color: "#14100C",
            }}
          >
            {spreadIndex === 0 ? (
              <>
                <FaBookOpen className="text-[11px]" />
                <span>Open Book</span>
              </>
            ) : (
              <>
                <span>Next</span>
                <FaChevronRight className="text-[10px]" />
              </>
            )}
          </button>

          {bookState === "event" ? (
            <div className="flex items-center gap-2 pl-2 border-l" style={{ borderColor: "rgba(200, 158, 70, 0.25)" }}>
              {eventGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIdx((p) => (p - 1 + eventGallery.length) % eventGallery.length)
                    }
                    className="w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
                    style={{ borderColor: "rgba(200, 158, 70, 0.3)", color: "#FAF6EE" }}
                    aria-label="Previous photo"
                  >
                    <FaChevronLeft className="text-[10px]" />
                  </button>
                  <span className="font-mono text-[11px] font-bold" style={{ color: "#C89E46" }}>
                    IMG {photoIdx + 1}/{eventGallery.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPhotoIdx((p) => (p + 1) % eventGallery.length)}
                    className="w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
                    style={{ borderColor: "rgba(200, 158, 70, 0.3)", color: "#FAF6EE" }}
                    aria-label="Next photo"
                  >
                    <FaChevronRight className="text-[10px]" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{ borderColor: "rgba(200, 158, 70, 0.4)", color: "#C89E46" }}
                title="Expand current photo"
                aria-label="Expand current photo"
              >
                <FaExpand className="text-[10px]" />
              </button>
            </div>
          ) : (
            <span
              className="hidden md:inline font-mono text-[11px] tracking-wide pl-2 border-l whitespace-nowrap"
              style={{ borderColor: "rgba(200, 158, 70, 0.25)", color: "#CFC5B6" }}
            >
              Drag page edge to fold &amp; hold &bull; Drag desk to tilt
            </span>
          )}
        </div>
      )}

      <style>{`
        .mini-contents-book:hover .mini-book-body {
          transform: rotateY(4deg) rotateX(1deg) !important;
        }
        @media (max-width: 1024px) {
          .mini-book-body {
            transform: none !important;
          }
        }
      `}</style>

      {/* Clean White-Bordered Photo Lightbox */}
      {lightboxOpen && eventGallery.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative bg-[#FAF8F3] p-3 sm:p-5 rounded-sm shadow-2xl max-w-[92vw] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              key={currentPhoto}
              src={currentPhoto}
              alt={activeItem?.title || "Event photo"}
              className="max-w-[85vw] max-h-[72vh] object-contain border border-[#1D1916]/15"
            />
            <div className="w-full pt-3 sm:pt-4 px-1 flex flex-wrap items-center justify-between gap-3 text-[#1D1916]">
              <div>
                <div className="font-serif italic font-bold text-lg sm:text-xl leading-tight">
                  {activeItem?.title || activeItem?.event || "AAC Event"}
                </div>
                <div className="font-mono text-xs uppercase tracking-widest text-[#7F1D2B] font-bold mt-0.5">
                  {activeItem?.date || "AAC ARCHIVE"} &bull; {photoIdx + 1} /{" "}
                  {eventGallery.length}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {eventGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoIdx(
                          (p) => (p - 1 + eventGallery.length) % eventGallery.length
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-[#1D1916]/25 text-[#1D1916] hover:bg-[#EFECE4] font-bold text-sm cursor-pointer"
                      aria-label="Previous photo"
                    >
                      &lsaquo;
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((p) => (p + 1) % eventGallery.length)}
                      className="px-3 py-1.5 rounded-lg border border-[#1D1916]/25 text-[#1D1916] hover:bg-[#EFECE4] font-bold text-sm cursor-pointer"
                      aria-label="Next photo"
                    >
                      &rsaquo;
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#141923] text-[#FAF8F3] text-xs font-mono uppercase tracking-wider font-bold cursor-pointer"
                >
                  <FaTimes className="text-[11px]" />
                  <span>Close (Esc)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
