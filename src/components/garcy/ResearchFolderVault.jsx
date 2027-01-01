import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { FaFileAlt, FaUserFriends } from "react-icons/fa";
import { extractResearchDomain, extractResearchYear } from "@/components/archive/researchMetadata";
import { optimizeImageUrl } from "@/lib/placeholders";

function formatLeadAuthors(item) {
  if (Array.isArray(item?.authors) && item.authors.length > 0) {
    return item.authors.join(", ");
  }
  return String(item?.authors || item?.participants || "").trim();
}

export default function ResearchFolderVault({
  items = [],
  activeIndex = 0,
  onChangeIndex,
  onOpenPaper,
  isModalOpen = false,
  getRecordId,
}) {
  const wheelLockRef = useRef(0);
  const dragStartRef = useRef(null);
  const [viewportW, setViewportW] = useState(1280);

  useEffect(() => {
    const syncWidth = () => {
      if (typeof window !== "undefined") setViewportW(window.innerWidth);
    };
    syncWidth();
    window.addEventListener("resize", syncWidth);
    return () => window.removeEventListener("resize", syncWidth);
  }, []);

  const stepBy = useCallback(
    (delta) => {
      if (items.length === 0) return;
      const next = (activeIndex + delta + items.length) % items.length;
      onChangeIndex?.(next);
    },
    [items.length, activeIndex, onChangeIndex]
  );

  useEffect(() => {
    if (isModalOpen) return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        stepBy(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "Enter" && items[activeIndex]) {
        e.preventDefault();
        onOpenPaper?.(items[activeIndex]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen, stepBy, items, activeIndex, onOpenPaper]);

  const maxVisibleStack = Math.min(items.length, viewportW < 768 ? 4 : 6);

  // Build ordered forward folder stack from activeIndex (keeps drawer full seamlessly)
  const stackedFolders = useMemo(() => {
    const list = [];
    for (let d = 0; d < maxVisibleStack; d++) {
      const idx = (activeIndex + d) % items.length;
      list.push({ item: items[idx], idx, depth: d });
    }
    // Render back-to-front so front folder overlaps cleanly
    return list.reverse();
  }, [items, activeIndex, maxVisibleStack]);

  const handleWheel = (e) => {
    if (isModalOpen || items.length <= 1) return;
    const primary = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(primary) < 20) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 240) return;
    wheelLockRef.current = now;
    stepBy(primary > 0 ? 1 : -1);
  };

  const handlePointerDown = (e) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragStartRef.current = null;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) {
      stepBy(dx < 0 ? 1 : -1);
    }
  };

  const currentItem = items[activeIndex] || null;
  const folderWidth = viewportW < 640 ? 316 : viewportW < 1024 ? 430 : 488;
  const folderHeight = viewportW < 640 ? 278 : viewportW < 1024 ? 305 : 326;
  const stepX = viewportW < 640 ? 16 : viewportW < 1024 ? 32 : 44;
  const stepY = viewportW < 640 ? 20 : 28;
  const baseShiftX = viewportW < 640 ? -12 : viewportW < 1024 ? -40 : -72;

  return (
    <div
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative w-full min-h-[calc(100vh-var(--aac-header-height,0px))] flex flex-col justify-between p-5 sm:p-8 lg:p-10 select-none overflow-hidden"
    >
      {/* Top-Left Editorial Title matching video positioning */}
      <header className="relative z-20 pt-3 sm:pt-5 pl-6 sm:pl-10">
        <h1 className="font-serif font-bold text-4xl sm:text-5xl lg:text-[3.6rem] leading-[1.06] tracking-tight text-white">
          Research
          <span className="block text-[#C4B5FD]">Papers</span>
        </h1>
      </header>

      {/* Left Vertical Progress Scrubber Rail */}
      {items.length > 0 && (
        <aside
          aria-label="Paper index rail"
          className="hidden sm:flex flex-col items-center gap-2 fixed left-5 sm:left-8 top-1/2 -translate-y-1/2 z-30"
        >
          <span className="text-[10px] font-mono text-purple-200/80 mb-1">
            {currentItem ? extractResearchYear(currentItem) : ""}
          </span>
          <div className="relative w-4 flex flex-col items-center gap-2 py-2">
            <div className="absolute top-0 bottom-0 w-[2px] rounded-full bg-white/15" />
            {items.map((item, idx) => {
              const active = idx === activeIndex;
              const id = getRecordId ? getRecordId(item, idx) : idx;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeIndex?.(idx)}
                  title={`${item.title} (${extractResearchYear(item)})`}
                  aria-label={`Select ${item.title}`}
                  className="relative z-10 w-4 h-3 flex items-center justify-center cursor-pointer group"
                >
                  <span
                    className={`rounded-full transition-all duration-200 ${
                      active
                        ? "w-2.5 h-2.5 bg-[#B79DFF] ring-4 ring-purple-400/25"
                        : "w-1.5 h-1.5 bg-white/35 group-hover:bg-purple-200"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          <span className="text-[10px] font-mono text-white/45 mt-1">
            {String(activeIndex + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}
          </span>
        </aside>
      )}

      {/* Center-Right Stepped 3D Vault Drawer & Folder Stack */}
      <div className="relative flex-1 flex items-center justify-center lg:pl-24 my-4">
        {items.length === 0 ? (
          <div className="p-8 rounded-2xl research-vault-drawer text-center text-sm font-mono text-white/70">
            No research papers available in archive.
          </div>
        ) : (
          <motion.div
            animate={{
              opacity: isModalOpen ? 0.25 : 1,
              scale: isModalOpen ? 0.94 : 1,
            }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[820px] h-[440px] sm:h-[490px] flex items-center justify-center"
            style={{ perspective: "1800px" }}
          >
            {/* Architectural Filing Drawer Cradle */}
            <div
              aria-hidden="true"
              className="research-vault-drawer absolute bottom-6 sm:bottom-8 w-[94%] max-w-[700px] h-24 rounded-2xl pointer-events-none"
              style={{
                transform: "rotateX(56deg) rotateZ(-8deg) translateY(34px)",
              }}
            />

            {/* Stepped Physical Folders inside the Drawer */}
            {stackedFolders.map(({ item, idx, depth }) => {
              const isFront = depth === 0;
              const id = getRecordId ? getRecordId(item, idx) : idx;
              const year = extractResearchYear(item);
              const domain = extractResearchDomain(item);
              const authors = formatLeadAuthors(item);
              const venue = item.publication || item.journal || item.venue || "";
              const hasRealImage = Boolean(item.image || item.cover);
              const thumbUrl = hasRealImage
                ? optimizeImageUrl(item.image || item.cover, 480)
                : "";

              const tx = baseShiftX + depth * stepX;
              const ty = 42 - depth * stepY;
              const tz = 60 - depth * 66;
              const scale = 1 - depth * 0.036;
              const opacity = Math.max(0.45, 1 - depth * 0.11);

              return (
                <motion.div
                  key={id}
                  initial={false}
                  animate={{
                    x: tx,
                    y: ty,
                    z: tz,
                    rotateY: -11,
                    scale,
                    opacity,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 205,
                    damping: 25,
                    mass: 0.9,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isFront) {
                      onOpenPaper?.(item);
                    } else {
                      onChangeIndex?.(idx);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isFront ? `Open ${item.title}` : `Focus folder ${item.title}`
                  }
                  className="group cursor-pointer"
                  style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    marginLeft: -folderWidth / 2,
                    marginTop: -folderHeight / 2,
                    width: `${folderWidth}px`,
                    height: `${folderHeight}px`,
                    zIndex: 30 - depth * 4,
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Back Folder Plate + Protruding Lilac Index Tab */}
                  <div className="relative w-full h-full">
                    <div
                      className={`inline-flex items-center gap-2 h-8 sm:h-9 px-3.5 sm:px-4 rounded-t-xl max-w-[82%] transition-colors ${
                        isFront
                          ? "research-folder-tab"
                          : "research-folder-tab-back group-hover:brightness-110"
                      }`}
                    >
                      <span className="text-[10px] font-mono font-bold opacity-75 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs font-sans font-bold truncate">
                        {item.title}
                      </span>
                      <span className="text-[10px] font-mono font-semibold opacity-80 shrink-0 pl-1.5 border-l border-current/25">
                        {year}
                      </span>
                    </div>

                    {/* Peeking White Paper Leaves inside Folder */}
                    <div
                      aria-hidden="true"
                      className="absolute left-4 right-4 top-7 sm:top-8 h-5 rounded-t-lg bg-[#EAE6F4] border-t border-white/70"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-6 right-3 top-8 sm:top-9 h-5 rounded-t-lg bg-[#FAF9FD] border-t border-white"
                    />

                    {/* Front Obsidian-Lilac Folder Pocket with Thumbnail & Label */}
                    <div
                      className={`relative mt-2.5 w-full h-[calc(100%-2.6rem)] rounded-[20px] p-4 sm:p-5 flex flex-col justify-between ${
                        isFront
                          ? "research-folder-body research-folder-body-active"
                          : "research-folder-body"
                      }`}
                    >
                      {/* Folder Label Plate: Small DB Thumbnail + Title + Metadata */}
                      <div className="flex items-center gap-3.5 sm:gap-4 my-auto">
                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl bg-[#0F0D18] border border-purple-200/20 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                          {thumbUrl ? (
                            <img
                              src={thumbUrl}
                              alt={item.title}
                              loading={depth <= 2 ? "eager" : "lazy"}
                              decoding="async"
                              className="max-w-full max-h-full w-auto h-full object-contain rounded"
                            />
                          ) : (
                            <FaFileAlt className="text-2xl text-purple-300/60" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <span className="inline-block text-[10px] font-mono uppercase tracking-widest text-[#C4B5FD]">
                            {domain}
                          </span>
                          <h2 className="font-sans font-bold text-white text-base sm:text-lg leading-snug line-clamp-2">
                            {item.title}
                          </h2>
                          {authors && (
                            <p className="text-xs text-white/75 line-clamp-1 flex items-center gap-1.5">
                              <FaUserFriends className="text-[10px] text-purple-300/80 shrink-0" />
                              <span className="truncate">{authors}</span>
                            </p>
                          )}
                          {venue && (
                            <p className="text-[11px] font-mono text-white/50 truncate">
                              {venue}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Subtle Bottom Spine Strip */}
                      <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-white/45">
                        <span>{item.type || "Research Publication"}</span>
                        <span className="text-[#C4B5FD] group-hover:translate-x-0.5 transition-transform">
                          {isFront ? <>Click folder to open &rarr;</> : "Bring to front"}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Bottom-Left Whisper Readout matching video footer */}
      <footer className="relative z-20 pl-6 sm:pl-10 pb-1 flex items-center justify-between text-xs font-mono text-white/60">
        {currentItem ? (
          <span className="truncate max-w-[78vw]">
            {currentItem.title} &bull; {extractResearchYear(currentItem)}
          </span>
        ) : (
          <span />
        )}
        <span className="hidden sm:inline text-[10px] uppercase tracking-widest text-white/40">
          Scroll or click folder tab
        </span>
      </footer>
    </div>
  );
}
