import React, { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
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
    <div className="w-full h-[480px] sm:h-[560px] lg:h-[620px] rounded-2xl flex items-center justify-center relative" style={{ perspective: "1400px" }}>
      <div
        className="w-[270px] sm:w-[300px] h-[360px] sm:h-[400px] rounded-r-xl rounded-l-sm border flex flex-col items-center justify-center p-6 text-center shadow-2xl"
        style={{
          background: "linear-gradient(155deg, #2C2823 0%, #24211D 52%, #181613 100%)",
          borderColor: "rgba(198, 161, 91, 0.55)",
          transform: "rotateX(16deg) rotateY(-12deg)",
          boxShadow: "-12px 24px 48px rgba(0,0,0,0.55), 8px 0 0 #E8DFCC",
        }}
      >
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] mb-4" style={{ color: "#A17A37" }}>
          ADVANCED ACADEMIC CENTER
        </span>
        <div
          className="w-20 h-20 rounded-full border-2 flex items-center justify-center mb-4 font-serif italic font-bold text-2xl"
          style={{ borderColor: "#C6A15B", color: "#C6A15B" }}
        >
          AAC
        </div>
        <div className="text-2xl font-sans font-extrabold tracking-tight" style={{ color: "#F2EDE2" }}>
          EVENTS
        </div>
        <div className="text-xl font-serif italic mb-5" style={{ color: "#C6A15B" }}>
          Chronicle
        </div>
        <span className="text-[9.5px] font-mono uppercase tracking-widest animate-pulse" style={{ color: "#C6A15B" }}>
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
  const prevTopIdRef = useRef(null);

  const goToEvent = (idx, dir = "next") => {
    if (idx < 0 || idx >= items.length) return;
    setFlipDir(dir);
    setFlipTrigger((t) => t + 1);
    setBookState("event");
    setActiveIdx(idx);
    setPhotoIdx(0);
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* =================================================================
            LEFT: 3D MINI HARDCOVER CONTENTS BOOK
            ================================================================= */}
        <div className="lg:col-span-3 flex justify-center">
          <div className="mini-contents-book w-full max-w-[300px]" style={{ perspective: "1200px" }}>
            <div
              className="mini-book-body relative rounded-r-xl rounded-l-sm border overflow-hidden transition-transform duration-500"
              style={{
                background: "#FAF3E3",
                borderColor: "#D8C7A4",
                transform: "rotateY(14deg) rotateX(4deg)",
                transformStyle: "preserve-3d",
                boxShadow:
                  "-10px 16px 32px rgba(0,0,0,0.35), 6px 0 0 -1px #E6D9BE, 11px 5px 0 -2px #CBB78F",
              }}
            >
              {/* Hardcover Left Spine */}
              <div
                aria-hidden="true"
                className="absolute left-0 top-0 bottom-0 w-4 z-10 pointer-events-none"
                style={{
                  background: "linear-gradient(90deg, #8D343B 0%, #A17A37 55%, rgba(0,0,0,0.22) 100%)",
                }}
              />

              {/* Contents Header */}
              <div className="pl-7 pr-4 pt-5 pb-3 border-b" style={{ borderColor: "var(--aac-paper-border, #C5B79E)" }}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold" style={{ color: "var(--aac-burgundy, #8D343B)" }}>
                    AAC // CHRONICLE
                  </span>
                  <FaBookmark className="text-xs" style={{ color: "var(--aac-burgundy, #8D343B)" }} />
                </div>
                <h3 className="font-serif italic font-bold text-xl mt-1" style={{ color: "var(--aac-paper-text, #29251F)" }}>
                  Contents
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setBookState("cover")}
                    className="px-2.5 py-1 rounded text-[10px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      bookState === "cover"
                        ? { background: "var(--aac-burgundy, #8D343B)", color: "#FAF7F1", borderColor: "var(--aac-burgundy, #8D343B)" }
                        : { color: "var(--aac-paper-muted, #756B5C)", borderColor: "var(--aac-paper-border, #C5B79E)" }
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
                    }}
                    className="px-2.5 py-1 rounded text-[10px] font-mono uppercase border cursor-pointer font-bold"
                    style={
                      bookState === "contents"
                        ? { background: "var(--aac-burgundy, #8D343B)", color: "#FAF7F1", borderColor: "var(--aac-burgundy, #8D343B)" }
                        : { color: "var(--aac-paper-muted, #756B5C)", borderColor: "var(--aac-paper-border, #C5B79E)" }
                    }
                  >
                    Index
                  </button>
                </div>
              </div>

              {/* Scrollable Table of Contents */}
              <div className="pl-6 pr-3 py-2 max-h-[360px] overflow-y-auto space-y-1">
                {items.map((ev, idx) => {
                  const isCurrent = bookState === "event" && idx === activeIdx;
                  const title = ev.title || ev.event || "Event";
                  return (
                    <button
                      key={ev.id || ev._id || idx}
                      type="button"
                      onClick={() => goToEvent(idx, idx >= activeIdx ? "next" : "prev")}
                      className="w-full text-left px-2.5 py-2 rounded-lg transition-all cursor-pointer flex items-start gap-2.5 group"
                      style={{
                        background: isCurrent ? "rgba(141, 52, 59, 0.12)" : "transparent",
                        borderLeft: isCurrent ? "2px solid #8D343B" : "2px solid transparent",
                      }}
                    >
                      <span
                        className="font-mono text-[10px] font-bold mt-0.5 flex-shrink-0"
                        style={{ color: isCurrent ? "#8D343B" : "#5C5449" }}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div
                          className="font-sans text-xs font-bold leading-snug line-clamp-2 group-hover:text-[#8D343B]"
                          style={{ color: isCurrent ? "#8D343B" : "#29251F" }}
                        >
                          {title}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-wider mt-0.5 font-semibold" style={{ color: "#756B5C" }}>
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

        {/* =================================================================
            CENTER: REAL 3D BOOK MODEL + INTERACTIVE CONTROLS
            ================================================================= */}
        <div className="lg:col-span-9 flex flex-col items-center">
          <div className="w-full relative">
            <GarcyBook3DCanvas
              bookState={bookState}
              items={items}
              activeIdx={activeIdx}
              photoUrl={currentPhoto}
              photoIdx={photoIdx}
              photoCount={eventGallery.length}
              flipTrigger={flipTrigger}
              flipDir={flipDir}
              onOpenFromCover={handleNext}
            />
          </div>

          {/* Sleek Book Navigation & Multi-Photo Bar */}
          <div
            className="w-full max-w-4xl mt-2 px-4 py-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 shadow-lg"
            style={{
              background: "var(--surface)",
              borderColor: "var(--garcy-border)",
            }}
          >
            {/* Book Page Arrows */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={bookState === "cover"}
                onClick={handlePrev}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed hover:border-[#C4A878]"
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
                disabled={bookState === "event" && activeIdx >= items.length - 1}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-mono text-[10.5px] uppercase tracking-wider font-bold transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                style={{
                  background: "var(--aac-brass, #C4A878)",
                  color: "#242521",
                }}
              >
                {bookState === "cover" ? (
                  <>
                    <FaBookOpen className="text-[10px]" />
                    <span>Open Book</span>
                  </>
                ) : (
                  <>
                    <span>Next</span>
                    <FaChevronRight className="text-[9px]" />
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
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[#C4A878]"
                      style={{ borderColor: "var(--garcy-border)", color: "var(--cloud-white)" }}
                      aria-label="Previous photo"
                    >
                      <FaChevronLeft className="text-[10px]" />
                    </button>
                    <span className="font-mono text-[10px]" style={{ color: "var(--garcy-hud)" }}>
                      IMG {photoIdx + 1}/{eventGallery.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhotoIdx((p) => (p + 1) % eventGallery.length)}
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[#C4A878]"
                      style={{ borderColor: "var(--garcy-border)", color: "var(--cloud-white)" }}
                      aria-label="Next photo"
                    >
                      <FaChevronRight className="text-[10px]" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer hover:border-[#C4A878]"
                  style={{ borderColor: "var(--garcy-border)", color: "var(--aac-brass, #C4A878)" }}
                  title="Expand current photo"
                  aria-label="Expand current photo"
                >
                  <FaExpand className="text-[10px]" />
                </button>
                {eventHref && (
                  <Link
                    href={eventHref}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-[10px] uppercase tracking-wider font-bold hover:border-[#C4A878]"
                    style={{ borderColor: "var(--garcy-border)", color: "var(--aac-brass, #C4A878)" }}
                  >
                    <span>Full Story</span>
                    <FaExternalLinkAlt className="text-[9px]" />
                  </Link>
                )}
              </div>
            )}

            {bookState !== "event" && (
              <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--garcy-hud)" }}>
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
