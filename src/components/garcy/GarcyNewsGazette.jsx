import React, { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaExpand,
  FaTimes,
  FaRegNewspaper,
  FaSearch,
  FaBars,
  FaArrowLeft,
  FaBookOpen,
} from "react-icons/fa";

const GarcyNews3DCanvas = dynamic(() => import("./GarcyNews3DCanvas"), {
  ssr: false,
  loading: () => (
    <div
      className="w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center font-mono text-xs uppercase tracking-widest"
      style={{ color: "var(--aac-text-secondary)" }}
    >
      Loading 3D Gazette...
    </div>
  ),
});

const GAZETTE_SECTIONS = [
  { id: "all", label: "All articles" },
  { id: "announcements", label: "Announcements" },
  { id: "research", label: "Research updates" },
  { id: "collaborations", label: "Collaborations" },
  { id: "events", label: "Events" },
  { id: "publications", label: "Publications" },
];

function mapArticleSection(item) {
  const raw = `${item?.categories || item?.category || ""} ${item?.title || ""}`.toLowerCase();
  if (raw.includes("research") || raw.includes("ai") || raw.includes("lab")) return "research";
  if (raw.includes("partner") || raw.includes("mou") || raw.includes("collab") || raw.includes("isro") || raw.includes("nrsc")) return "collaborations";
  if (raw.includes("hackathon") || raw.includes("event") || raw.includes("expo") || raw.includes("symposium")) return "events";
  if (raw.includes("pub") || raw.includes("paper") || raw.includes("journal")) return "publications";
  return "announcements";
}

/**
 * GarcyNewsGazette
 * The AAC Gazette — Interactive Press Archive:
 * - Persistent desktop Issue Index (Search, Newspaper Sections, Chronological Years, Direct Article Selection)
 * - Central 3D Newspaper Broadsheet + Expanded Editorial Reading View
 * - Direct ?id=<article-id> URL deep-linking & mobile searchable drawer
 */
