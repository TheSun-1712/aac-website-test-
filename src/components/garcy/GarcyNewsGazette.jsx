import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaExpand,
  FaTimes,
  FaRegNewspaper,
} from "react-icons/fa";

const GarcyNews3DCanvas = dynamic(() => import("./GarcyNews3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center font-mono text-xs uppercase tracking-widest" style={{ color: "var(--garcy-hud)" }}>
      Loading 3D Gazette...
    </div>
  ),
});

/**
 * GarcyNewsGazette (Option N1)
 * 3D Folded Broadsheet Newspaper + Side Press Wire Clipboard + Top Search/Filter integration.
 */
export default function GarcyNewsGazette({ items = [] }) {
  const [viewState, setViewState] = useState("folded"); // "folded" | "article"
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const prevTopIdRef = useRef(null);

  const goToArticle = (idx) => {
    if (idx < 0 || idx >= items.length) return;
    setFlipTrigger((t) => t + 1);
    setViewState("article");
    setActiveIdx(idx);
  };

  const handleUnfold = () => {
    if (items.length > 0) goToArticle(0);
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
    } else if (activeIdx < items.length - 1) {
      goToArticle(activeIdx + 1);
    }
  };

  // Trigger 3D sheet transition when top search/filters change the matching list
  useEffect(() => {
    if (!items || items.length === 0) {
      prevTopIdRef.current = null;
      return;
    }
    const firstId = items[0]?.id || items[0]?._id || items[0]?.title;
    if (prevTopIdRef.current !== null && prevTopIdRef.current !== firstId) {
      setFlipTrigger((t) => t + 1);
      setViewState("article");
      setActiveIdx(0);
    }
    prevTopIdRef.current = firstId;
  }, [items]);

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
          background: "var(--surface)",
          borderColor: "var(--garcy-border)",
          color: "var(--garcy-hud)",
        }}
      >
        <p className="font-mono text-xs uppercase tracking-widest">
          No matching press dispatches found.
        </p>
      </div>
    );
  }

  const activeItem = items[activeIdx];
  const itemHref = activeItem?.id || activeItem?._id ? `/News/${activeItem.id || activeItem._id}` : null;
  const currentPhoto = activeItem?.image || activeItem?.mainImageUrl || "/images/pic.webp";

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* LEFT: 3D PRESS WIRE CLIPBOARD (Theme-independent warm ivory newsprint) */}
        <div className="lg:col-span-3 flex justify-center">
          <div className="w-full max-w-[300px]" style={{ perspective: "1200px" }}>
            <div
              className="relative rounded-xl border overflow-hidden transition-transform duration-500"
              style={{
                background: "#FAF3E3",
                borderColor: "#D8C7A4",
                transform: "rotateY(12deg) rotateX(3deg)",
                boxShadow:
                  "-10px 16px 32px rgba(0,0,0,0.34), 6px 0 0 -1px #E6D9BE, 11px 5px 0 -2px #CBB78F",
              }}
            >
              {/* Metallic Press Clip at Top */}
              <div className="flex justify-center pt-2 pb-1">
                <div
                  className="w-20 h-3 rounded-full border"
                  style={{
                    background: "linear-gradient(90deg, #8A6914, #D4AF37, #8A6914)",
                    borderColor: "#6F530E",
                  }}
                />
              </div>

              <div className="px-5 pt-2 pb-3 border-b" style={{ borderColor: "#E2D5B8" }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] font-bold" style={{ color: "#9A7414" }}>
                    PRESS // WIRE
                  </span>
                  <FaRegNewspaper className="text-xs" style={{ color: "#9A7414" }} />
                </div>
                <h3 className="font-serif italic font-bold text-xl mt-1" style={{ color: "#16161A" }}>
                  Dispatches
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setViewState("folded")}
                    className="px-2 py-0.5 rounded text-[9px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      viewState === "folded"
                        ? { background: "#C59B27", color: "#08090C", borderColor: "#C59B27" }
                        : { color: "#4A4338", borderColor: "#D8C7A4" }
                    }
                  >
                    Masthead
                  </button>
                  <button
                    type="button"
                    onClick={() => goToArticle(activeIdx)}
                    className="px-2 py-0.5 rounded text-[9px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      viewState === "article"
                        ? { background: "#C59B27", color: "#08090C", borderColor: "#C59B27" }
                        : { color: "#4A4338", borderColor: "#D8C7A4" }
                    }
                  >
                    Edition
                  </button>
                </div>
              </div>

              <div className="px-3 py-2 max-h-[360px] overflow-y-auto space-y-1">
                {items.map((n, idx) => {
                  const isCurrent = viewState === "article" && idx === activeIdx;
                  const dateLabel = n.publishedAt
                    ? new Date(n.publishedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                    : n.categories || "NEWS";
                  return (
                    <button
                      key={n.id || n._id || idx}
                      type="button"
                      onClick={() => goToArticle(idx)}
                      className="w-full text-left px-2.5 py-2 rounded-lg transition-all cursor-pointer flex items-start gap-2.5 group"
                      style={{
                        background: isCurrent ? "rgba(197, 155, 39, 0.18)" : "transparent",
                        borderLeft: isCurrent ? "2px solid #9A7414" : "2px solid transparent",
                      }}
                    >
                      <span
                        className="font-mono text-[10px] font-bold mt-0.5 flex-shrink-0"
                        style={{ color: isCurrent ? "#9A7414" : "#5A554C" }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="font-sans text-xs font-bold leading-snug line-clamp-2 group-hover:text-[#9A7414]"
                          style={{ color: isCurrent ? "#9A7414" : "#16161A" }}
                        >
                          {n.title}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider mt-0.5 font-semibold" style={{ color: "#5A554C" }}>
                          {dateLabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: 3D FOLDED BROADSHEET GAZETTE */}
        <div className="lg:col-span-9 flex flex-col items-center">
          <div className="w-full relative">
            <GarcyNews3DCanvas
              viewState={viewState}
              items={items}
              activeIdx={activeIdx}
              flipTrigger={flipTrigger}
              onUnfold={handleUnfold}
            />
          </div>

          <div
            className="w-full max-w-4xl mt-2 px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-lg"
            style={{
              background: "var(--surface)",
              borderColor: "var(--garcy-border)",
            }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={viewState === "folded"}
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#C59B27]"
                style={{
                  background: "var(--bg)",
                  borderColor: "var(--garcy-border)",
                  color: "var(--cloud-white)",
                }}
              >
                <FaChevronLeft className="text-[9px]" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                disabled={viewState === "article" && activeIdx >= items.length - 1}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{
                  background: "var(--garcy-accent)",
                  color: "#08090C",
                }}
              >
                {viewState === "folded" ? (
                  <>
                    <FaRegNewspaper className="text-[10px]" />
                    <span>Unfold Edition</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <FaChevronRight className="text-[9px]" />
                  </>
                )}
              </button>
            </div>

            {viewState === "article" ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[#C59B27]"
                  style={{ borderColor: "var(--garcy-border)", color: "var(--garcy-accent)" }}
                  title="Expand image"
                  aria-label="Expand image"
                >
                  <FaExpand className="text-[10px]" />
                </button>
                {itemHref && (
                  <Link
                    href={itemHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[10px] uppercase tracking-wider font-bold hover:border-[#C59B27]"
                    style={{ borderColor: "var(--garcy-border)", color: "var(--garcy-accent)" }}
                  >
                    <span>Full Article</span>
                    <FaExternalLinkAlt className="text-[9px]" />
                  </Link>
                )}
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--garcy-hud)" }}>
                Drag slightly to inspect 3D gazette &bull; Click Unfold Edition
              </span>
            )}
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer"
            aria-label="Close lightbox"
          >
            <FaTimes />
          </button>
          <img
            src={currentPhoto}
            alt={activeItem?.title || "News photo"}
            className="max-w-[92vw] max-h-[85vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
