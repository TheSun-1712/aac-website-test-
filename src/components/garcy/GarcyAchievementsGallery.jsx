import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaSearch,
  FaTimes,
  FaExternalLinkAlt,
  FaTrophy,
  FaSortAmountDown,
  FaAward,
} from "react-icons/fa";
import ArchiveShell from "@/components/archive/ArchiveShell";
import { useRegisterRoomControls } from "@/components/archive/RoomNavbarContext";
import AchievementsStage25D from "@/components/garcy/AchievementsStage25D";

const ARCHIVE_CATEGORIES = [
  { id: "all", label: "All achievements" },
  { id: "competition", label: "Competition awards" },
  { id: "research", label: "Research recognition" },
  { id: "institutional", label: "Institutional recognition" },
  { id: "collaborations", label: "Collaborations" },
];

const PLACEHOLDER_LOGOS = [
  "/images/aac1.png",
  "/images/aac2.png",
  "/images/aac3.png",
  "/images/logo.png",
];

function isRealPhoto(url) {
  if (!url || typeof url !== "string" || !url.trim()) return false;
  const lower = url.trim().toLowerCase();
  return !PLACEHOLDER_LOGOS.some((p) => lower.endsWith(p));
}

function getAchievementPhoto(item) {
  if (!item) return "";
  if (item.image) return item.image;
  if (item.mainImageUrl) return item.mainImageUrl;
  if (item.mainImage) return item.mainImage;
  let imgs = item.images;
  if (typeof imgs === "string" && imgs.trim().startsWith("[")) {
    try {
      imgs = JSON.parse(imgs);
    } catch (e) {}
  }
  if (Array.isArray(imgs)) {
    const first = imgs.find((u) => typeof u === "string" && u.trim());
    if (first) return first.trim();
  }
  return "";
}

function formatAchievementDate(rawDate) {
  if (!rawDate) return "";
  const str = String(rawDate);
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    }
  }
  return str;
}

function mapAchievementBucket(item) {
  const raw = `${item?.type || ""} ${item?.category || ""} ${item?.title || ""}`.toLowerCase();
  if (raw.includes("hackathon") || raw.includes("competition") || raw.includes("winner") || raw.includes("prize")) {
    return "competition";
  }
  if (raw.includes("mou") || raw.includes("alliance") || raw.includes("nrsc") || raw.includes("isro") || raw.includes("collab")) {
    return "collaborations";
  }
  if (raw.includes("patent") || raw.includes("publication") || raw.includes("scopus") || raw.includes("research")) {
    return "research";
  }
  return "institutional";
}

function extractYearNum(item) {
  const m = String(item?.date || item?.year || "").match(/\b(20\d\d)\b/);
  return m ? parseInt(m[1], 10) : 0;
}

function cleanTitle(text) {
  if (!text || typeof text !== "string") return text;
  return text.replace(/Nidaar\s+Price\s+Winners/gi, "Nidaar Prize Winners");
}

/**
 * GarcyAchievementsGallery
 * Exhibition-style AAC Achievement Gallery:
 * - Persistent left Archive Index (Search, Categories, Years, Sort) + Mobile Drawer
 * - Full continuous exhibition grid (no hidden entries)
 * - Exhibit opening detail panel with enlarged photo/certificate & ?id= URL sync
 */