export default function GarcyNewsGazette({ items = [] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeSection, setActiveSection] = useState("all");
  const [activeYear, setActiveYear] = useState("all");
  const [viewState, setViewState] = useState("article"); // "folded" | "article"
  const [readingMode, setReadingMode] = useState("gazette"); // "gazette" | "expanded"
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const prevTopIdRef = useRef(null);

  const getArticleId = (item, idx) =>
    String(item?.id || item?._id || item?.slug || `news-${idx}`);

  const availableYears = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      let yr = "";
      if (item.publishedAt) yr = new Date(item.publishedAt).getFullYear().toString();
      else if (item.date) {
        const m = String(item.date).match(/\b(20\d\d)\b/);
        if (m) yr = m[1];
      }
      if (yr) set.add(yr);
    });
    return ["all", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const body = (item.content || item.description || "").toLowerCase();
      const cat = (item.categories || item.category || "").toLowerCase();

      const matchesSearch = !q || title.includes(q) || body.includes(q) || cat.includes(q);
      const matchesSection =
        activeSection === "all" || mapArticleSection(item) === activeSection;

      let yr = "";
      if (item.publishedAt) yr = new Date(item.publishedAt).getFullYear().toString();
      else if (item.date) {
        const m = String(item.date).match(/\b(20\d\d)\b/);
        if (m) yr = m[1];
      }
      const matchesYear = activeYear === "all" || yr === activeYear;

      return matchesSearch && matchesSection && matchesYear;
    });
  }, [items, searchTerm, activeSection, activeYear]);

  // Sync with ?id=<article-id> URL query
  useEffect(() => {
    if (!router.isReady || filteredItems.length === 0) return;
    const queryId = router.query?.id ? String(router.query.id) : null;
    if (queryId) {
      const foundIdx = filteredItems.findIndex(
        (it, idx) => getArticleId(it, idx) === queryId
      );
      if (foundIdx >= 0) {
        setActiveIdx(foundIdx);
        setViewState("article");
      }
    }
  }, [router.isReady, router.query?.id, filteredItems]);

  const goToArticle = (idx) => {
    if (idx < 0 || idx >= filteredItems.length) return;
    setFlipTrigger((t) => t + 1);
    setViewState("article");
    setActiveIdx(idx);
    setMobileDrawerOpen(false);
    const targetId = getArticleId(filteredItems[idx], idx);
    if (router.isReady) {
      router.push(
        { pathname: router.pathname, query: { ...router.query, id: targetId } },
        undefined,
        { shallow: true }
      );
    }
  };

  const handleUnfold = () => {
    if (filteredItems.length > 0) goToArticle(0);
  };

  const handlePrev = () => {
    if (viewState === "article") {
      if (activeIdx === 0) {
        setViewState("folded");
      } else {
        goToArticle(activeIdx - 1);
      }
    }
  };

  const handleNext = () => {
    if (viewState === "folded") {
      handleUnfold();
    } else if (activeIdx < filteredItems.length - 1) {
      goToArticle(activeIdx + 1);
    }
  };

  useEffect(() => {
    if (!filteredItems || filteredItems.length === 0) {
      prevTopIdRef.current = null;
      return;
    }
    const firstId = getArticleId(filteredItems[0], 0);
    if (prevTopIdRef.current !== null && prevTopIdRef.current !== firstId) {
      setFlipTrigger((t) => t + 1);
      setViewState("article");
      setActiveIdx(0);
    }
    prevTopIdRef.current = firstId;
  }, [filteredItems]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (lightboxOpen) {
        if (e.key === "Escape") setLightboxOpen(false);
        return;
      }
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!items || items.length === 0) {
    return (
      <div
        className="max-w-6xl mx-auto px-4 py-20 text-center rounded-2xl border"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-border)",
          color: "var(--aac-text-secondary)",
        }}
      >
        <p className="font-mono text-xs uppercase tracking-widest">
          No press dispatches available.
        </p>
      </div>
    );
  }

  const safeIdx = Math.min(activeIdx, Math.max(0, filteredItems.length - 1));
  const activeItem = filteredItems[safeIdx];
  const itemHref =
    activeItem?.id || activeItem?._id
      ? `/News/${activeItem.id || activeItem._id}`
      : null;
  const currentPhoto =
    activeItem?.image || activeItem?.mainImageUrl || "/images/pic.webp";

  const renderIndexPanel = () => (
    <div
      className="rounded-xl border overflow-hidden flex flex-col"
      style={{
        background: "var(--aac-paper, #E8DFCC)",
        borderColor: "var(--aac-paper-border, #C5B79E)",
        boxShadow:
          "-10px 16px 32px rgba(0,0,0,0.34), 6px 0 0 -1px #EEE6D6, 11px 5px 0 -2px #C5B79E",
      }}
    >
      {/* Burgundy Masthead Strip */}
      <div
        className="h-2 w-full"
        style={{ background: "var(--aac-burgundy, #8D343B)" }}
      />

      <div
        className="px-5 pt-4 pb-3 border-b"
        style={{ borderColor: "var(--aac-paper-border, #C5B79E)" }}
      >
        <div className="flex items-center justify-between">
          <span
            className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold"
            style={{ color: "var(--aac-burgundy, #8D343B)" }}
          >
            Issue Index
          </span>
          <FaRegNewspaper
            className="text-xs"
            style={{ color: "var(--aac-gold-deep, #9C783F)" }}
          />
        </div>
        <h3
          className="font-serif italic font-bold text-xl mt-1"
          style={{ color: "var(--aac-paper-text, #29251F)" }}
        >
          Dispatches ({filteredItems.length})
        </h3>

        {/* Inline Search */}
        <div className="relative mt-3">
          <FaSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
            style={{ color: "var(--aac-paper-muted, #756B5C)" }}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search the archive..."
            aria-label="Search news archive"
            className="w-full pl-8 pr-7 py-2 rounded-lg text-xs font-sans focus:outline-none"
            style={{
              background: "var(--aac-paper-alt, #EEE6D6)",
              border: "1px solid var(--aac-paper-border, #C5B79E)",
              color: "var(--aac-paper-text, #29251F)",
            }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
              style={{ color: "var(--aac-paper-muted, #756B5C)" }}
            >
              <FaTimes className="text-xs" />
            </button>
          )}
        </div>

        {/* Newspaper Sections */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {GAZETTE_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveSection(sec.id)}
                className="px-2 py-1 rounded text-[11px] font-sans font-semibold transition-colors cursor-pointer"
                style={
                  active
                    ? {
                        background: "var(--aac-burgundy, #8D343B)",
                        color: "#F2EDE2",
                      }
                    : {
                        background: "var(--aac-paper-alt, #EEE6D6)",
                        color: "var(--aac-paper-text, #29251F)",
                        border: "1px solid var(--aac-paper-border, #C5B79E)",
                      }
                }
              >
                {sec.label}
              </button>
            );
          })}
        </div>

        {/* Chronological Year Jump */}
        {availableYears.length > 2 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {availableYears.map((yr) => {
              const active = activeYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setActiveYear(yr)}
                  className="px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          background: "var(--aac-burgundy, #A75B65)",
                          color: "#F0EDE3",
                        }
                      : {
                          color: "var(--aac-paper-muted, #756B5C)",
                          border: "1px solid var(--aac-paper-border, #C5B79E)",
                        }
                  }
                >
                  {yr === "all" ? "All Years" : yr}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Article List */}
      <div className="px-3 py-2.5 max-h-[380px] overflow-y-auto space-y-1">
        {filteredItems.length === 0 ? (
          <div
            className="p-6 text-center text-xs font-sans"
            style={{ color: "var(--aac-paper-muted, #756B5C)" }}
          >
            No matching articles in this section.
          </div>
        ) : (
          filteredItems.map((n, idx) => {
            const isCurrent = viewState === "article" && idx === safeIdx;
            const dateLabel = n.publishedAt
              ? new Date(n.publishedAt).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })
              : n.categories || "News";
            return (
              <button
                key={getArticleId(n, idx)}
                type="button"
                onClick={() => goToArticle(idx)}
                aria-current={isCurrent ? "true" : undefined}
                className="w-full text-left px-3 py-2.5 rounded-lg transition-all cursor-pointer flex items-start gap-2.5 group"
                style={{
                  background: isCurrent
                    ? "rgba(141, 52, 59, 0.12)"
                    : "transparent",
                  borderLeft: isCurrent
                    ? "3px solid var(--aac-burgundy, #8D343B)"
                    : "3px solid transparent",
                }}
              >
                <span
                  className="font-mono text-xs font-bold mt-0.5 flex-shrink-0"
                  style={{
                    color: isCurrent
                      ? "var(--aac-burgundy, #8D343B)"
                      : "var(--aac-paper-muted, #756B5C)",
                  }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div
                    className="font-sans text-xs font-bold leading-snug line-clamp-2"
                    style={{
                      color: isCurrent
                        ? "var(--aac-burgundy, #8D343B)"
                        : "var(--aac-paper-text, #29251F)",
                    }}
                  >
                    {n.title}
                  </div>
                  <div
                    className="font-mono text-[11px] uppercase tracking-wider mt-0.5 font-semibold"
                    style={{ color: "var(--aac-paper-muted, #756B5C)" }}
                  >
                    {dateLabel} &bull; {n.categories || n.category || "Update"}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* Mobile Issue Index Trigger */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-sans font-semibold cursor-pointer"
          style={{
            background: "var(--aac-surface)",
            border: "1px solid var(--aac-border)",
            color: "var(--aac-text-primary)",
          }}
        >
          <FaBars style={{ color: "var(--aac-burgundy)" }} />
          <span>Issue Index ({filteredItems.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PERSISTENT DESKTOP INDEX (4 cols) */}
        <aside className="hidden lg:block lg:col-span-4" aria-label="News Issue Index">
          {renderIndexPanel()}
        </aside>

        {/* RIGHT / MAIN CENTRAL GAZETTE AREA (8 cols) */}
        <div
          className="lg:col-span-8 relative rounded-[20px] border overflow-hidden shadow-xl"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(167, 91, 101, 0.14) 0%, var(--aac-bg-elevated, #2D2E28) 75%)",
            borderColor: "var(--aac-border)",
          }}
        >
          {readingMode === "expanded" && activeItem ? (
            /* EXPANDED EDITORIAL READING PAGE */
            <article
              className="p-6 sm:p-10 min-h-[540px] flex flex-col justify-between"
              style={{
                background: "var(--aac-paper, #E8DFCC)",
                color: "var(--aac-paper-text, #29251F)",
              }}
            >
              <div>
                <div
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b"
                  style={{ borderColor: "var(--aac-paper-border, #C5B79E)" }}
                >
                  <button
                    type="button"
                    onClick={() => setReadingMode("gazette")}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold cursor-pointer"
                    style={{
                      background: "var(--aac-paper-alt, #EEE6D6)",
                      border: "1px solid var(--aac-paper-border, #C5B79E)",
                      color: "var(--aac-paper-text, #29251F)",
                    }}
                  >
                    <FaArrowLeft className="text-xs" />
                    <span>Return to 3D Gazette</span>
                  </button>

                  <span
                    className="text-xs font-mono uppercase tracking-wider font-bold px-2.5 py-1 rounded"
                    style={{
                      background: "var(--aac-burgundy, #8D343B)",
                      color: "#F2EDE2",
                    }}
                  >
                    {activeItem.categories || activeItem.category || "Dispatch"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <div className="md:col-span-7">
                    <div
                      className="text-xs font-mono uppercase tracking-wider mb-2 font-semibold"
                      style={{ color: "var(--aac-paper-muted, #756B5C)" }}
                    >
                      {activeItem.publishedAt
                        ? new Date(activeItem.publishedAt).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })
                        : activeItem.date || "Recent Issue"}
                    </div>

                    <h2 className="font-serif font-bold text-2xl sm:text-4xl leading-tight mb-4">
                      {activeItem.title}
                    </h2>

                    <p
                      className="font-sans text-base leading-relaxed whitespace-pre-line"
                      style={{ color: "var(--aac-paper-text, #29251F)" }}
                    >
                      {activeItem.content || activeItem.description}
                    </p>
                  </div>

                  <div className="md:col-span-5">
                    <div
                      className="rounded-xl overflow-hidden border cursor-pointer"
                      style={{ borderColor: "var(--aac-paper-border, #C5B79E)" }}
                      onClick={() => setLightboxOpen(true)}
                    >
                      <img
                        src={currentPhoto}
                        alt={activeItem.title}
                        className="w-full h-56 object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="pt-6 mt-8 border-t flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: "var(--aac-paper-border, #C5B79E)" }}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={safeIdx === 0}
                    className="px-3.5 py-2 rounded-lg text-xs font-mono font-bold border disabled:opacity-40 cursor-pointer"
                    style={{
                      borderColor: "var(--aac-paper-border, #C5B79E)",
                      color: "var(--aac-paper-text, #29251F)",
                    }}
                  >
                    &larr; Previous
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={safeIdx >= filteredItems.length - 1}
                    className="px-3.5 py-2 rounded-lg text-xs font-mono font-bold border disabled:opacity-40 cursor-pointer"
                    style={{
                      borderColor: "var(--aac-paper-border, #C5B79E)",
                      color: "var(--aac-paper-text, #29251F)",
                    }}
                  >
                    Next &rarr;
                  </button>
                </div>

                {itemHref && (
                  <Link
                    href={itemHref}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
                    style={{
                      background: "var(--aac-burgundy, #8D343B)",
                      color: "#F2EDE2",
                    }}
                  >
                    <span>Full Page Dispatch</span>
                    <FaExternalLinkAlt className="text-[10px]" />
                  </Link>
                )}
              </div>
            </article>
          ) : (
            /* 3D GAZETTE BROADSHEET + CONTROLS */
            <>
              <div className="w-full h-[460px] sm:h-[520px] lg:h-[560px]">
                <GarcyNews3DCanvas
                  viewState={viewState}
                  items={filteredItems}
                  activeIdx={safeIdx}
                  flipTrigger={flipTrigger}
                  onUnfold={handleUnfold}
                />
              </div>

              {/* Bottom Action Bar */}
              <div
                className="px-5 py-4 border-t flex flex-wrap items-center justify-between gap-3"
                style={{
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                }}
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={viewState === "folded"}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-all disabled:opacity-40 cursor-pointer"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaChevronLeft className="text-[10px]" />
                    <span>Prev</span>
                  </button>

                  <span
                    className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      border: "1px solid var(--aac-border)",
                      color: "var(--aac-burgundy)",
                    }}
                  >
                    {viewState === "folded"
                      ? "Masthead"
                      : `${safeIdx + 1} / ${filteredItems.length}`}
                  </span>

                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={
                      viewState === "article" &&
                      safeIdx >= filteredItems.length - 1
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-semibold border transition-all disabled:opacity-40 cursor-pointer"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <span>Next</span>
                    <FaChevronRight className="text-[10px]" />
                  </button>
                </div>

                {activeItem && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReadingMode("expanded")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-sans font-bold transition-all cursor-pointer"
                      style={{
                        background: "var(--aac-burgundy, #A75B65)",
                        color: "#F0EDE3",
                      }}
                    >
                      <FaBookOpen className="text-xs" />
                      <span>Open Article</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono border cursor-pointer"
                      style={{
                        background: "var(--aac-bg-elevated)",
                        borderColor: "var(--aac-border)",
                        color: "var(--aac-text-primary)",
                      }}
                    >
                      <FaExpand className="text-xs" />
                      <span>Photo</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Mobile Issue Index Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm lg:hidden flex"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="w-full max-w-sm h-full p-4 overflow-y-auto"
              style={{
                background: "var(--aac-bg-elevated)",
                borderRight: "1px solid var(--aac-border)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close issue index"
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{
                    background: "var(--aac-surface)",
                    border: "1px solid var(--aac-border)",
                    color: "var(--aac-text-secondary)",
                  }}
                >
                  <FaTimes className="text-xs" />
                </button>
              </div>
              {renderIndexPanel()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Press Photo Lightbox */}
      {lightboxOpen && activeItem && (
        <div
          className="fixed inset-0 z-[130] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl overflow-hidden border"
            style={{
              background: "var(--aac-surface)",
              borderColor: "var(--aac-border)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center border border-white/20 cursor-pointer"
              aria-label="Close lightbox"
            >
              <FaTimes />
            </button>
            <img
              src={currentPhoto}
              alt={activeItem.title}
              className="w-full max-h-[75vh] object-contain bg-black"
            />
            <div
              className="p-4 flex items-center justify-between gap-4 border-t"
              style={{ borderColor: "var(--aac-border)" }}
            >
              <div
                className="text-sm font-bold truncate"
                style={{ color: "var(--aac-text-primary)" }}
              >
                {activeItem.title}
              </div>
              {itemHref && (
                <Link
                  href={itemHref}
                  className="text-xs font-mono font-bold hover:underline flex-shrink-0"
                  style={{ color: "var(--aac-gold)" }}
                >
                  Open Full Story &rarr;
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
