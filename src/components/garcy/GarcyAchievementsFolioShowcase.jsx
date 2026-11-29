import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaExpand,
  FaTimes,
  FaAward,
} from "react-icons/fa";

const GarcyAchievementsFolio3DCanvas = dynamic(() => import("./GarcyAchievementsFolio3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] flex items-center justify-center font-mono text-xs uppercase tracking-widest" style={{ color: "var(--garcy-hud)" }}>
      Loading 3D Brass Desk Folio...
    </div>
  ),
});

/**
 * GarcyAchievementsFolioShowcase (Option A2: 3D Top-Hinged Brass Desk Folio)
 */
export default function GarcyAchievementsFolioShowcase({ items = [] }) {
  const [viewState, setViewState] = useState("cover"); // "cover" | "honor"
  const [activeIdx, setActiveIdx] = useState(0);
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [flipDir, setFlipDir] = useState("next");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const prevTopIdRef = useRef(null);

  const goToHonor = (idx, dir = "next") => {
    if (idx < 0 || idx >= items.length) return;
    setSpinDirAndTrigger(dir);
    setViewState("honor");
    setActiveIdx(idx);
  };

  const setSpinDirAndTrigger = (dir) => {
    setFlipDir(dir);
    setFlipTrigger((t) => t + 1);
  };

  const handleOpen = () => {
    if (items.length > 0) goToHonor(0, "next");
  };

  const handlePrev = () => {
    if (viewState === "honor") {
      if (activeIdx === 0) {
        setSpinDirAndTrigger("prev");
        setViewState("cover");
      } else {
        goToHonor(activeIdx - 1, "prev");
      }
    }
  };

  const handleNext = () => {
    if (viewState === "cover") {
      handleOpen();
    } else if (activeIdx < items.length - 1) {
      goToHonor(activeIdx + 1, "next");
    }
  };

  useEffect(() => {
    if (!items || items.length === 0) {
      prevTopIdRef.current = null;
      return;
    }
    const firstId = items[0]?.id || items[0]?._id || items[0]?.title;
    if (prevTopIdRef.current !== null && prevTopIdRef.current !== firstId) {
      setSpinDirAndTrigger("next");
      setViewState("honor");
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
        style={{ background: "var(--surface)", borderColor: "var(--garcy-border)", color: "var(--garcy-hud)" }}
      >
        <p className="font-mono text-xs uppercase tracking-widest">No matching honors found in the folio.</p>
      </div>
    );
  }

  const activeItem = items[activeIdx];
  const itemHref = activeItem?.link || (activeItem?.id ? `/Achievements/${activeItem.id}` : null);
  const currentPhoto = activeItem?.image || activeItem?.mainImageUrl || "/images/AAC1.png";

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* LEFT: SIDE HONOR ROSTER */}
        <div className="lg:col-span-3 flex justify-center">
          <div className="w-full max-w-[300px]" style={{ perspective: "1200px" }}>
            <div
              className="relative rounded-xl border overflow-hidden transition-transform duration-500"
              style={{
                background: "#FAF3E3",
                borderColor: "#D8C7A4",
                transform: "rotateY(12deg) rotateX(3deg)",
                boxShadow: "-10px 16px 32px rgba(0,0,0,0.34), 6px 0 0 -1px #E6D9BE, 11px 5px 0 -2px #CBB78F",
              }}
            >
              <div className="h-3 w-full" style={{ background: "linear-gradient(90deg, #8A6914 0%, #D4AF37 50%, #8A6914 100%)" }} />
              <div className="px-5 pt-4 pb-3 border-b" style={{ borderColor: "#E2D5B8" }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] uppercase tracking-[0.22em] font-bold" style={{ color: "#9A7414" }}>
                    FOLIO // INDEX
                  </span>
                  <FaAward className="text-xs" style={{ color: "#9A7414" }} />
                </div>
                <h3 className="font-serif italic font-bold text-xl mt-1" style={{ color: "#16161A" }}>
                  Honor Folio
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setViewState("cover")}
                    className="px-2 py-0.5 rounded text-[9px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      viewState === "cover"
                        ? { background: "#C59B27", color: "#08090C", borderColor: "#C59B27" }
                        : { color: "#4A4338", borderColor: "#D8C7A4" }
                    }
                  >
                    Cover
                  </button>
                  <button
                    type="button"
                    onClick={() => goToHonor(activeIdx, "next")}
                    className="px-2 py-0.5 rounded text-[9px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      viewState === "honor"
                        ? { background: "#C59B27", color: "#08090C", borderColor: "#C59B27" }
                        : { color: "#4A4338", borderColor: "#D8C7A4" }
                    }
                  >
                    Cards
                  </button>
                </div>
              </div>

              <div className="px-3 py-2 max-h-[360px] overflow-y-auto space-y-1">
                {items.map((ach, idx) => {
                  const isCurrent = viewState === "honor" && idx === activeIdx;
                  return (
                    <button
                      key={ach.id || ach._id || idx}
                      type="button"
                      onClick={() => goToHonor(idx, idx >= activeIdx ? "next" : "prev")}
                      className="w-full text-left px-2.5 py-2 rounded-lg transition-all cursor-pointer flex items-start gap-2.5 group"
                      style={{
                        background: isCurrent ? "rgba(197, 155, 39, 0.18)" : "transparent",
                        borderLeft: isCurrent ? "2px solid #9A7414" : "2px solid transparent",
                      }}
                    >
                      <span className="font-mono text-[10px] font-bold mt-0.5 flex-shrink-0" style={{ color: isCurrent ? "#9A7414" : "#5A554C" }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-sans text-xs font-bold leading-snug line-clamp-2 group-hover:text-[#9A7414]" style={{ color: isCurrent ? "#9A7414" : "#16161A" }}>
                          {ach.title}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider mt-0.5 font-semibold" style={{ color: "#5A554C" }}>
                          {ach.date || ach.category}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* CENTER: 3D TOP-HINGED BRASS DESK FOLIO */}
        <div className="lg:col-span-9 flex flex-col items-center">
          <div className="w-full relative">
            <GarcyAchievementsFolio3DCanvas
              viewState={viewState}
              items={items}
              activeIdx={activeIdx}
              flipTrigger={flipTrigger}
              flipDir={flipDir}
              onOpen={handleOpen}
            />
          </div>

          <div
            className="w-full max-w-4xl mt-2 px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-lg"
            style={{ background: "var(--surface)", borderColor: "var(--garcy-border)" }}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={viewState === "cover"}
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#C59B27]"
                style={{ background: "var(--bg)", borderColor: "var(--garcy-border)", color: "var(--cloud-white)" }}
              >
                <FaChevronLeft className="text-[9px]" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                disabled={viewState === "honor" && activeIdx >= items.length - 1}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{ background: "var(--garcy-accent)", color: "#08090C" }}
              >
                {viewState === "cover" ? (
                  <>
                    <FaAward className="text-[10px]" />
                    <span>Open Folio</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <FaChevronRight className="text-[9px]" />
                  </>
                )}
              </button>
            </div>

            {viewState === "honor" ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[#C59B27]"
                  style={{ borderColor: "var(--garcy-border)", color: "var(--garcy-accent)" }}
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
                    <span>Full Citation</span>
                    <FaExternalLinkAlt className="text-[9px]" />
                  </Link>
                )}
              </div>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--garcy-hud)" }}>
                Drag slightly to inspect 3D brass folio &bull; Click Open Folio
              </span>
            )}
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setLightboxOpen(false)}>
          <button type="button" onClick={() => setLightboxOpen(false)} className="absolute top-5 right-5 w-10 h-10 rounded-lg bg-white/10 text-white flex items-center justify-center cursor-pointer" aria-label="Close lightbox">
            <FaTimes />
          </button>
          <img src={currentPhoto} alt={activeItem?.title || "Achievement"} className="max-w-[92vw] max-h-[85vh] object-contain rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