export default function GarcyAchievementsGallery({ items = [] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "oldest" | "category"
  const [activeExhibit, setActiveExhibit] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState("25d"); // "25d" | "2d"
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  const getExhibitId = useCallback(
    (item, idx) => String(item?.id || item?._id || item?.slug || `ach-${idx}`),
    []
  );

  const availableYears = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      const y = extractYearNum(item);
      if (y) set.add(String(y));
    });
    return ["all", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = items.filter((item) => {
      const title = cleanTitle(item.title || "").toLowerCase();
      const registry = (item.registry || item.organization || "").toLowerCase();
      const desc = cleanTitle(item.desc || item.description || "").toLowerCase();

      const matchesSearch =
        !q || title.includes(q) || registry.includes(q) || desc.includes(q);
      const matchesCategory =
        selectedCategory === "all" ||
        mapAchievementBucket(item) === selectedCategory;
      const yr = extractYearNum(item);
      const matchesYear =
        selectedYear === "all" || String(yr) === selectedYear;

      return matchesSearch && matchesCategory && matchesYear;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") return extractYearNum(a) - extractYearNum(b);
      if (sortBy === "category") {
        return (a.category || "").localeCompare(b.category || "");
      }
      return extractYearNum(b) - extractYearNum(a);
    });
  }, [items, searchTerm, selectedCategory, selectedYear, sortBy]);

  // Sync with ?id=<achievement-id> for deep links & back/forward
  useEffect(() => {
    if (!router.isReady || items.length === 0) return;
    const queryId = router.query?.id ? String(router.query.id) : null;
    if (queryId) {
      const found = items.find((it, idx) => getExhibitId(it, idx) === queryId);
      if (found) setActiveExhibit(found);
    } else {
      setActiveExhibit(null);
    }
  }, [router.isReady, router.query?.id, items, getExhibitId]);

  const openExhibit = useCallback(
    (item, idx, forceModal = false) => {
      const id = getExhibitId(item, idx);
      setActiveExhibit(item);
      if (forceModal || viewMode === "2d") {
        setModalOpen(true);
      }
      if (router.isReady) {
        router.push(
          { pathname: router.pathname, query: { ...router.query, id } },
          undefined,
          { shallow: true }
        );
      }
    },
    [getExhibitId, router, viewMode]
  );

  const openExhibitById = useCallback(
    (id, forceModal = false) => {
      const idx = items.findIndex((it, i) => getExhibitId(it, i) === id);
      if (idx !== -1) {
        openExhibit(items[idx], idx, forceModal);
      }
    },
    [items, getExhibitId, openExhibit]
  );

  const closeExhibit = useCallback(() => {
    setModalOpen(false);
    setActiveExhibit(null);
    if (router.isReady && router.query?.id) {
      const nextQuery = { ...router.query };
      delete nextQuery.id;
      router.push(
        { pathname: router.pathname, query: nextQuery },
        undefined,
        { shallow: true }
      );
    }
  }, [router]);

  // Keyboard support: Escape closes detail panel; Left/Right cycles filtered exhibits
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT") {
        return;
      }
      if (e.key === "Escape") {
        if (modalOpen) {
          setModalOpen(false);
        } else if (activeExhibit) {
          closeExhibit();
        }
      }
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && filteredItems.length > 0 && activeExhibit) {
        const curId = getExhibitId(activeExhibit, items.indexOf(activeExhibit));
        const curFilteredIdx = filteredItems.findIndex(
          (it) => getExhibitId(it, items.indexOf(it)) === curId
        );
        if (curFilteredIdx !== -1) {
          const delta = e.key === "ArrowRight" ? 1 : -1;
          const nextItem =
            filteredItems[(curFilteredIdx + delta + filteredItems.length) % filteredItems.length];
          openExhibit(nextItem, items.indexOf(nextItem));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeExhibit, modalOpen, filteredItems, items, getExhibitId, openExhibit, closeExhibit]);

  const renderArchiveIndex = () => (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <FaSearch
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
          style={{ color: "var(--aac-text-secondary)" }}
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search achievements, awards..."
          aria-label="Search achievement archive"
          className="w-full pl-9 pr-8 py-2.5 rounded-lg text-sm font-sans focus:outline-none"
          style={{
            background: "var(--aac-bg-elevated)",
            border: "1px solid var(--aac-border)",
            color: "var(--aac-text-primary)",
          }}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            <FaTimes className="text-xs" />
          </button>
        )}
      </div>

      {/* Category Index */}
      <div>
        <div
          className="text-xs font-mono uppercase tracking-wider font-semibold mb-2"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          Archive Index
        </div>
        <div className="space-y-1">
          {ARCHIVE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setMobileDrawerOpen(false);
                }}
                aria-pressed={active}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-sans transition-colors cursor-pointer flex items-center justify-between"
                style={
                  active
                    ? {
                        background: "var(--aac-primary)",
                        color: "var(--aac-primary-contrast)",
                        border: "1px solid var(--aac-primary)",
                        fontWeight: 700,
                      }
                    : {
                        background: "transparent",
                        color: "var(--aac-text-secondary)",
                        border: "1px solid transparent",
                      }
                }
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Year Index */}
      {availableYears.length > 2 && (
        <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
          <div
            className="text-xs font-mono uppercase tracking-wider font-semibold mb-2"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            Year
          </div>
          <div className="flex flex-wrap gap-1.5">
            {availableYears.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  className="px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          background: "var(--aac-teal)",
                          color: "#FFFFFF",
                          border: "1px solid var(--aac-teal)",
                          fontWeight: 700,
                        }
                      : {
                          background: "var(--aac-bg-elevated)",
                          color: "var(--aac-text-secondary)",
                          border: "1px solid var(--aac-border)",
                        }
                  }
                >
                  {yr === "all" ? "All" : yr}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Sort Control */}
      <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
        <label
          htmlFor="ach-sort"
          className="text-xs font-mono uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          <FaSortAmountDown className="text-xs" style={{ color: "var(--aac-teal)" }} />
          <span>Sort Exhibits</span>
        </label>
        <select
          id="ach-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full px-3 py-2 rounded-lg text-xs font-mono cursor-pointer focus:outline-none"
          style={{
            background: "var(--aac-bg-elevated)",
            border: "1px solid var(--aac-border)",
            color: "var(--aac-text-primary)",
          }}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="category">By category</option>
        </select>
      </div>

      {/* Direct Exhibit Directory List (Every Filtered Record Accessible Directly) */}
      <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
        <div
          className="text-xs font-mono uppercase tracking-wider font-semibold mb-2 flex items-center justify-between"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          <span>All Exhibits</span>
          <span style={{ color: "var(--aac-teal)" }}>{filteredItems.length}</span>
        </div>
        <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
          {filteredItems.map((item) => {
            const masterIdx = items.indexOf(item);
            const exId = getExhibitId(item, masterIdx);
            const isSelected =
              activeExhibit &&
              getExhibitId(activeExhibit, items.indexOf(activeExhibit)) === exId;
            return (
              <button
                key={exId}
                type="button"
                onClick={() => {
                  openExhibit(item, masterIdx);
                  setMobileDrawerOpen(false);
                }}
                aria-current={isSelected ? "true" : undefined}
                className="w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer border"
                style={{
                  background: isSelected
                    ? "color-mix(in srgb, var(--aac-primary) 16%, var(--aac-surface))"
                    : "var(--aac-bg-elevated)",
                  borderColor: isSelected
                    ? "var(--aac-primary)"
                    : "var(--aac-border)",
                }}
              >
                <div
                  className="text-xs font-sans font-bold line-clamp-1"
                  style={{ color: isSelected ? "var(--aac-primary)" : "var(--aac-text-primary)" }}
                >
                  {cleanTitle(item.title || "Achievement")}
                </div>
                <div
                  className="text-xs font-mono font-semibold mt-0.5 flex items-center justify-between"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  <span className="truncate">{item.category || "Honor"}</span>
                  <span>{extractYearNum(item) || item.date || ""}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const selectedExhibitId = activeExhibit
    ? getExhibitId(activeExhibit, items.indexOf(activeExhibit))
    : null;

  const activeFilteredIdx = useMemo(() => {
    if (!selectedExhibitId) return -1;
    return filteredItems.findIndex(
      (it) => getExhibitId(it, items.indexOf(it)) === selectedExhibitId
    );
  }, [selectedExhibitId, filteredItems, items, getExhibitId]);

  const stepExhibit = useCallback(
    (delta) => {
      if (filteredItems.length === 0) return;
      const nextIdx =
        activeFilteredIdx === -1
          ? delta > 0
            ? 0
            : filteredItems.length - 1
          : (activeFilteredIdx + delta + filteredItems.length) %
            filteredItems.length;
      const nextItem = filteredItems[nextIdx];
      openExhibit(nextItem, items.indexOf(nextItem));
    },
    [filteredItems, activeFilteredIdx, items, openExhibit]
  );

  const roomNavbarConfig = useMemo(
    () => ({
      accentColor: "var(--aac-primary)",
      directoryOpen,
      recordCount: filteredItems.length,
      viewMode,
      view25DLabel: "2.5D Road",
      view2DLabel: "Compact List",
      showOverview: false,
      showQuality: false,
      hasPrev: filteredItems.length > 1,
      hasNext: filteredItems.length > 1,
      primaryFilters: ARCHIVE_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.id === "all" ? "All Wings" : cat.label,
        active: selectedCategory === cat.id,
      })),
      selectFilters:
        availableYears.length > 2
          ? [
              {
                id: "year",
                label: "Year",
                value: selectedYear,
                options: availableYears.map((y) => ({
                  id: y,
                  label: y === "all" ? "All Years" : y,
                })),
              },
            ]
          : [],
    }),
    [
      directoryOpen,
      filteredItems.length,
      viewMode,
      selectedCategory,
      availableYears,
      selectedYear,
    ]
  );

  useRegisterRoomControls(roomNavbarConfig, {
    onToggleDirectory: () => {
      if (typeof window !== "undefined" && window.innerWidth >= 1024) {
        setDirectoryOpen((prev) => !prev);
      } else {
        setMobileDrawerOpen((prev) => !prev);
      }
    },
    onSelectPrimaryFilter: (catId) => {
      setSelectedCategory(catId);
      closeExhibit();
    },
    onSelectSubFilter: (groupId, val) => {
      if (groupId === "year") setSelectedYear(val);
    },
    onPrev: () => stepExhibit(-1),
    onNext: () => stepExhibit(1),
    onSelectViewMode: setViewMode,
  });

  const render2DCardsGrid = () => (
    filteredItems.length === 0 ? (
      <div
        className="p-12 text-center rounded-[14px] border"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-border)",
          color: "var(--aac-text-secondary)",
        }}
      >
        No matching achievements found.
      </div>
    ) : (
      <div className="px-4 sm:px-8 py-6 max-w-[1380px] mx-auto space-y-10">
        {(() => {
          const yearBuckets = new Map();
          filteredItems.forEach((item) => {
            const yr = extractYearNum(item);
            const key = yr ? String(yr) : "Heritage";
            if (!yearBuckets.has(key)) yearBuckets.set(key, []);
            yearBuckets.get(key).push(item);
          });
          const keys = Array.from(yearBuckets.keys()).sort((a, b) => {
            if (a === "Heritage") return 1;
            if (b === "Heritage") return -1;
            return Number(b) - Number(a);
          });
          return keys.map((yearKey) => {
            const bucketItems = yearBuckets.get(yearKey) || [];
            return (
              <div key={yearKey}>
                <div
                  className="flex items-baseline justify-between border-b pb-2.5 mb-5"
                  style={{ borderColor: "var(--aac-border)" }}
                >
                  <h2 className="font-serif italic font-bold text-2xl sm:text-3xl" style={{ color: "var(--aac-primary)" }}>
                    {yearKey}
                  </h2>
                  <span className="font-mono text-xs font-bold uppercase tracking-wider" style={{ color: "var(--aac-text-secondary)" }}>
                    {bucketItems.length} {bucketItems.length === 1 ? "Milestone" : "Milestones"}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {bucketItems.map((item) => {
                    const masterIdx = items.indexOf(item);
                    const exId = getExhibitId(item, masterIdx);
                    const rawImg = getAchievementPhoto(item);
                    const showPhoto = isRealPhoto(rawImg) && !brokenImages[exId];
                    const title = cleanTitle(item.title || "Achievement");
                    const isSelected = selectedExhibitId === exId;

                    return (
                      <motion.button
                        key={exId}
                        type="button"
                        onClick={() => openExhibit(item, masterIdx)}
                        whileHover={{ y: -4 }}
                        transition={{ duration: 0.22 }}
                        className="text-left rounded-[14px] overflow-hidden flex flex-col justify-between cursor-pointer group transition-all"
                        style={{
                          background: "var(--aac-surface)",
                          border: isSelected
                            ? "1.5px solid var(--aac-primary)"
                            : "1px solid var(--aac-border)",
                          boxShadow: isSelected
                            ? "0 16px 36px color-mix(in srgb, var(--aac-primary) 24%, transparent)"
                            : "0 10px 26px var(--aac-shadow-card)",
                        }}
                      >
                        {showPhoto ? (
                          <div
                            className="relative w-full h-48 overflow-hidden border-b"
                            style={{
                              background: "var(--aac-bg-elevated)",
                              borderColor: "var(--aac-border)",
                            }}
                          >
                            <img
                              src={rawImg}
                              alt={title}
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [exId]: true }))
                              }
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        ) : (
                          <div
                            className="w-full h-24 px-5 flex items-center justify-between border-b"
                            style={{
                              background: "var(--aac-paper, #F7EFE0)",
                              borderColor: "var(--aac-paper-border, #D2C3A7)",
                            }}
                          >
                            <span
                              className="px-2.5 py-0.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider"
                              style={{ background: "var(--aac-burgundy)", color: "#FFFFFF" }}
                            >
                              {item.category || "Recognition"}
                            </span>
                            <FaAward
                              className="text-2xl"
                              style={{ color: "var(--aac-primary)" }}
                            />
                          </div>
                        )}

                        <div className="p-5 flex-1 flex flex-col justify-between w-full">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span
                                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold"
                                style={{ background: "var(--aac-burgundy)", color: "#FFFFFF" }}
                              >
                                {item.category || "Honor"}
                              </span>
                              {item.date && (
                                <span
                                  className="px-2 py-0.5 rounded text-xs font-mono font-bold border"
                                  style={{
                                    background: "color-mix(in srgb, var(--aac-burgundy) 18%, var(--aac-surface))",
                                    borderColor: "var(--aac-burgundy)",
                                    color: "var(--aac-text-primary)",
                                  }}
                                >
                                  {formatAchievementDate(item.date)}
                                </span>
                              )}
                            </div>

                            <h3
                              className="font-sans font-extrabold text-lg leading-snug mb-2 transition-colors"
                              style={{ color: "var(--aac-text-primary)" }}
                            >
                              {title}
                            </h3>

                            {(item.desc || item.description) && (
                              <p
                                className="text-sm font-medium font-sans line-clamp-2 leading-relaxed mb-2"
                                style={{ color: "var(--aac-text-secondary)" }}
                              >
                                {cleanTitle(item.desc || item.description)}
                              </p>
                            )}

                            {item.registry && (
                              <p
                                className="text-xs font-mono font-bold line-clamp-1"
                                style={{ color: "var(--aac-teal)" }}
                              >
                                {item.registry}
                              </p>
                            )}
                          </div>

                          <div
                            className="mt-4 pt-3 border-t flex items-center justify-between text-xs font-mono font-bold"
                            style={{
                              borderColor: "var(--aac-border)",
                              color: "var(--aac-primary)",
                            }}
                          >
                            <span>View Record</span>
                            <FaExternalLinkAlt className="text-xs" />
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          });
        })()}
      </div>
    )
  );

  const dossierNode = activeExhibit ? (
    <aside
      aria-label="Selected Exhibit Details"
      className="w-full lg:w-[440px] xl:w-[480px] h-full max-h-full flex flex-col rounded-xl border backdrop-blur-xl shadow-2xl overflow-hidden pointer-events-auto"
      style={{
        background: "var(--aac-surface)",
        borderColor: "var(--aac-primary)",
        color: "var(--aac-text-primary)",
      }}
    >
      <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
        {isRealPhoto(getAchievementPhoto(activeExhibit)) && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full h-52 rounded-xl overflow-hidden border cursor-pointer group"
            style={{
              background: "var(--aac-bg-elevated)",
              borderColor: "var(--aac-border)",
            }}
            title="Enlarge certificate / award photo"
          >
            <img
              src={getAchievementPhoto(activeExhibit)}
              alt={cleanTitle(activeExhibit.title)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span
              className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold"
              style={{
                background: "var(--aac-burgundy)",
                color: "#FFFFFF",
              }}
            >
              {activeExhibit.category || "Achievement"}
            </span>
            {activeExhibit.date && (
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                style={{
                  background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                  borderColor: "var(--aac-burgundy)",
                  color: "var(--aac-text-primary)",
                }}
              >
                {formatAchievementDate(activeExhibit.date)}
              </span>
            )}
          </div>

          <h3 className="font-sans font-extrabold text-xl leading-snug mb-1.5" style={{ color: "var(--aac-text-primary)" }}>
            {cleanTitle(activeExhibit.title)}
          </h3>

          {activeExhibit.registry && (
            <div className="text-xs font-mono font-bold mb-2" style={{ color: "var(--aac-teal)" }}>
              {activeExhibit.registry}
            </div>
          )}

          <p className="text-sm font-medium font-sans leading-relaxed mb-4" style={{ color: "var(--aac-text-secondary)" }}>
            {cleanTitle(activeExhibit.desc || activeExhibit.description)}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="px-3.5 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer"
              style={{ background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }}
            >
              Open Full Dossier
            </button>
            <button
              type="button"
              onClick={closeExhibit}
              className="px-3.5 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer"
              style={{
                background: "var(--aac-bg-elevated)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-primary)",
              }}
            >
              Close
            </button>
            {activeExhibit.link && (
              <Link
                href={activeExhibit.link}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-bold border"
                style={{
                  background: "color-mix(in srgb, var(--aac-teal) 20%, var(--aac-surface))",
                  borderColor: "var(--aac-teal)",
                  color: "var(--aac-text-primary)",
                }}
              >
                <span>Official Record</span>
                <FaExternalLinkAlt className="text-xs" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </aside>
  ) : null;

  return (
    <>
      <ArchiveShell
        directoryTitle="Archive Index"
        directoryContent={renderArchiveIndex()}
        directoryOpen={directoryOpen}
        onSetDirectoryOpen={setDirectoryOpen}
        mobileDrawerOpen={mobileDrawerOpen}
        onSetMobileDrawerOpen={setMobileDrawerOpen}
        recordCount={filteredItems.length}
        accentColor="var(--aac-primary)"
        stageTint="color-mix(in srgb, var(--aac-primary) 12%, transparent)"
        mainContent={
          viewMode === "25d" ? (
            <AchievementsStage25D
              items={filteredItems}
              allItems={items}
              selectedId={selectedExhibitId}
              onSelectExhibit={(id) => openExhibitById(id)}
            />
          ) : (
            render2DCardsGrid()
          )
        }
        dossierContent={dossierNode}
      />

      {/* Fullscreen Certificate / Exhibit Detail Modal */}
      <AnimatePresence>
        {modalOpen && activeExhibit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[130] backdrop-blur-md flex items-center justify-center p-4"
            style={{ background: "var(--aac-overlay)" }}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-[20px] shadow-2xl"
              style={{
                background: "var(--aac-surface)",
                border: "1px solid var(--aac-primary)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Enlarged Certificate / Award Image */}
              {isRealPhoto(getAchievementPhoto(activeExhibit)) && (
                <div
                  className="relative w-full max-h-[360px] overflow-hidden border-b"
                  style={{ borderColor: "var(--aac-border)", background: "var(--aac-bg-elevated)" }}
                >
                  <img
                    src={getAchievementPhoto(activeExhibit)}
                    alt={cleanTitle(activeExhibit.title)}
                    className="w-full max-h-[360px] object-contain mx-auto"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold"
                        style={{
                          background: "var(--aac-burgundy)",
                          color: "#FFFFFF",
                        }}
                      >
                        {activeExhibit.category || "Achievement"}
                      </span>
                      {activeExhibit.date && (
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                          style={{
                            background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                            borderColor: "var(--aac-burgundy)",
                            color: "var(--aac-text-primary)",
                          }}
                        >
                          {formatAchievementDate(activeExhibit.date)}
                        </span>
                      )}
                    </div>

                    <h2
                      className="font-sans font-extrabold text-2xl sm:text-3xl leading-tight"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {cleanTitle(activeExhibit.title)}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    aria-label="Close exhibit modal"
                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      border: "1px solid var(--aac-border)",
                      color: "var(--aac-text-secondary)",
                    }}
                  >
                    <FaTimes />
                  </button>
                </div>

                {activeExhibit.registry && (
                  <div
                    className="text-sm font-sans font-bold mb-4 flex items-center gap-2"
                    style={{ color: "var(--aac-teal)" }}
                  >
                    <FaTrophy className="text-xs" />
                    <span>{activeExhibit.registry}</span>
                  </div>
                )}

                <p
                  className="font-sans text-base font-medium leading-relaxed mb-6"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {cleanTitle(activeExhibit.desc || activeExhibit.description)}
                </p>

                <div
                  className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
                  style={{ borderColor: "var(--aac-border)" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
                      closeExhibit();
                    }}
                    className="px-4 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      border: "1px solid var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    &larr; Back to Archive
                  </button>

                  {activeExhibit.link && (
                    <Link
                      href={activeExhibit.link}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-sans font-bold"
                      style={{
                        background: "var(--aac-primary)",
                        color: "var(--aac-primary-contrast)",
                      }}
                    >
                      <span>View Official Record</span>
                      <FaExternalLinkAlt className="text-xs" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
