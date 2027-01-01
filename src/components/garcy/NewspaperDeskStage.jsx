import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { optimizeImageUrl } from "@/lib/placeholders";
import {
  extractNewsCategory,
  extractNewsId,
  extractNewsTimestamp,
  formatNewsDate,
} from "@/components/archive/newsMetadata";

const PrintingPress3D = dynamic(() => import("@/components/garcy/PrintingPress3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#180f08] font-mono text-xs uppercase tracking-[0.22em] text-[#f5bb7e]/85">
      Warming Rotary Press Rollers...
    </div>
  ),
});

/* --- Crisp SVG Icons --- */
const IconChevronLeft = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const IconChevronRight = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m9 18 6-6-6-6" />
  </svg>
);

const IconSearch = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const IconExternal = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const IconClose = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const IconPrinter = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </svg>
);

/* Articulated Brass Press-Desk Lamp */
function PressDeskLamp({ lampOn, chainPulling, onToggle }) {
  return (
    <button
      type="button"
      aria-pressed={lampOn}
      aria-label="Pull chain to toggle desk spotlight"
      onClick={onToggle}
      className="group relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1a110a]/90 border border-[#5c4028] text-[#f5bb7e] hover:text-white transition-colors cursor-pointer"
    >
      <span
        className={`w-2.5 h-2.5 rounded-full transition-colors ${
          lampOn ? "bg-[#ffd993] shadow-[0_0_8px_#ffd993]" : "bg-[#4a3a2d]"
        } ${chainPulling ? "scale-125" : ""}`}
      />
      <span className="font-mono text-[11px] uppercase tracking-wider">
        {lampOn ? "Lamp ON" : "Lamp OFF"}
      </span>
    </button>
  );
}

function extractLinksList(rawLinks) {
  if (!rawLinks) return [];
  let normalized = rawLinks;
  if (typeof normalized === "string") {
    const trimmed = normalized.trim();
    if (!trimmed || trimmed === "[]" || trimmed === "{}") return [];
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        normalized = JSON.parse(trimmed);
      } catch {
        return trimmed.startsWith("http") || trimmed.startsWith("/")
          ? [{ label: "Source Dispatch", url: trimmed }]
          : [];
      }
    } else {
      return trimmed.startsWith("http") || trimmed.startsWith("/")
        ? [{ label: "Source Dispatch", url: trimmed }]
        : [];
    }
  }
  if (Array.isArray(normalized)) {
    return normalized
      .map((entry, idx) => {
        if (typeof entry === "string" && entry.trim()) {
          return { label: `Reference ${idx + 1}`, url: entry.trim() };
        }
        if (entry && typeof entry === "object" && (entry.url || entry.href)) {
          return {
            label: entry.label || entry.title || `Reference ${idx + 1}`,
            url: entry.url || entry.href,
          };
        }
        return null;
      })
      .filter(Boolean);
  }
  if (typeof normalized === "object") {
    return Object.entries(normalized)
      .filter(([, val]) => typeof val === "string" && val.trim())
      .map(([k, val]) => ({ label: k, url: val.trim() }));
  }
  return [];
}

