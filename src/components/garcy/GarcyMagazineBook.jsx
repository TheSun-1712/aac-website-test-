import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaTimes,
  FaBookmark,
  FaBookOpen,
} from "react-icons/fa";
import { resolveItemImage } from "@/lib/placeholders";

if (typeof window !== "undefined") {
  // Eagerly fetch the Three.js book chunk when Events enters the client instead of waiting for post-mount
  void import("./GarcyBook3DCanvas");
}

const GarcyBook3DCanvas = dynamic(() => import("./GarcyBook3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[620px] sm:h-[760px] lg:h-[860px] rounded-2xl flex items-center justify-center relative" style={{ perspective: "1400px" }}>
      <div
        className="w-[310px] sm:w-[350px] h-[420px] sm:h-[470px] rounded-r-xl rounded-l-sm border flex flex-col items-center justify-center p-6 text-center shadow-2xl"
        style={{
          background: "linear-gradient(155deg, #2C2823 0%, #24211D 52%, #181613 100%)",
          borderColor: "color-mix(in srgb, var(--aac-primary) 55%, transparent)",
          transform: "rotateX(16deg) rotateY(-12deg)",
          boxShadow: "-12px 24px 48px rgba(0,0,0,0.55), 8px 0 0 #E8DFCC",
        }}
      >
        <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] mb-4" style={{ color: "var(--aac-teal)" }}>
          ADVANCED ACADEMIC CENTER
        </span>
        <div
          className="w-20 h-20 rounded-full border-2 flex items-center justify-center mb-4 font-serif italic font-bold text-2xl"
          style={{ borderColor: "var(--aac-primary)", color: "var(--aac-primary)" }}
        >
          AAC
        </div>
        <div className="text-2xl font-sans font-extrabold tracking-tight" style={{ color: "#F2EDE2" }}>
          EVENTS
        </div>
        <div className="text-xl font-serif italic mb-5" style={{ color: "var(--aac-primary)" }}>
          Chronicle
        </div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest animate-pulse" style={{ color: "var(--aac-teal)" }}>
          Initializing 3D Canvas...
        </span>
      </div>
    </div>
  ),
});

/**
 * GarcyMagazineBook
 * Hosts the real Three.js 3D Book Model (starts closed on Cover, opens to Contents,
 * turns curved 3D pages between Events) alongside the Mini 3D Contents Book & photo controls.
 */
