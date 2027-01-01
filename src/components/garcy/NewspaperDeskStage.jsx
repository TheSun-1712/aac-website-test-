import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import HTMLFlipBook from "react-pageflip";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { optimizeImageUrl } from "@/lib/placeholders";
import {
  buildNewsCategoryStats,
  extractNewsCategory,
  extractNewsId,
  extractNewsTimestamp,
  formatNewsDate,
} from "@/components/archive/newsMetadata";

const NewsPageLeaf = React.forwardRef(({ children, className = "" }, ref) => (
  <div
    ref={ref}
    className={`aac-newsprint-sheet relative border border-[#cbbda8] p-5 sm:p-8 flex flex-col justify-between overflow-hidden ${className}`}
  >
    <span aria-hidden="true" className="aac-paper-grain absolute inset-0 pointer-events-none" />
    {children}
  </div>
));
NewsPageLeaf.displayName = "NewsPageLeaf";

/* --- Crisp SVG Icons --- */
const IconArrowLeft = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const IconChevronLeft = ({ className = "w-5 h-5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const IconChevronRight = ({ className = "w-5 h-5" }) => (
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

const IconListAlt = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M7 8h10M7 12h10M7 16h6" />
  </svg>
);

const IconBookOpen = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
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

/* Main-Character Articulated Brass Desk Lamp leaning prominently over the table */
function MainCharacterBrassLamp({ lampOn, chainPulling, onToggle }) {
  return (
    <div className="relative lg:absolute top-0 left-0 sm:left-2 lg:top-2 lg:left-4 z-30 select-none flex justify-start">
      <button
        type="button"
        aria-pressed={lampOn}
        aria-label="Pull lamp chain to toggle desk spotlight"
        onClick={onToggle}
        className="group relative text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5bb7e] rounded-md cursor-pointer"
      >
        <svg
          viewBox="0 0 320 290"
          className="w-[210px] h-[190px] sm:w-[270px] sm:h-[245px] lg:w-[320px] lg:h-[290px] overflow-visible drop-shadow-[0_24px_38px_rgba(0,0,0,0.92)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="brassMainGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E6B97D" />
              <stop offset="45%" stopColor="#9C6B32" />
              <stop offset="100%" stopColor="#422607" />
            </linearGradient>
            <radialGradient id="bulbMainGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF4DF" stopOpacity="1" />
              <stop offset="45%" stopColor="#F5BB7E" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#D7A166" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="coneMainGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE5B8" stopOpacity="0.40" />
              <stop offset="55%" stopColor="#F5BB7E" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#F5BB7E" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Dramatic Volumetric Light Cone cast across the table & newspaper */}
          <polygon
            points="196,158 460,330 390,410 120,295 148,188"
            fill="url(#coneMainGrad)"
            className="transition-opacity duration-300"
            style={{ opacity: lampOn ? 1 : 0 }}
          />

          {/* Heavy Weighted Brass Desk Base */}
          <ellipse cx="66" cy="236" rx="54" ry="22" fill="#0B0704" fillOpacity="0.82" />
          <ellipse cx="64" cy="228" rx="48" ry="20" fill="#2A1F18" stroke="url(#brassMainGrad)" strokeWidth="3.5" />
          <ellipse cx="64" cy="222" rx="30" ry="12" fill="url(#brassMainGrad)" />
          {/* Base Brass Toggle Switch */}
          <circle cx="84" cy="230" r="5" fill={lampOn ? "#FFE2AC" : "#5e4e3f"} />

          {/* Lower Articulated Dual Arm */}
          <line x1="60" y1="218" x2="42" y2="112" stroke="url(#brassMainGrad)" strokeWidth="9" strokeLinecap="round" />
          <line x1="72" y1="218" x2="54" y2="112" stroke="#5a3c1b" strokeWidth="4" strokeLinecap="round" />
          <circle cx="46" cy="110" r="9.5" fill="#241A13" stroke="#E6B97D" strokeWidth="3" />

          {/* Upper Articulated Arm leaning over the paper */}
          <line x1="46" y1="110" x2="152" y2="62" stroke="url(#brassMainGrad)" strokeWidth="8.5" strokeLinecap="round" />
          <line x1="50" y1="118" x2="156" y2="70" stroke="#5a3c1b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="154" cy="64" r="8" fill="#241A13" stroke="#E6B97D" strokeWidth="3" />

          {/* Shade Swivel Neck */}
          <line x1="154" y1="64" x2="182" y2="86" stroke="url(#brassMainGrad)" strokeWidth="6.5" strokeLinecap="round" />

          {/* Warm Glowing Bulb Aura */}
          <circle
            cx="196"
            cy="158"
            r="52"
            fill="url(#bulbMainGlow)"
            className="transition-opacity duration-300"
            style={{ opacity: lampOn ? 1 : 0.08 }}
          />

          {/* Sculpted Matte-Black & Brass Lampshade */}
          <path
            d="M156 80 C174 64 210 68 232 94 L258 156 C232 176 180 176 148 152 L156 80 Z"
            fill="#1E1915"
            stroke="url(#brassMainGrad)"
            strokeWidth="3.5"
          />
          <ellipse
            cx="202"
            cy="154"
            rx="52"
            ry="15"
            transform="rotate(-12 202 154)"
            fill="#32281F"
            stroke="#9C6B32"
            strokeWidth="1.8"
          />
          <ellipse
            cx="198"
            cy="156"
            rx="24"
            ry="9"
            transform="rotate(-12 198 156)"
            fill="#FFF3DA"
            className="transition-opacity duration-300"
            style={{ opacity: lampOn ? 1 : 0.12 }}
          />

          {/* Interactive Dangling Brass Pull-Chain */}
          <g className={chainPulling ? "aac-chain-pulling" : ""}>
            <line x1="166" y1="158" x2="166" y2="202" stroke="#E6B97D" strokeWidth="2.5" strokeDasharray="4 2.5" />
            <circle cx="166" cy="208" r="6" fill="#E6B97D" stroke="#422607" strokeWidth="2" />
          </g>
        </svg>

        <span className="aac-font-hand text-lg text-[#f5bb7e] bg-[#140d08]/90 px-3 py-0.5 rounded-sm border border-[#5c4028]/70 absolute left-4 bottom-2 whitespace-nowrap -rotate-1 group-hover:text-white transition-colors shadow-lg">
          {lampOn ? "Pull chain · Lamp ON" : "Pull chain · Lamp OFF"}
        </span>
      </button>
    </div>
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

/**
 * Splits a story's text into fixed-capacity pages so long articles automatically
 * flow onto additional 2-page spreads (Pages 3–4, 5–6, etc.) without overflowing
 * the fixed physical newspaper height.
 */
function buildArticleSpreads(story) {
  if (!story) return [];
  const raw = String(story.content || story.rawBody || "").trim();
  const text =
    raw ||
    "Full dispatch details are archived in the Advanced Academic Center records at GRIET Hyderabad.";

  const words = text.split(/\s+/).filter(Boolean);
  const FIRST_PAGE_WORDS = 55; // Page 1 also holds headline + photo
  const FULL_PAGE_WORDS = 115; // Continuation pages hold ~115 words cleanly

  const pages = [];
  let cursor = 0;

  // Page 1 (Left of Spread 1)
  pages.push(words.slice(cursor, cursor + FIRST_PAGE_WORDS).join(" "));
  cursor += FIRST_PAGE_WORDS;

  // Page 2 (Right of Spread 1) + any additional pages if text is longer
  while (cursor < words.length || pages.length < 2) {
    const chunk = words.slice(cursor, cursor + FULL_PAGE_WORDS).join(" ");
    pages.push(chunk);
    cursor += FULL_PAGE_WORDS;
    if (cursor >= words.length && pages.length % 2 === 0) break;
    if (cursor >= words.length && pages.length % 2 === 1) {
      pages.push(""); // Trailing right-hand notes/links page
      break;
    }
  }

  // Group into 2-page spreads
  const spreads = [];
  for (let i = 0; i < pages.length; i += 2) {
    spreads.push({
      leftText: pages[i] || "",
      rightText: pages[i + 1] || "",
      leftPageNum: i + 1,
      rightPageNum: i + 2,
      isFirstSpread: i === 0,
      isLastSpread: i + 2 >= pages.length,
      totalStoryPages: pages.length,
    });
  }
  return spreads;
}

export default function NewspaperDeskStage({ items = [], initialSelectedId = null }) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [viewMode, setViewMode] = useState(initialSelectedId ? "reading" : "desk"); // "desk" | "reading" | "list"
  const [lampOn, setLampOn] = useState(true);
  const [chainPulling, setChainPulling] = useState(false);
  const [deskTilt, setDeskTilt] = useState({ rx: 0, ry: 0 });
  const [isClient, setIsClient] = useState(false);
  const [selectedId, setSelectedId] = useState(initialSelectedId);
  const [photoModal, setPhotoModal] = useState(null);
  const [currentBookPage, setCurrentBookPage] = useState(0);
  const flipBookRef = useRef(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Short 25vh scroll: tilted desk straightens (18deg -> 0deg), then next scroll goes straight to footer
  const deskRunwayRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: deskRunwayRef,
    offset: ["start start", "end end"],
  });
  const cameraScale = useTransform(scrollYProgress, [0, 0.85, 1], [0.84, 1, 1]);
  const cameraRotateX = useTransform(scrollYProgress, [0, 0.85, 1], [18, 0, 0]);
  const scrollHintOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Plain List filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
      setViewMode("reading");
    }
  }, [initialSelectedId]);

  const sortedItems = useMemo(() => {
    return [...(Array.isArray(items) ? items : [])].sort(
      (a, b) => extractNewsTimestamp(b) - extractNewsTimestamp(a)
    );
  }, [items]);

  const categoryStats = useMemo(() => buildNewsCategoryStats(sortedItems), [sortedItems]);

  const filteredListItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sortedItems.filter((item) => {
      const cat = extractNewsCategory(item).toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (activeCategory !== "all" && cat !== activeCategory) return false;
      if (q) {
        const hay = `${item.title || ""} ${item.content || ""} ${item.rawBody || ""} ${extractNewsCategory(item)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedItems, activeCategory, searchTerm]);

  const latestEdition = sortedItems[0] || null;
  const backIssues = useMemo(() => sortedItems.slice(1, 5), [sortedItems]);

  // Build flat list of physical pages across all dispatches for react-pageflip
  const bookPages = useMemo(() => {
    const pages = [];
    sortedItems.forEach((story, storyIdx) => {
      const spreads = buildArticleSpreads(story);
      const storyId = extractNewsId(story, storyIdx);
      const startPageIndex = pages.length;
      spreads.forEach((sp) => {
        pages.push({
          key: `${storyId}-p${sp.leftPageNum}`,
          side: "left",
          story,
          storyIdx,
          storyId,
          startPageIndex,
          pageNum: sp.leftPageNum,
          totalStoryPages: sp.totalStoryPages,
          isFirstSpread: sp.isFirstSpread,
          isLastSpread: sp.isLastSpread,
          text: sp.leftText,
        });
        pages.push({
          key: `${storyId}-p${sp.rightPageNum}`,
          side: "right",
          story,
          storyIdx,
          storyId,
          startPageIndex,
          pageNum: sp.rightPageNum,
          totalStoryPages: sp.totalStoryPages,
          isFirstSpread: sp.isFirstSpread,
          isLastSpread: sp.isLastSpread,
          text: sp.rightText,
        });
      });
    });
    return pages;
  }, [sortedItems]);

  const activeStoryIndex = useMemo(() => {
    if (sortedItems.length === 0) return 0;
    if (!selectedId) return 0;
    const idx = sortedItems.findIndex((item, i) => extractNewsId(item, i) === selectedId);
    return idx >= 0 ? idx : 0;
  }, [selectedId, sortedItems]);

  const startBookPage = useMemo(() => {
    const found = bookPages.find((p) => p.storyIdx === activeStoryIndex);
    return found ? found.startPageIndex : 0;
  }, [bookPages, activeStoryIndex]);

  const currentStory = bookPages[currentBookPage]?.story || sortedItems[activeStoryIndex] || null;
  const hasPrev = currentBookPage > 0;
  const hasNext = currentBookPage < bookPages.length - 1;

  const toggleLamp = useCallback(() => {
    setChainPulling(true);
    setTimeout(() => setChainPulling(false), 260);
    setLampOn((prev) => !prev);
  }, []);

  const syncUrlForStory = useCallback(
    (id) => {
      if (typeof window === "undefined") return;
      if (!initialSelectedId) {
        window.history.pushState({ newsId: id }, "", `/News/${id}`);
      } else {
        router.push(`/News/${id}`, undefined, { shallow: true });
      }
    },
    [initialSelectedId, router]
  );

  const openReadingView = useCallback(
    (item, idx = 0) => {
      if (!item) return;
      const id = extractNewsId(item, idx);
      const targetPage = bookPages.find((p) => p.storyId === id)?.startPageIndex ?? 0;
      setSelectedId(id);
      setCurrentBookPage(targetPage);
      setViewMode("reading");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
        syncUrlForStory(id);
      }
      setTimeout(() => {
        try {
          const api =
            typeof flipBookRef.current?.pageFlip === "function"
              ? flipBookRef.current.pageFlip()
              : null;
          api?.turnToPage?.(targetPage);
        } catch { }
      }, 60);
    },
    [bookPages, prefersReducedMotion, syncUrlForStory]
  );

  const backToDesk = useCallback(() => {
    setViewMode("desk");
    setSelectedId(null);
    setCurrentBookPage(0);
    if (typeof window !== "undefined") {
      if (initialSelectedId) {
        router.push("/News");
      } else {
        window.history.pushState({}, "", "/News");
      }
    }
  }, [initialSelectedId, router]);

  const turnPage = useCallback((dir) => {
    const api =
      typeof flipBookRef.current?.pageFlip === "function"
        ? flipBookRef.current.pageFlip()
        : null;
    if (!api) return;
    if (dir > 0) api.flipNext();
    else api.flipPrev();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const path = window.location.pathname;
      if (path === "/News" || path === "/News/") {
        setViewMode("desk");
        setSelectedId(null);
      } else {
        const seg = path.split("/News/")[1];
        if (seg) {
          setSelectedId(decodeURIComponent(seg));
          setViewMode("reading");
        }
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
      if (e.key === "Escape") {
        if (photoModal) setPhotoModal(null);
        else if (viewMode === "reading") backToDesk();
      } else if (viewMode === "reading" && !photoModal) {
        if (e.key === "ArrowLeft") turnPage(-1);
        else if (e.key === "ArrowRight") turnPage(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [photoModal, viewMode, backToDesk, turnPage]);

  const handleDeskMouseMove = (e) => {
    if (prefersReducedMotion || viewMode !== "desk") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setDeskTilt({ rx: Number((-ny * 3.5).toFixed(2)), ry: Number((nx * 4.5).toFixed(2)) });
  };

  return (
    <div className="aac-room-backdrop relative min-h-[calc(100vh-72px)] w-full flex flex-col">
      {/* Top-Center Handwritten "News" Ink Title (stays anchored at top, doesn't float down on scroll) */}
      {viewMode !== "list" && (
        <div className="pointer-events-none absolute top-7 sm:top-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center py-1">
          <motion.span
            className="aac-font-hand text-5xl sm:text-6xl font-bold text-[#f5d5a7] tracking-wide leading-none drop-shadow-[0_1px_12px_rgba(0,0,0,0.85)]"
            initial={prefersReducedMotion ? false : { clipPath: "inset(0 100% 0 0)", opacity: 0.9 }}
            animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.9, ease: "easeInOut" }}
          >
            News
          </motion.span>
          <svg viewBox="0 0 140 16" className="w-32 sm:w-36 h-3.5 mt-0.5 text-[#f5bb7e]" fill="none">
            <motion.path
              d="M4 10 Q 68 3, 134 9"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ delay: 1.4, duration: 0.4, ease: "easeOut" }}
            />
          </svg>
        </div>
      )}

      {/* ====================================================================
          VIEW 1: THE EDITOR'S DESK (Standing FOV -> Scroll to Zoom Closer)
          ==================================================================== */}
      {viewMode === "desk" && (
        <div ref={deskRunwayRef} className={prefersReducedMotion ? "relative min-h-screen" : "relative min-h-[128vh]"}>
          <section
            onMouseMove={handleDeskMouseMove}
            onMouseLeave={() => setDeskTilt({ rx: 0, ry: 0 })}
            className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center px-3 sm:px-6 pt-24 pb-4"
            style={{ perspective: "1450px" }}
          >

            {!prefersReducedMotion && (
              <motion.div
                style={{ opacity: scrollHintOpacity }}
                className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-1 rounded-full bg-[#140c06]/90 border border-[#5c4028]/75 shadow-xl"
              >

              </motion.div>
            )}

            {/* 3D Desk Slab: Starts tilted in perspective -> straightens -> next scroll hits footer */}
            <motion.div
              className="aac-table-slab aac-desk-surface relative w-full max-w-[1440px] min-h-[84vh] rounded-md px-4 sm:px-6 lg:px-10 py-6 lg:py-10 flex flex-col lg:flex-row items-center justify-center origin-center"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                    scale: cameraScale,
                    rotateX: cameraRotateX,
                    transformStyle: "preserve-3d",
                  }
              }
            >
              {/* Warm Lamp Pool + Cast Beam + Off Overlay */}
              <div
                aria-hidden="true"
                className="aac-lamp-pool absolute inset-0 pointer-events-none rounded-md"
                style={{ opacity: lampOn ? 1 : 0 }}
              />
              <div
                aria-hidden="true"
                className="aac-lamp-beam-cast absolute inset-0 pointer-events-none rounded-md"
                style={{ opacity: lampOn ? 1 : 0 }}
              />
              <div
                aria-hidden="true"
                className="aac-lamp-ambient-off absolute inset-0 pointer-events-none z-10 rounded-md"
                style={{ opacity: lampOn ? 0 : 1 }}
              />

              {/* Main-Character Pull-Chain Brass Lamp */}
              <MainCharacterBrassLamp lampOn={lampOn} chainPulling={chainPulling} onToggle={toggleLamp} />

              {/* Coffee Ring + Top-Down Ceramic Mug Prop */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute bottom-10 left-16 z-10 w-24 h-24 rounded-full aac-coffee-ring pointer-events-none opacity-85"
              />
              <div
                aria-hidden="true"
                className="hidden lg:block absolute bottom-14 left-10 z-20 pointer-events-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.75)]"
              >
                <svg width="76" height="76" viewBox="0 0 80 80" fill="none">
                  {/* Mug handle */}
                  <path d="M58 34 C72 34, 72 52, 56 50" stroke="#d8cfc0" strokeWidth="6" strokeLinecap="round" />
                  {/* Mug body */}
                  <circle cx="38" cy="42" r="24" fill="#e6decb" stroke="#bfb299" strokeWidth="2" />
                  {/* Dark coffee */}
                  <circle cx="38" cy="42" r="19" fill="#2c190c" />
                  <ellipse cx="33" cy="36" rx="7" ry="3.5" transform="rotate(-22 33 36)" fill="#5c391e" opacity="0.55" />
                </svg>
              </div>

              {/* Brass Fountain Pen Prop (picks up on load, writes "News" at top-center, returns to desk) */}
              <motion.div
                aria-hidden="true"
                className="hidden lg:block absolute bottom-8 right-14 z-40 pointer-events-none drop-shadow-[0_12px_18px_rgba(0,0,0,0.75)]"
                initial={{ x: 0, y: 0, rotate: -12, scale: 1 }}
                animate={
                  prefersReducedMotion
                    ? { x: 0, y: 0, rotate: -12, scale: 1 }
                    : {
                      x: [0, -610, -565, -525, -580, -490, 0],
                      y: [0, -670, -682, -668, -660, -662, 0],
                      rotate: [-12, -32, -26, -34, -28, -30, -12],
                      scale: [1, 1.18, 1.18, 1.18, 1.18, 1.16, 1],
                    }
                }
                transition={{
                  duration: 2.4,
                  times: [0, 0.23, 0.42, 0.6, 0.72, 0.8, 1],
                  ease: "easeInOut",
                }}
              >
                <svg width="160" height="24" viewBox="0 0 160 24" fill="none">
                  <defs>
                    <linearGradient id="penBody" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#1c1917" />
                      <stop offset="70%" stopColor="#2f2a26" />
                      <stop offset="100%" stopColor="#c89b5a" />
                    </linearGradient>
                  </defs>
                  <rect x="18" y="7" width="108" height="9" rx="4.5" fill="url(#penBody)" stroke="#8c6838" strokeWidth="0.8" />
                  <rect x="108" y="7" width="6" height="9" fill="#e0b575" />
                  <polygon points="126,8 152,11.5 126,15" fill="#e0b575" />
                  <circle cx="138" cy="11.5" r="1.2" fill="#241a10" />
                </svg>
              </motion.div>

              {/* 3D Desk Workspace Grid */}
              <div className="aac-spread-perspective relative z-20 w-full max-w-6xl mx-auto lg:pl-52 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mt-2 lg:mt-0">
                {/* Left/Center: Fixed-Length Latest Edition Broadsheet */}
                <div className="lg:col-span-7 flex flex-col items-center">
                  {latestEdition && (
                    <motion.div
                      className="w-full max-w-xl aac-preserve-3d"
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { rotateX: deskTilt.rx, rotateY: deskTilt.ry }
                      }
                      transition={{ type: "spring", stiffness: 120, damping: 18 }}
                    >
                      <button
                        type="button"
                        onClick={() => openReadingView(latestEdition, 0)}
                        aria-label={`Open latest edition: ${latestEdition.title}`}
                        className="group w-full h-[540px] sm:h-[580px] text-left flex flex-col justify-between relative aac-newsprint-sheet p-5 sm:p-7 border border-[#cbbda8] -rotate-1 hover:rotate-0 hover:-translate-y-2 transition-all duration-200 cursor-pointer aac-paper-shadow-main overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5bb7e]"
                        style={{
                          filter: lampOn ? "brightness(1) contrast(1)" : "brightness(0.42) contrast(0.95)",
                        }}
                      >
                        <span aria-hidden="true" className="aac-newsprint-fold absolute inset-0 pointer-events-none" />
                        <span aria-hidden="true" className="aac-paper-grain absolute inset-0 pointer-events-none" />

                        {/* Top Masthead */}
                        <div className="relative">
                          <div className="text-center border-b-2 border-[#1f1b16] pb-2 mb-3">
                            <div className="flex items-center justify-between border-b border-[#1f1b16]/20 pb-1 mb-1.5 text-xs aac-font-hand tracking-wider text-[#5b5044]">
                              <span>Vol. XXII · No. {sortedItems.length}</span>
                              <span className="text-[#9e2a2b] font-bold text-sm">★ Latest Edition</span>
                              <span>{formatNewsDate(latestEdition)}</span>
                            </div>
                            <h1 className="aac-font-masthead text-4xl sm:text-5xl text-[#1f1b16] leading-none">
                              The AAC Chronicle
                            </h1>
                          </div>

                          {/* Lead Headline */}
                          <header className="mb-3">
                            <h2 className="aac-font-editorial text-2xl sm:text-[1.85rem] font-bold leading-tight text-[#1f1b16] group-hover:underline decoration-2 underline-offset-4 line-clamp-2">
                              {latestEdition.title}
                            </h2>
                            <p className="aac-font-hand text-base text-[#5b5044] mt-0.5">
                              {extractNewsCategory(latestEdition)} — Room 3614, GRIET Hyderabad
                            </p>
                          </header>
                        </div>

                        {/* Photo + Handwritten Teaser */}
                        <div className="relative grid grid-cols-1 sm:grid-cols-12 gap-4 items-start flex-1 min-h-0">
                          {(latestEdition.mainImageUrl || latestEdition.image) && (
                            <div className="sm:col-span-6">
                              <figure className="bg-[#eae0cc] p-1.5 border border-[#cbbda8]">
                                <img
                                  src={optimizeImageUrl(latestEdition.mainImageUrl || latestEdition.image, 640)}
                                  alt={latestEdition.mainImageAltText || latestEdition.title}
                                  className="aac-news-photo w-full h-44 sm:h-52 object-cover"
                                />
                                <figcaption className="aac-font-hand text-base text-[#5b5044] pt-1 px-1">
                                  AAC Press Archive
                                </figcaption>
                              </figure>
                            </div>
                          )}

                          <div className={(latestEdition.mainImageUrl || latestEdition.image) ? "sm:col-span-6 flex flex-col justify-between h-full" : "sm:col-span-12 flex flex-col justify-between h-full"}>
                            <p className="aac-font-prose aac-dropcap text-[17px] leading-snug text-[#1f1b16] line-clamp-6">
                              {(latestEdition.content || latestEdition.rawBody || "").trim().length > 24
                                ? latestEdition.content || latestEdition.rawBody
                                : "Unfold this edition to inspect the full dispatch, photographs, and archive notes from Room 3614, GRIET Hyderabad."}
                            </p>
                            <div className="pt-2 flex items-center justify-between border-t border-[#1f1b16]/20 mt-2">
                              <span className="aac-font-hand text-xl font-bold text-[#9e2a2b] -rotate-1 group-hover:translate-x-1 transition-transform">
                                Click to unfold &amp; read →
                              </span>
                              <IconBookOpen className="w-4 h-4 text-[#5b5044]" />
                            </div>
                          </div>
                        </div>
                      </button>
                    </motion.div>
                  )}
                </div>

                {/* Right: Fanned Stack of Back Issues + Plain List Bookmark */}
                <aside aria-label="Back issues stack" className="lg:col-span-5 flex flex-col items-center lg:items-start gap-4">
                  <div className="w-full max-w-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="aac-font-hand text-2xl font-bold text-[#f5bb7e]">
                        Back Issues on Desk
                      </h2>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#1e150e]/90 border border-[#5c4028] text-[#f5bb7e] hover:text-white aac-font-hand text-lg transition-colors"
                      >
                        <IconListAlt className="w-3.5 h-3.5" />
                        <span>Plain List ({sortedItems.length})</span>
                      </button>
                    </div>

                    <div className="flex flex-col -space-y-2">
                      {backIssues.map((issue, bIdx) => {
                        const globalIdx = bIdx + 1;
                        const rotations = ["rotate-2", "-rotate-2 translate-x-2", "rotate-1 -translate-x-1", "-rotate-1"];
                        const bgClass = bIdx % 2 === 1 ? "aac-newsprint-aged" : "aac-newsprint-sheet";
                        return (
                          <motion.button
                            key={extractNewsId(issue, globalIdx)}
                            type="button"
                            onClick={() => openReadingView(issue, globalIdx)}
                            whileHover={prefersReducedMotion ? undefined : { y: -6, rotate: 0, scale: 1.02 }}
                            transition={{ duration: 0.18 }}
                            className={`relative z-10 hover:z-30 w-full h-[126px] text-left flex flex-col justify-between ${bgClass} text-[#1f1b16] p-3.5 border border-[#cbbda8] ${rotations[bIdx % rotations.length]} aac-paper-shadow-stack cursor-pointer overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f5bb7e]`}
                            style={{
                              filter: lampOn ? "brightness(1) contrast(1)" : "brightness(0.42) contrast(0.95)",
                            }}
                          >
                            <header className="flex items-center justify-between gap-2 border-b border-[#1f1b16]/20 pb-1 text-xs aac-font-hand">
                              <span className={bIdx === 0 ? "text-[#9e2a2b] font-bold" : "text-[#5b5044] font-bold"}>
                                {extractNewsCategory(issue)} · {formatNewsDate(issue)}
                              </span>
                              <span className="text-[#5b5044]">No. {sortedItems.length - globalIdx}</span>
                            </header>
                            <h3 className="aac-font-editorial text-lg font-bold text-[#1f1b16] leading-tight line-clamp-1">
                              {issue.title}
                            </h3>
                            <p className="aac-font-prose text-sm text-[#5b5044] line-clamp-1">
                              {issue.content || issue.rawBody || ""}
                            </p>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </aside>
              </div>
            </motion.div>
          </section>
        </div>
      )}

      {/* ====================================================================
          VIEW 2: READING VIEW (react-pageflip Interactive Broadsheet)
          ==================================================================== */}
      {viewMode === "reading" && bookPages.length > 0 && (
        <section className="aac-desk-surface relative flex-1 flex flex-col items-center justify-center px-3 sm:px-6 lg:px-10 pt-32 pb-8 overflow-hidden">
          <div
            aria-hidden="true"
            className="aac-lamp-pool absolute inset-0 pointer-events-none"
            style={{ opacity: lampOn ? 1 : 0 }}
          />
          <div
            aria-hidden="true"
            className="aac-lamp-ambient-off absolute inset-0 pointer-events-none z-10"
            style={{ opacity: lampOn ? 0 : 1 }}
          />

          {/* Compact Desk Controls Strip (No duplicate navbar!) */}
          <div className="relative z-20 w-full max-w-6xl flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={backToDesk}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a120c]/90 border border-[#5c4028] text-[#f5efe2] aac-font-hand text-lg hover:bg-[#2a1d14] transition-colors"
              >
                <IconArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Desk</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("list")}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a120c]/90 border border-[#5c4028] text-[#f5bb7e] aac-font-hand text-lg hover:bg-[#2a1d14] transition-colors"
              >
                <IconListAlt className="w-3.5 h-3.5" />
                <span>Plain List</span>
              </button>

              <button
                type="button"
                onClick={toggleLamp}
                className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a120c]/90 border border-[#5c4028] text-[#f5bb7e] aac-font-hand text-lg hover:bg-[#2a1d14] transition-colors"
              >
                <span>{lampOn ? "Lamp: ON" : "Lamp: OFF"}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={!hasPrev}
                onClick={() => turnPage(-1)}
                className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1a120c]/90 border border-[#5c4028] text-[#f5efe2] hover:bg-[#2a1d14] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <IconChevronLeft />
              </button>
              <span className="aac-font-hand text-xl text-[#f5efe2] px-2 tabular-nums">
                Page {currentBookPage + 1} of {bookPages.length}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={!hasNext}
                onClick={() => turnPage(1)}
                className="cursor-pointer inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1a120c]/90 border border-[#5c4028] text-[#f5efe2] hover:bg-[#2a1d14] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <IconChevronRight />
              </button>
            </div>
          </div>

          {/* Interactive react-pageflip Broadsheet Book */}
          <div
            className="relative z-20 w-full max-w-6xl flex justify-center"
            style={{
              filter: lampOn ? "brightness(1) contrast(1)" : "brightness(0.55) contrast(0.95)",
            }}
          >
            {isClient && (
              <HTMLFlipBook
                ref={flipBookRef}
                width={540}
                height={640}
                size="stretch"
                minWidth={300}
                maxWidth={580}
                minHeight={480}
                maxHeight={660}
                drawShadow={true}
                maxShadowOpacity={0.55}
                flippingTime={prefersReducedMotion ? 150 : 1050}
                usePortrait={true}
                startPage={startBookPage}
                showCover={false}
                mobileScrollSupport={true}
                onFlip={(e) => {
                  const pageIdx = e?.data ?? 0;
                  setCurrentBookPage(pageIdx);
                  const pageMeta = bookPages[pageIdx];
                  if (pageMeta?.storyId) {
                    setSelectedId(pageMeta.storyId);
                    syncUrlForStory(pageMeta.storyId);
                  }
                }}
                className="shadow-[0_28px_60px_-12px_rgba(0,0,0,0.88)]"
              >
                {bookPages.map((pg) => {
                  const pImg = pg.story?.mainImageUrl || pg.story?.image || "/images/AAC1.png";
                  const pLinks = extractLinksList(pg.story?.links);
                  return (
                    <NewsPageLeaf key={pg.key}>
                      {pg.side === "left" ? (
                        <>
                          <div className="relative">
                            <div className="flex items-center justify-between border-b-2 border-[#1f1b16] pb-1.5 mb-3 text-xs font-mono uppercase tracking-wider text-[#5b5044]">
                              <span>The AAC Chronicle</span>
                              <span>Vol. XXII · No. {sortedItems.length - pg.storyIdx}</span>
                              <span>Page {pg.pageNum}</span>
                            </div>

                            {pg.isFirstSpread ? (
                              <>
                                <header className="mb-3">
                                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#9e2a2b] font-bold">
                                    {extractNewsCategory(pg.story)} · {formatNewsDate(pg.story)}
                                  </span>
                                  <h1 className="aac-font-editorial text-2xl sm:text-[1.7rem] font-bold leading-tight text-[#1f1b16] mt-0.5 line-clamp-2">
                                    {pg.story.title}
                                  </h1>
                                </header>

                                <figure className="bg-[#eae0cc] p-1.5 border border-[#cbbda8] mb-3">
                                  <img
                                    src={optimizeImageUrl(pImg, 900)}
                                    alt={pg.story.mainImageAltText || pg.story.title}
                                    className="aac-news-photo w-full h-44 object-cover"
                                  />
                                  <figcaption className="aac-font-hand text-base text-[#5b5044] pt-1 px-1 truncate">
                                    {pg.story.mainImageAltText || "AAC Field Documentation"}
                                  </figcaption>
                                </figure>

                                <p className="aac-font-prose aac-dropcap text-[15.5px] leading-relaxed text-[#1f1b16]">
                                  {pg.text}
                                </p>
                              </>
                            ) : (
                              <>
                                <div className="mb-3">
                                  <span className="aac-font-hand text-xl text-[#9e2a2b] font-bold">
                                    Continued: {pg.story.title}
                                  </span>
                                </div>
                                <p className="aac-font-prose text-[16px] leading-relaxed text-[#1f1b16]">
                                  {pg.text}
                                </p>
                              </>
                            )}
                          </div>

                          <div className="relative pt-2 border-t border-[#1f1b16]/15 flex items-center justify-between text-xs font-mono text-[#5b5044]">
                            <span>GRIET · Hyderabad</span>
                            <span className="aac-font-hand text-base">Swipe or drag corner →</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="relative">
                            <div className="flex items-center justify-between border-b-2 border-[#1f1b16] pb-1.5 mb-3 text-xs font-mono uppercase tracking-wider text-[#5b5044]">
                              <span>Field Notes &amp; Prints</span>
                              <span>{formatNewsDate(pg.story)}</span>
                              <span>Page {pg.pageNum}</span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                              <div className={pg.isFirstSpread ? "sm:col-span-7" : "sm:col-span-12"}>
                                <h2 className="aac-font-editorial text-xl font-bold text-[#1f1b16] mb-1.5">
                                  {pg.text ? "Dispatch Continuation" : "Editorial Notes"}
                                </h2>
                                <p className="aac-font-prose text-[15.5px] leading-relaxed text-[#1f1b16]">
                                  {pg.text ||
                                    "Archived by the Advanced Academic Center editorial desk at GRIET Hyderabad."}
                                </p>
                                <p className="aac-font-hand text-xl text-[#9e2a2b] -rotate-1 mt-3">
                                  * Margin note: Verified Room 3614 dispatch!
                                </p>
                              </div>

                              {pg.isFirstSpread && (
                                <div className="sm:col-span-5 flex flex-col items-center pt-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPhotoModal({
                                        src: optimizeImageUrl(pImg, 1400),
                                        caption: pg.story.mainImageAltText || pg.story.title,
                                      })
                                    }
                                    className="cursor-pointer relative group bg-[#faf6ee] p-1.5 border border-[#cbbda8] shadow-md rotate-2 hover:rotate-0 hover:scale-105 transition-transform duration-200 text-left"
                                    aria-label="Enlarge taped photograph"
                                  >
                                    <span
                                      aria-hidden="true"
                                      className="aac-tape-strip absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-4 -rotate-2"
                                    />
                                    <img
                                      src={optimizeImageUrl(pImg, 640)}
                                      alt={pg.story.mainImageAltText || pg.story.title}
                                      className="aac-news-photo w-full h-36 object-cover"
                                    />
                                    <span className="block aac-font-hand text-sm text-[#1f1b16] mt-1">
                                      Taped print — click to zoom
                                    </span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="relative pt-3 border-t border-[#1f1b16]/20 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              {pLinks.length > 0 ? (
                                <div className="flex flex-wrap gap-3">
                                  {pLinks.map((lnk, i) => (
                                    <a
                                      key={i}
                                      href={lnk.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-mono text-xs text-[#9e2a2b] hover:underline font-bold"
                                    >
                                      <span>{lnk.label}</span>
                                      <IconExternal className="w-3 h-3" />
                                    </a>
                                  ))}
                                </div>
                              ) : (
                                <span className="font-mono text-xs text-[#5b5044]">
                                  AAC Press Archive · GRIET
                                </span>
                              )}
                            </div>

                            <span className="aac-font-hand text-lg font-bold text-[#9e2a2b]">
                              {pg.isLastSpread ? "Next Dispatch →" : `Continued on Page ${pg.pageNum + 1} →`}
                            </span>
                          </div>
                        </>
                      )}
                    </NewsPageLeaf>
                  );
                })}
              </HTMLFlipBook>
            )}
          </div>
        </section>
      )}

      {/* ====================================================================
          VIEW 3: ARCHIVE LEDGER & CLIPPING BINDER (On the Desk)
          ==================================================================== */}
      {viewMode === "list" && (
        <section className="aac-desk-surface relative flex-1 px-4 sm:px-8 pt-20 pb-14 overflow-hidden">
          {/* Warm overhead lamp pool */}
          <div
            aria-hidden="true"
            className="aac-lamp-pool absolute inset-0 pointer-events-none"
            style={{ opacity: lampOn ? 1 : 0 }}
          />
          <div
            aria-hidden="true"
            className="aac-lamp-ambient-off absolute inset-0 pointer-events-none z-10"
            style={{ opacity: lampOn ? 0 : 1 }}
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 max-w-5xl mx-auto aac-newsprint-sheet aac-paper-shadow-main border border-[#cbbda8] px-5 sm:px-10 py-7 sm:py-9"
            style={{
              filter: lampOn ? "brightness(1) contrast(1)" : "brightness(0.55) contrast(0.95)",
            }}
          >
            <span aria-hidden="true" className="aac-paper-grain absolute inset-0 pointer-events-none" />

            {/* Top Navigation & Lamp Toggle */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[#1f1b16]/25 pb-3 mb-4">
              <button
                type="button"
                onClick={backToDesk}
                className="cursor-pointer inline-flex items-center gap-1.5 aac-font-hand text-xl font-bold text-[#9e2a2b] hover:underline"
              >
                <IconArrowLeft className="w-4 h-4" />
                <span>Back to Editor&apos;s Desk</span>
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleLamp}
                  className="cursor-pointer px-3 py-0.5 rounded-full border border-[#1f1b16]/30 bg-[#eae0cc] font-mono text-xs uppercase tracking-wider text-[#1f1b16] hover:bg-[#dfd2b8] transition-colors"
                >
                  {lampOn ? "Lamp: ON" : "Lamp: OFF"}
                </button>
                <span className="aac-font-hand text-lg text-[#5b5044] border border-[#9e2a2b]/50 px-2.5 py-0.5 rotate-2 bg-[#faf6ee]">
                  {filteredListItems.length} Indexed Dispatches
                </span>
              </div>
            </div>

            {/* Broadsheet Masthead & Search Ledger */}
            <div className="relative border-b-4 border-double border-[#1f1b16] pb-6 mb-5 flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9e2a2b] font-bold">
                  Vol. XXII · Press Clipping Index · GRIET Hyderabad
                </span>
                <h1 className="aac-font-masthead text-4xl sm:text-5xl text-[#1f1b16] mt-1 leading-none">
                  The AAC Chronicle Archive
                </h1>
                <p className="aac-font-prose text-[15px] text-[#5b5044] mt-2">
                  Browse every verified Room 3614 dispatch, or open any clipping directly in the 2-page broadsheet.
                </p>
              </div>

              <div className="flex items-center w-full md:w-80 bg-[#faf6ee] border-2 border-[#1f1b16]/40 focus-within:border-[#1f1b16] shadow-inner">
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search announcements"
                  placeholder="Search headlines, topics..."
                  className="w-full bg-transparent border-0 px-3.5 py-2 aac-font-prose text-base text-[#1f1b16] placeholder:text-[#6b5e50] focus:outline-none"
                />
                <span className="px-3 text-[#5b5044]">
                  <IconSearch />
                </span>
              </div>
            </div>

            {/* Ink-Stamped Category Tabs */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`cursor-pointer px-3.5 py-1 font-mono text-xs uppercase tracking-wider border transition-colors ${activeCategory === "all"
                      ? "bg-[#1f1b16] text-[#f5efe2] border-[#1f1b16] font-bold shadow-sm"
                      : "bg-[#faf6ee] text-[#1f1b16] border-[#cbbda8] hover:bg-[#eae0cc]"
                    }`}
                >
                  All ({sortedItems.length})
                </button>
                {categoryStats.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`cursor-pointer px-3.5 py-1 font-mono text-xs uppercase tracking-wider border transition-colors ${activeCategory === cat.id
                        ? "bg-[#1f1b16] text-[#f5efe2] border-[#1f1b16] font-bold shadow-sm"
                        : "bg-[#faf6ee] text-[#1f1b16] border-[#cbbda8] hover:bg-[#eae0cc]"
                      }`}
                  >
                    {cat.label} ({cat.count})
                  </button>
                ))}
              </div>
            </div>

            {/* Taped Newspaper Clippings Grid */}
            {filteredListItems.length === 0 ? (
              <div className="relative py-16 text-center border border-dashed border-[#1f1b16]/30 bg-[#faf6ee]/60">
                <p className="aac-font-editorial text-2xl font-bold text-[#1f1b16] mb-1">
                  No matching clippings found
                </p>
                <p className="aac-font-prose text-sm text-[#5b5044] mb-4">
                  Try another keyword or clear your category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setActiveCategory("all");
                  }}
                  className="cursor-pointer px-4 py-1.5 font-mono text-xs uppercase tracking-wider bg-[#1f1b16] text-[#f5efe2]"
                >
                  Reset Archive Filters
                </button>
              </div>
            ) : (
              <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredListItems.map((story, idx) => {
                  const img = story.mainImageUrl || story.image;
                  const globalIdx = sortedItems.indexOf(story);
                  const tiltClass = idx % 2 === 0 ? "md:-rotate-[0.4deg]" : "md:rotate-[0.4deg]";
                  return (
                    <motion.article
                      key={extractNewsId(story, idx)}
                      whileHover={prefersReducedMotion ? undefined : { y: -4, rotate: 0 }}
                      transition={{ duration: 0.18 }}
                      onClick={() => openReadingView(story, globalIdx)}
                      className={`group cursor-pointer relative bg-[#faf6ee] border border-[#cbbda8] p-5 flex flex-col justify-between shadow-[4px_8px_20px_rgba(0,0,0,0.12)] hover:shadow-[8px_16px_28px_rgba(0,0,0,0.2)] transition-shadow ${tiltClass}`}
                    >
                      {/* Corner masking tape accent */}
                      <span
                        aria-hidden="true"
                        className="aac-tape-strip absolute -top-2 right-6 w-12 h-4 rotate-3 pointer-events-none"
                      />

                      <div>
                        <header className="flex items-center justify-between gap-2 border-b border-[#1f1b16]/20 pb-1.5 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="aac-font-editorial text-sm font-bold text-[#5b5044]">
                              #{String(globalIdx + 1).padStart(2, "0")}
                            </span>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9e2a2b] font-bold">
                              {extractNewsCategory(story)}
                            </span>
                            {globalIdx === 0 && (
                              <span className="aac-font-hand text-base text-[#9e2a2b] -rotate-2 font-bold">
                                ★ Latest!
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[11px] text-[#5b5044]">
                            {formatNewsDate(story)}
                          </span>
                        </header>

                        <div className="flex gap-4 items-start">
                          {img && (
                            <div className="w-28 h-24 flex-shrink-0 bg-[#eae0cc] p-1 border border-[#cbbda8]">
                              <img
                                src={optimizeImageUrl(img, 420)}
                                alt={story.mainImageAltText || story.title}
                                loading="lazy"
                                className="aac-news-photo w-full h-full object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h2 className="aac-font-editorial text-xl font-bold leading-snug text-[#1f1b16] group-hover:underline decoration-2 underline-offset-2 mb-1.5">
                              {story.title}
                            </h2>
                            <p className="aac-font-prose text-sm text-[#4a4035] line-clamp-3 leading-relaxed">
                              {(story.content || story.rawBody || "").trim().length > 24
                                ? story.content || story.rawBody
                                : "Archived press dispatch from Room 3614, Advanced Academic Center."}
                            </p>
                          </div>
                        </div>
                      </div>

                      <footer className="mt-4 pt-2.5 border-t border-[#cbbda8]/80 flex items-center justify-between">
                        <span className="aac-font-hand text-base text-[#5b5044]">
                          Broadsheet Edition
                        </span>
                        <span className="aac-font-hand text-xl text-[#9e2a2b] font-bold group-hover:translate-x-1 transition-transform">
                          Unfold in Paper →
                        </span>
                      </footer>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </motion.div>
        </section>
      )}

      {/* Taped Print Lightbox Modal */}
      <AnimatePresence>
        {photoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 sm:p-8"
            onClick={() => setPhotoModal(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full aac-newsprint-sheet p-5 border border-[#cbbda8] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPhotoModal(null)}
                aria-label="Close enlarged photo"
                className="cursor-pointer absolute -top-4 -right-4 w-10 h-10 rounded-full bg-[#1e1712] text-[#f5efe2] border border-[#3d3025] flex items-center justify-center hover:bg-[#2c221a]"
              >
                <IconClose />
              </button>
              <img
                src={photoModal.src}
                alt={photoModal.caption}
                className="w-full max-h-[65vh] object-contain bg-[#16100b]"
              />
              <p className="aac-font-hand text-2xl text-[#1f1b16] mt-3 text-center">
                {photoModal.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