function makeCleanExcerpt(rawText, maxChars = 220) {
  const clean = String(rawText || "").replace(/\s+/g, " ").trim();
  if (!clean) {
    return "Official dispatch archived at the Advanced Academic Center, GRIET Hyderabad.";
  }
  if (clean.length <= maxChars) return clean;
  const sliced = clean.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

export default function NewspaperDeskStage({ items = [], initialSelectedId = null }) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => extractNewsTimestamp(b) - extractNewsTimestamp(a));
  }, [items]);

  const [pressPhase, setPressPhase] = useState(() =>
    initialSelectedId || prefersReducedMotion ? "edition" : "printing"
  );
  const [reprintKey, setReprintKey] = useState(0);
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [searchTerm, setSearchTerm] = useState("");
  const [lampOn, setLampOn] = useState(true);
  const [chainPulling, setChainPulling] = useState(false);
  const [photoZoom, setPhotoZoom] = useState(null);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      setPressPhase("edition");
    }
  }, [initialSelectedId]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return sortedItems;
    return sortedItems.filter((item) => {
      const title = String(item.title || "").toLowerCase();
      const body = String(item.content || item.rawBody || "").toLowerCase();
      const cat = extractNewsCategory(item).toLowerCase();
      const dateStr = formatNewsDate(item).toLowerCase();
      return title.includes(q) || body.includes(q) || cat.includes(q) || dateStr.includes(q);
    });
  }, [sortedItems, searchTerm]);

  const leadStory = filteredItems[0] || null;
  const midColumnStories = filteredItems.slice(1, 4);
  const lowerFoldStories = filteredItems.slice(4);

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return filteredItems.findIndex((it, i) => extractNewsId(it, i) === selectedId);
  }, [selectedId, filteredItems]);

  const selectedArticle =
    selectedIndex >= 0
      ? filteredItems[selectedIndex]
      : selectedId
        ? sortedItems.find((it, i) => extractNewsId(it, i) === selectedId) || null
        : null;

  const toggleLamp = useCallback(() => {
    setChainPulling(true);
    setTimeout(() => setChainPulling(false), 260);
    setLampOn((prev) => !prev);
  }, []);

  const syncUrlForStory = useCallback(
    (id) => {
      if (typeof window === "undefined") return;
      if (!initialSelectedId) {
        window.history.pushState({ newsId: id }, "", `/News/${encodeURIComponent(id)}`);
      } else {
        router.push(`/News/${encodeURIComponent(id)}`, undefined, { shallow: true });
      }
    },
    [initialSelectedId, router]
  );

  const openArticle = useCallback(
    (item, idx = 0) => {
      if (!item) return;
      const id = extractNewsId(item, idx);
      setSelectedId(id);
      syncUrlForStory(id);
    },
    [syncUrlForStory]
  );

  const closeArticle = useCallback(() => {
    setSelectedId(null);
    if (typeof window !== "undefined") {
      if (initialSelectedId) {
        router.push("/News");
      } else {
        window.history.pushState({}, "", "/News");
      }
    }
  }, [initialSelectedId, router]);

  const stepArticle = useCallback(
    (delta) => {
      if (filteredItems.length === 0 || selectedIndex < 0) return;
      const nextIdx = (selectedIndex + delta + filteredItems.length) % filteredItems.length;
      const nextItem = filteredItems[nextIdx];
      if (nextItem) openArticle(nextItem, nextIdx);
    },
    [filteredItems, selectedIndex, openArticle]
  );

  const triggerReprint = useCallback(() => {
    setSelectedId(null);
    setPhotoZoom(null);
    setReprintKey((k) => k + 1);
    setPressPhase("printing");
  }, []);

  // Browser back/forward sync
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === "/News" || path === "/News/") {
        setSelectedId(null);
      } else {
        const seg = path.split("/News/")[1];
        if (seg) {
          setSelectedId(decodeURIComponent(seg));
          setPressPhase("edition");
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (e.key === "Escape") {
        if (photoZoom) setPhotoZoom(null);
        else if (selectedArticle) closeArticle();
      } else if (selectedArticle && !photoZoom) {
        if (e.key === "ArrowLeft") stepArticle(-1);
        else if (e.key === "ArrowRight") stepArticle(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photoZoom, selectedArticle, closeArticle, stepArticle]);

  const articleParagraphs = useMemo(() => {
    if (!selectedArticle) return [];
    const raw = String(selectedArticle.content || selectedArticle.rawBody || "").trim();
    if (!raw) {
      return ["Full editorial copy for this AAC dispatch is archived at GRIET Room 3614."];
    }
    return raw
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
  }, [selectedArticle]);

  const selectedLinks = useMemo(
    () => (selectedArticle ? extractLinksList(selectedArticle.links) : []),
    [selectedArticle]
  );

  return (
    <div className="aac-room-backdrop relative min-h-[calc(100vh-56px)] w-full flex flex-col">
      {/* Main Warm Dark Walnut Press Desk Stage */}
      <section className="aac-desk-surface relative flex-1 w-full px-3 sm:px-6 lg:px-10 pt-20 pb-12 overflow-x-clip">
        {/* Warm Brass Architect Lamp Spotlight Pool */}
        <div
          aria-hidden="true"
          className="aac-lamp-pool fixed inset-0 pointer-events-none"
          style={{ opacity: lampOn ? 1 : 0 }}
        />
        <div
          aria-hidden="true"
          className="aac-lamp-ambient-off fixed inset-0 pointer-events-none z-10"
          style={{ opacity: lampOn ? 0 : 1 }}
        />

        {/* PHASE 1: FULL-SCREEN 3D ROTARY PRINTING PRESS UNROLLING THE BROADSHEET */}
        <AnimatePresence mode="wait">
          {pressPhase === "printing" && sortedItems.length > 0 ? (
            <motion.div
              key={`press-${reprintKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="fixed inset-0 z-[120] w-screen h-screen bg-[#180f08] overflow-hidden"
            >
              {/* Full-Viewport 3D Rotary Printing Press Canvas */}
              <div className="absolute inset-0 w-full h-full">
                <PrintingPress3D
                  leadStory={sortedItems[0]}
                  secondaryStories={sortedItems.slice(1, 4)}
                  editionCount={sortedItems.length}
                  reprintKey={reprintKey}
                  lampOn={lampOn}
                  onComplete={() => setPressPhase("edition")}
                />
              </div>

              {/* Floating Top Editorial Press HUD */}
              <div className="relative z-10 w-full flex items-center justify-between px-4 sm:px-8 pt-5 pointer-events-none">
                <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#1a110a]/85 backdrop-blur-sm border border-[#6c4c2f]/80 text-[#f5bb7e] font-mono text-xs uppercase tracking-widest shadow-lg">
                  <span className="w-2 h-2 rounded-full bg-[#f5bb7e] animate-pulse" />
                  <span>Rotary Press No. 01 · Printing Today&apos;s Edition</span>
                </div>

                <button
                  type="button"
                  onClick={() => setPressPhase("edition")}
                  className="pointer-events-auto px-4 py-2 rounded-full bg-[#1a110a]/85 backdrop-blur-sm border border-[#6c4c2f]/80 text-[#f5efe2] hover:text-[#f5bb7e] hover:border-[#f5bb7e] font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors shadow-lg"
                >
                  Skip to Paper &rarr;
                </button>
              </div>

              {/* Bottom Ink-Feed Ticker & Progress Rule */}
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-10 w-[min(92vw,440px)] pointer-events-none flex flex-col items-center gap-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#f5efe2]/85 drop-shadow">
                  Inking Front Page · The AAC Chronicle
                </p>
                <div className="w-full h-1 rounded-full bg-[#2b1a0e] overflow-hidden border border-[#5c4028]/60">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 3.25, ease: "linear" }}
                    style={{ transformOrigin: "left center" }}
                    className="w-full h-full bg-gradient-to-r from-[#b8923e] via-[#f5bb7e] to-[#f7eedc]"
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            /* PHASE 2: SETTLED MULTI-COLUMN BROADSHEET NEWSPAPER */
            <motion.div
              key="broadsheet-edition"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 max-w-[1300px] mx-auto space-y-4"
            >
              {/* Compact Walnut Press Controls Bar (Lamp, Search on the side, Reprint) */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2.5">
                  <PressDeskLamp lampOn={lampOn} chainPulling={chainPulling} onToggle={toggleLamp} />

                  <button
                    type="button"
                    onClick={triggerReprint}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1a110a]/90 border border-[#5c4028] text-[#f5efe2] hover:text-[#f5bb7e] font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    <IconPrinter className="w-3.5 h-3.5 text-[#f5bb7e]" />
                    <span>Reprint Press</span>
                  </button>
                </div>

                {/* Compact Vintage Search on the Right Side */}
                <div className="relative w-full sm:w-72">
                  <IconSearch className="w-3.5 h-3.5 text-[#f5bb7e]/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search news dispatches..."
                    aria-label="Search news dispatches"
                    className="w-full pl-9 pr-8 py-1.5 rounded-full bg-[#1a110a]/90 border border-[#5c4028] text-xs font-mono text-[#f5efe2] placeholder:text-[#bfa88e]/60 focus:outline-none focus:border-[#f5bb7e]"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#bfa88e] hover:text-white cursor-pointer"
                    >
                      <IconClose className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Authentic Broadsheet Newspaper Sheet */}
              <article
                className="aac-newsprint-sheet relative w-full border-2 border-[#cbbda8] p-5 sm:p-8 lg:p-10 shadow-[0_36px_90px_-14px_rgba(0,0,0,0.9)] transition-all duration-300"
                style={{
                  filter: lampOn ? "brightness(1) contrast(1)" : "brightness(0.45) contrast(0.95)",
                }}
              >
                <span aria-hidden="true" className="aac-paper-grain absolute inset-0 pointer-events-none" />

                {/* Top Metadata Ribbon */}
                <div className="relative flex flex-wrap items-center justify-between gap-2 border-y border-[#1f1b16]/60 py-1.5 mb-4 text-xs font-mono uppercase tracking-wider text-[#463d34]">
                  <span>Vol. XXII &middot; No. {filteredItems.length} Dispatches</span>
                  <span className="font-bold text-[#9e2a2b]">
                    Advanced Academic Center &middot; GRIET Hyderabad
                  </span>
                  <span>
                    {leadStory ? formatNewsDate(leadStory) : "Chronicle Edition"}
                  </span>
                </div>

                {/* Classic Masthead */}
                <header className="relative text-center pb-4 mb-6">
                  <h1 className="aac-font-masthead text-5xl sm:text-6xl lg:text-7xl text-[#161310] leading-none tracking-tight">
                    The AAC Chronicle
                  </h1>
                  <div className="aac-double-rule mt-4" />
                </header>

                {filteredItems.length === 0 ? (
                  <div className="relative py-16 text-center space-y-3">
                    <p className="aac-font-editorial text-2xl font-bold text-[#1f1b16]">
                      No dispatches match &ldquo;{searchTerm}&rdquo;
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchTerm("")}
                      className="px-5 py-2 rounded-sm bg-[#1f1b16] text-[#f4efe6] font-mono text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Show All Editions
                    </button>
                  </div>
                ) : (
                  <div className="relative space-y-8">
                    {/* ZONE 1: ABOVE THE FOLD — LEAD STORY (Newest Article First) */}
                    {leadStory && (
                      <section
                        onClick={() => openArticle(leadStory, 0)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openArticle(leadStory, 0);
                          }
                        }}
                        className="group cursor-pointer pb-7 border-b-2 border-[#1f1b16]/75"
                      >
                        <div className="flex flex-wrap items-center gap-3 mb-2 text-xs font-mono uppercase tracking-widest">
                          <span className="px-2 py-0.5 bg-[#9e2a2b] text-[#faf6ee] font-bold">
                            Latest Headline
                          </span>
                          <span className="text-[#5b5044] font-bold">
                            {extractNewsCategory(leadStory)} &middot; {formatNewsDate(leadStory)}
                          </span>
                        </div>

                        <h2 className="aac-font-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#161310] leading-[1.08] mb-5 group-hover:underline decoration-2 underline-offset-4">
                          {leadStory.title}
                        </h2>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                          {(leadStory.mainImageUrl || leadStory.image) && (
                            <figure className="lg:col-span-6 bg-[#eae0cc] p-2 border border-[#cbbda8] flex flex-col">
                              <div className="w-full max-h-[380px] flex items-center justify-center bg-[#dfd3bc]/50 overflow-hidden">
                                <img
                                  src={optimizeImageUrl(
                                    leadStory.mainImageUrl || leadStory.image,
                                    1100
                                  )}
                                  alt={leadStory.mainImageAltText || leadStory.title}
                                  className="aac-news-photo max-w-full max-h-[370px] w-auto h-auto object-contain"
                                />
                              </div>
                              <figcaption className="aac-font-hand text-base text-[#463d34] pt-1.5 px-1">
                                {leadStory.mainImageAltText ||
                                  "AAC Field Documentation — Click headline or image for full dispatch"}
                              </figcaption>
                            </figure>
                          )}

                          <div
                            className={
                              leadStory.mainImageUrl || leadStory.image
                                ? "lg:col-span-6 flex flex-col justify-between space-y-4"
                                : "lg:col-span-12 space-y-4"
                            }
                          >
                            <p className="aac-font-prose aac-dropcap text-[17.5px] leading-relaxed text-[#1f1b16]">
                              {makeCleanExcerpt(
                                leadStory.content || leadStory.rawBody,
                                560
                              )}
                            </p>

                            <div className="pt-3 border-t border-[#1f1b16]/20 flex items-center justify-between text-xs font-mono uppercase tracking-wider">
                              <span className="text-[#5b5044]">
                                Issue No. {filteredItems.length}
                              </span>
                              <span className="text-[#9e2a2b] font-bold group-hover:translate-x-1 transition-transform">
                                Read Full Story &rarr;
                              </span>
                            </div>
                          </div>
                        </div>
                      </section>
                    )}

                    {/* ZONE 2: MID-SHEET FEATURED COLUMNS (Articles #2–#4 with Photos & Vertical Rules) */}
                    {midColumnStories.length > 0 && (
                      <section
                        aria-label="Featured columns"
                        className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8 border-b-2 border-[#1f1b16]/70"
                      >
                        {midColumnStories.map((story, idx) => {
                          const globalIdx = idx + 1;
                          const sImg = story.mainImageUrl || story.image;
                          return (
                            <article
                              key={extractNewsId(story, globalIdx)}
                              onClick={() => openArticle(story, globalIdx)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  openArticle(story, globalIdx);
                                }
                              }}
                              className={`group cursor-pointer flex flex-col justify-between ${
                                idx < midColumnStories.length - 1
                                  ? "md:border-r md:border-[#1f1b16]/25 md:pr-6"
                                  : ""
                              }`}
                            >
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#5b5044]">
                                  <span className="text-[#9e2a2b] font-bold">
                                    {extractNewsCategory(story)}
                                  </span>
                                  <span>{formatNewsDate(story)}</span>
                                </div>

                                <h3 className="aac-font-editorial text-xl sm:text-2xl font-bold leading-snug text-[#161310] group-hover:underline underline-offset-4">
                                  {story.title}
                                </h3>

                                {sImg && (
                                  <figure className="bg-[#eae0cc] p-1.5 border border-[#cbbda8]">
                                    <div className="w-full h-44 flex items-center justify-center bg-[#dfd3bc]/45 overflow-hidden">
                                      <img
                                        src={optimizeImageUrl(sImg, 720)}
                                        alt={story.mainImageAltText || story.title}
                                        loading="lazy"
                                        className="aac-news-photo max-w-full max-h-full w-auto h-auto object-contain"
                                      />
                                    </div>
                                  </figure>
                                )}

                                <p className="aac-font-prose text-[15px] leading-relaxed text-[#2e2720]">
                                  {makeCleanExcerpt(story.content || story.rawBody, 190)}
                                </p>
                              </div>

                              <div className="pt-3 mt-3 border-t border-[#1f1b16]/15 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#9e2a2b] font-bold">
                                <span>No. {filteredItems.length - globalIdx}</span>
                                <span className="group-hover:translate-x-1 transition-transform">
                                  Open Dispatch &rarr;
                                </span>
                              </div>
                            </article>
                          );
                        })}
                      </section>
                    )}

                    {/* ZONE 3: LOWER FOLD DISPATCHES (Remaining Archive Briefs Directly Beneath) */}
                    {lowerFoldStories.length > 0 && (
                      <section aria-label="Lower fold dispatches" className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h2 className="font-mono text-xs uppercase tracking-[0.18em] font-bold text-[#161310]">
                            Below the Fold // Complete Archive Dispatches
                          </h2>
                          <span className="font-mono text-[11px] text-[#5b5044]">
                            {lowerFoldStories.length} More Records
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          {lowerFoldStories.map((story, lIdx) => {
                            const globalIdx = lIdx + 4;
                            const lImg = story.mainImageUrl || story.image;
                            const links = extractLinksList(story.links);
                            return (
                              <article
                                key={extractNewsId(story, globalIdx)}
                                onClick={() => openArticle(story, globalIdx)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault();
                                    openArticle(story, globalIdx);
                                  }
                                }}
                                className="group cursor-pointer p-4 bg-[#efe7d6]/70 hover:bg-[#faf5ea] border border-[#cbbda8] transition-colors flex flex-col justify-between gap-3"
                              >
                                <div className="flex gap-3.5 items-start">
                                  {lImg && (
                                    <div className="w-20 h-20 bg-[#e3d7bf] border border-[#cbbda8] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                                      <img
                                        src={optimizeImageUrl(lImg, 400)}
                                        alt={story.mainImageAltText || story.title}
                                        loading="lazy"
                                        className="aac-news-photo max-w-full max-h-full w-auto h-auto object-contain"
                                      />
                                    </div>
                                  )}

                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#5b5044]">
                                      <span className="text-[#9e2a2b] font-bold">
                                        {extractNewsCategory(story)}
                                      </span>
                                      <span>{formatNewsDate(story)}</span>
                                    </div>
                                    <h3 className="aac-font-editorial text-lg font-bold leading-snug text-[#161310] group-hover:underline underline-offset-2 line-clamp-2">
                                      {story.title}
                                    </h3>
                                  </div>
                                </div>

                                <p className="aac-font-prose text-sm leading-snug text-[#463d34]">
                                  {makeCleanExcerpt(story.content || story.rawBody, 125)}
                                </p>

                                <div className="pt-2 border-t border-[#1f1b16]/15 flex items-center justify-between text-[11px] font-mono">
                                  <span className="text-[#5b5044]">
                                    {links.length > 0 ? `${links.length} Link(s)` : `No. ${filteredItems.length - globalIdx}`}
                                  </span>
                                  <span className="text-[#9e2a2b] font-bold group-hover:translate-x-0.5 transition-transform">
                                    Read &rarr;
                                  </span>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </div>
                )}
              </article>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* ====================================================================
          FULL-RESOLUTION ARTICLE READER MODAL (Complete Visible Text + Uncropped High-Res Photo)
          ==================================================================== */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={closeArticle}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80"
          >
            <motion.article
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={selectedArticle.title}
              className="aac-newsprint-sheet relative w-[96vw] max-w-[1040px] max-h-[90vh] border-2 border-[#cbbda8] shadow-[0_36px_96px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
            >
              <span aria-hidden="true" className="aac-paper-grain absolute inset-0 pointer-events-none" />

              {/* Top Navigation Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-3.5 border-b-2 border-[#1f1b16]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest font-bold text-[#9e2a2b]">
                    {extractNewsCategory(selectedArticle)}
                  </span>
                  <span className="text-[#5b5044]">&middot;</span>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#5b5044]">
                    {formatNewsDate(selectedArticle)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {selectedIndex >= 0 && filteredItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => stepArticle(-1)}
                        aria-label="Previous article"
                        className="w-8 h-8 rounded-sm border border-[#1f1b16]/25 hover:bg-[#1f1b16]/10 flex items-center justify-center text-[#1f1b16] cursor-pointer"
                      >
                        <IconChevronLeft />
                      </button>
                      <span className="font-mono text-xs text-[#463d34] px-1 tabular-nums">
                        {selectedIndex + 1} / {filteredItems.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => stepArticle(1)}
                        aria-label="Next article"
                        className="w-8 h-8 rounded-sm border border-[#1f1b16]/25 hover:bg-[#1f1b16]/10 flex items-center justify-center text-[#1f1b16] cursor-pointer"
                      >
                        <IconChevronRight />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={closeArticle}
                    aria-label="Close article reader"
                    className="ml-2 w-8 h-8 rounded-sm bg-[#1f1b16] text-[#faf6ee] hover:bg-[#9e2a2b] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <IconClose className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Complete Article Body + Uncropped High-Resolution Image */}
              <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 sm:px-9 py-6 space-y-6">
                <header className="border-b border-[#1f1b16]/20 pb-4">
                  <h2 className="aac-font-editorial text-2xl sm:text-4xl font-extrabold text-[#161310] leading-tight">
                    {selectedArticle.title}
                  </h2>
                  <p className="font-mono text-xs text-[#5b5044] mt-2 uppercase tracking-wider">
                    Published by The AAC Chronicle &middot; Room 3614, GRIET Hyderabad
                  </p>
                </header>

                {/* Complete Uncropped High-Resolution Image (click to zoom 100%) */}
                {(selectedArticle.mainImageUrl || selectedArticle.image) && (
                  <figure className="bg-[#eae0cc] p-2.5 sm:p-3 border border-[#cbbda8]">
                    <button
                      type="button"
                      onClick={() =>
                        setPhotoZoom({
                          src: optimizeImageUrl(
                            selectedArticle.mainImageUrl || selectedArticle.image,
                            1800
                          ),
                          caption:
                            selectedArticle.mainImageAltText || selectedArticle.title,
                        })
                      }
                      className="w-full flex items-center justify-center bg-[#dfd3bc]/40 cursor-zoom-in overflow-hidden"
                      aria-label="View full resolution photograph"
                    >
                      <img
                        src={optimizeImageUrl(
                          selectedArticle.mainImageUrl || selectedArticle.image,
                          1600
                        )}
                        alt={selectedArticle.mainImageAltText || selectedArticle.title}
                        className="max-w-full max-h-[60vh] w-auto h-auto object-contain"
                      />
                    </button>
                    <figcaption className="flex items-center justify-between gap-3 pt-2 px-1">
                      <span className="aac-font-hand text-base text-[#463d34]">
                        {selectedArticle.mainImageAltText || selectedArticle.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#9e2a2b]">
                        Click image to inspect full size
                      </span>
                    </figcaption>
                  </figure>
                )}

                {/* Full Untruncated Body Text */}
                <div
                  className={`aac-font-prose text-[17.5px] leading-[1.7] text-[#1f1b16] space-y-4 ${
                    articleParagraphs.join(" ").length > 360 ? "aac-broadsheet-cols" : ""
                  }`}
                >
                  {articleParagraphs.map((para, pIdx) => (
                    <p key={pIdx} className={pIdx === 0 ? "aac-dropcap" : ""}>
                      {para}
                    </p>
                  ))}
                </div>

                {/* External Reference Links */}
                {selectedLinks.length > 0 && (
                  <div className="pt-4 border-t border-[#1f1b16]/25 space-y-2">
                    <h3 className="font-mono text-xs uppercase tracking-widest font-bold text-[#9e2a2b]">
                      External Dispatches &amp; Links
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {selectedLinks.map((lnk, i) => (
                        <a
                          key={i}
                          href={lnk.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#efe7d6] hover:bg-[#1f1b16] text-[#1f1b16] hover:text-[#faf6ee] border border-[#cbbda8] font-mono text-xs font-bold transition-colors"
                        >
                          <span>{lnk.label}</span>
                          <IconExternal />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          FULL-SCREEN IMAGE LIGHTBOX (Complete Uncropped Print Zoom)
          ==================================================================== */}
      <AnimatePresence>
        {photoZoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPhotoZoom(null)}
            className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[#f5efe2] p-3 sm:p-5 border-2 border-[#cbbda8] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPhotoZoom(null)}
                aria-label="Close zoomed photograph"
                className="cursor-pointer absolute -top-3 -right-3 w-9 h-9 rounded-full bg-[#1f1b16] text-[#f5efe2] flex items-center justify-center shadow-lg hover:bg-[#9e2a2b] transition-colors"
              >
                <IconClose className="w-4 h-4" />
              </button>
              <img
                src={photoZoom.src}
                alt={photoZoom.caption}
                className="w-full max-h-[80vh] object-contain bg-[#181410]"
              />
              <p className="aac-font-hand text-xl text-[#1f1b16] mt-2 text-center">
                {photoZoom.caption}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