export default function GarcyMagazineBook({
  items = [],
  category = "events",
}) {
  const [bookState, setBookState] = useState("cover"); // "cover" | "contents" | "event"
  const [activeIdx, setActiveIdx] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [flipDir, setFlipDir] = useState("next");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);
  const prevTopIdRef = useRef(null);

  const goToEvent = (idx, dir = "next") => {
    if (idx < 0 || idx >= items.length) return;
    setFlipDir(dir);
    setFlipTrigger((t) => t + 1);
    setBookState("event");
    setActiveIdx(idx);
    setPhotoIdx(0);
    setContentsOpen(false);
  };

  const handlePrev = () => {
    if (bookState === "event") {
      if (activeIdx === 0) {
        setFlipDir("prev");
        setFlipTrigger((t) => t + 1);
        setBookState("contents");
      } else {
        goToEvent(activeIdx - 1, "prev");
      }
    } else if (bookState === "contents") {
      setBookState("cover");
    }
  };

  const handleNext = () => {
    if (bookState === "cover") {
      setFlipDir("next");
      setFlipTrigger((t) => t + 1);
      setBookState("contents");
    } else if (bookState === "contents") {
      if (items.length > 0) goToEvent(0, "next");
    } else if (activeIdx < items.length - 1) {
      goToEvent(activeIdx + 1, "next");
    }
  };

  // Trigger page-turning animation when top search/filters change the matching event list
  useEffect(() => {
    if (!items || items.length === 0) {
      prevTopIdRef.current = null;
      return;
    }
    const firstId = items[0]?.id || items[0]?._id || items[0]?.title;
    if (prevTopIdRef.current !== null && prevTopIdRef.current !== firstId) {
      setFlipDir("next");
      setFlipTrigger((t) => t + 1);
      setBookState("event");
      setActiveIdx(0);
      setPhotoIdx(0);
    }
    prevTopIdRef.current = firstId;
  }, [items]);

  // Keyboard arrow navigation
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

  const activeItem = items[activeIdx] || null;

  const eventGallery = useMemo(() => {
    if (!activeItem) return [];
    const rawList =
      Array.isArray(activeItem.galleryImages) && activeItem.galleryImages.length > 0
        ? activeItem.galleryImages
        : Array.isArray(activeItem.images) && activeItem.images.length > 0
          ? activeItem.images
          : [resolveItemImage(activeItem.mainImageUrl || activeItem.image || activeItem.img, category, activeIdx)];
    return rawList.filter(Boolean);
  }, [activeItem, category, activeIdx]);

  const currentPhoto =
    eventGallery[Math.min(photoIdx, Math.max(0, eventGallery.length - 1))] || "/images/pic.webp";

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
          No matching events found in the 3D archive book.
        </p>
      </div>
    );
  }

  const eventHref =
    activeItem?.path ||
    activeItem?.link ||
    activeItem?.ctaLink ||
    (activeItem?.slug || activeItem?.id || activeItem?._id
      ? `/Events/${activeItem.slug || activeItem.id || activeItem._id}`
      : null);

  return (
    <div className="max-w-[1740px] mx-auto px-2 sm:px-4 lg:px-6">
      <div className="relative flex flex-col items-center">
        {/* TOP-LEFT COMPACT CONTENTS TRIGGER & VIEW SHORTCUTS */}
        <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-2 px-1 z-20">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setContentsOpen((o) => !o)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-md"
              style={{
                background: contentsOpen ? "var(--aac-burgundy)" : "#FAF3E3",
                borderColor: contentsOpen ? "var(--aac-burgundy)" : "#D8C7A4",
                color: contentsOpen ? "#FAF7F1" : "#29251F",
              }}
            >
              <FaBookmark className="text-xs" />
              <span>{contentsOpen ? "Close Contents" : "Contents"}</span>
              <span className="opacity-80">
                ({String(activeIdx + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")})
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setBookState("cover");
                setContentsOpen(false);
              }}
              className="px-3.5 py-2 rounded-xl border font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
              style={
                bookState === "cover"
                  ? {
                      background: "var(--aac-primary)",
                      color: "var(--aac-primary-contrast)",
                      borderColor: "var(--aac-primary)",
                    }
                  : {
                      background: "var(--aac-surface)",
                      color: "var(--aac-text-secondary)",
                      borderColor: "var(--aac-border)",
                    }
              }
            >
              Cover
            </button>
            <button
              type="button"
              onClick={() => {
                setFlipDir(bookState === "cover" ? "next" : "prev");
                setFlipTrigger((t) => t + 1);
                setBookState("contents");
                setContentsOpen(false);
              }}
              className="px-3.5 py-2 rounded-xl border font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer"
              style={
                bookState === "contents"
                  ? {
                      background: "var(--aac-teal)",
                      color: "var(--aac-primary-contrast)",
                      borderColor: "var(--aac-teal)",
                    }
                  : {
                      background: "var(--aac-surface)",
                      color: "var(--aac-text-secondary)",
                      borderColor: "var(--aac-border)",
                    }
              }
            >
              Index
            </button>
          </div>

          {bookState === "event" && activeItem && (
            <div
              className="hidden sm:flex items-center gap-2 font-mono text-xs font-semibold px-3.5 py-1.5 rounded-xl border"
              style={{
                background: "var(--aac-surface)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-primary)",
              }}
            >
              <span className="font-bold" style={{ color: "var(--aac-primary)" }}>
                {String(activeIdx + 1).padStart(2, "0")}
              </span>
              <span className="truncate max-w-[340px]">{activeItem.title || activeItem.event}</span>
            </div>
          )}
        </div>

        {/* SLIDE-OVER 3D MINI HARDCOVER CONTENTS BOOK DRAWER */}
        {contentsOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs flex items-start justify-start pt-28 sm:pt-32 pl-4 sm:pl-10 pr-4"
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
                  background: "#FAF3E3",
                  borderColor: "#D8C7A4",
                  transform: "rotateY(10deg) rotateX(2deg)",
                  transformStyle: "preserve-3d",
                  boxShadow:
                    "-10px 18px 40px rgba(0,0,0,0.55), 6px 0 0 -1px #E6D9BE, 11px 5px 0 -2px #CBB78F",
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-0 bottom-0 w-5 z-10 pointer-events-none"
                  style={{
                    background: "linear-gradient(90deg, var(--aac-burgundy) 0%, var(--aac-primary) 55%, rgba(0,0,0,0.22) 100%)",
                  }}
                />

                <div className="pl-8 pr-5 pt-5 pb-3.5 border-b flex items-center justify-between" style={{ borderColor: "#C5B79E" }}>
                  <div>
                    <span className="font-mono text-xs uppercase tracking-[0.2em] font-bold" style={{ color: "var(--aac-burgundy)" }}>
                      AAC // CHRONICLE
                    </span>
                    <h3 className="font-serif italic font-bold text-2xl sm:text-3xl mt-0.5" style={{ color: "#29251F" }}>
                      Contents
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContentsOpen(false)}
                    className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                    style={{ borderColor: "#C5B79E", color: "#29251F" }}
                    aria-label="Close Contents"
                  >
                    <FaTimes className="text-xs" />
                  </button>
                </div>

                <div className="pl-7 pr-4 py-3 max-h-[60vh] overflow-y-auto space-y-1.5">
                  {items.map((ev, idx) => {
                    const isCurrent = bookState === "event" && idx === activeIdx;
                    const title = ev.title || ev.event || "Event";
                    return (
                      <button
                        key={ev.id || ev._id || idx}
                        type="button"
                        onClick={() => goToEvent(idx, idx >= activeIdx ? "next" : "prev")}
                        className="w-full text-left px-3 py-2.5 rounded-lg transition-all cursor-pointer flex items-start gap-3 group"
                        style={{
                          background: isCurrent ? "color-mix(in srgb, var(--aac-burgundy) 14%, transparent)" : "transparent",
                          borderLeft: isCurrent ? "3px solid var(--aac-burgundy)" : "3px solid transparent",
                        }}
                      >
                        <span
                          className="font-mono text-xs font-bold mt-0.5 flex-shrink-0"
                          style={{ color: isCurrent ? "var(--aac-burgundy)" : "#5C5449" }}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div
                            className="font-sans text-sm sm:text-[15px] font-bold leading-snug line-clamp-2"
                            style={{ color: isCurrent ? "var(--aac-burgundy)" : "#29251F" }}
                          >
                            {title}
                          </div>
                          <div className="font-mono text-xs uppercase tracking-wider mt-0.5 font-semibold" style={{ color: "#756B5C" }}>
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

        {/* =================================================================
            FULL-WIDTH 3D BOOK STAGE (Keeps Open Book Huge!)
            ================================================================= */}
        <div className="w-full flex flex-col items-center">
          <div className="w-full relative">
            <GarcyBook3DCanvas
              bookState={bookState}
              items={items}
              activeIdx={activeIdx}
              photoUrl={currentPhoto}
              galleryUrls={eventGallery}
              photoIdx={photoIdx}
              photoCount={eventGallery.length}
              flipTrigger={flipTrigger}
              flipDir={flipDir}
              onOpenFromCover={handleNext}
              onSelectPhoto={(idx) => setPhotoIdx(idx)}
              onStepPhoto={(delta) =>
                setPhotoIdx((p) =>
                  eventGallery.length > 0
                    ? (p + delta + eventGallery.length) % eventGallery.length
                    : 0
                )
              }
            />
          </div>

          {/* Sleek Book Navigation & Multi-Photo Bar */}
          <div
            className="w-full max-w-5xl mt-2 px-5 py-3.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-lg"
            style={{
              background: "var(--aac-surface)",
              borderColor: "var(--aac-border)",
            }}
          >
            {/* Book Page Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={bookState === "cover"}
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{
                  background: "var(--aac-bg)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-primary)",
                }}
              >
                <FaChevronLeft className="text-xs" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                disabled={bookState === "event" && activeIdx >= items.length - 1}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{
                  background: "var(--aac-primary)",
                  color: "var(--aac-primary-contrast)",
                }}
              >
                {bookState === "cover" ? (
                  <>
                    <FaBookOpen className="text-xs" />
                    <span>Open Book</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <FaChevronRight className="text-xs" />
                  </>
                )}
              </button>
            </div>

            {/* Event Photo Gallery Switcher (when viewing an event) */}
            {bookState === "event" && (
              <div className="flex items-center gap-2">
                {eventGallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((p) => (p - 1 + eventGallery.length) % eventGallery.length)}
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                      style={{ borderColor: "var(--aac-border)", color: "var(--aac-text-primary)" }}
                      aria-label="Previous photo"
                    >
                      <FaChevronLeft className="text-xs" />
                    </button>
                    <span className="font-mono text-xs font-bold" style={{ color: "var(--aac-teal)" }}>
                      IMG {photoIdx + 1}/{eventGallery.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((p) => (p + 1) % eventGallery.length)}
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                      style={{ borderColor: "var(--aac-border)", color: "var(--aac-text-primary)" }}
                      aria-label="Next photo"
                    >
                      <FaChevronRight className="text-xs" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
                  style={{ borderColor: "var(--aac-border)", color: "var(--aac-primary)" }}
                  title="Expand current photo"
                  aria-label="Expand current photo"
                >
                  <FaExpand className="text-xs" />
                </button>
              </div>
            )}

            {bookState !== "event" && (
              <span className="font-mono text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--aac-text-secondary)" }}>
                Drag slightly to inspect 3D book &bull; Click Open Book to start
              </span>
            )}
          </div>
        </div>
      </div>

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

      {/* Photo Lightbox */}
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
            alt={activeItem?.title || "Event photo"}
            className="max-w-[92vw] max-h-[85vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
