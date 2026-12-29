import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const IconArrowLeft = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M19 12H5M12 19l-7-7 7-7" />
  </svg>
);

const IconArrowRight = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

const IconCalendar = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const IconExternalLink = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const IconMaximize2 = ({ className = "w-3 h-3" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

const IconNewspaper = ({ className = "w-4 h-4", style }) => (
  <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
    <path d="M18 14h-8" />
    <path d="M15 18h-5" />
    <path d="M10 6h8v4h-8V6Z" />
  </svg>
);

const IconRotateCcw = ({ className = "w-3 h-3" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const IconX = ({ className = "w-3.5 h-3.5" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
import ArchiveDirectory from "@/components/archive/ArchiveDirectory";
import ArchiveShell from "@/components/archive/ArchiveShell";
import { useArchiveSelection } from "@/components/archive/useArchiveSelection";
import { useRegisterRoomControls } from "@/components/archive/RoomNavbarContext";
import NewsStage25D from "@/components/garcy/NewsStage25D";
import {
  buildNewsCategoryStats,
  extractNewsCategory,
  extractNewsTimestamp,
  extractNewsYearMonth,
  formatNewsDate,
} from "@/components/archive/newsMetadata";

const NEWS_THEME = {
  textPrimary: "var(--aac-text-primary)",
  textSecondary: "var(--aac-text-secondary)",
  burgundy: "var(--aac-burgundy)",
  burgundyLight: "var(--aac-burgundy)",
  paper: "var(--aac-paper, #F7EFE0)",
  paperBorder: "var(--aac-paper-border, #D2C3A7)",
  paperText: "var(--aac-paper-text, #201D18)",
};

const MONTH_OPTIONS = [
  { id: "01", label: "Jan" },
  { id: "02", label: "Feb" },
  { id: "03", label: "Mar" },
  { id: "04", label: "Apr" },
  { id: "05", label: "May" },
  { id: "06", label: "Jun" },
  { id: "07", label: "Jul" },
  { id: "08", label: "Aug" },
  { id: "09", label: "Sep" },
  { id: "10", label: "Oct" },
  { id: "11", label: "Nov" },
  { id: "12", label: "Dec" },
];

function extractLinksList(rawLinks) {
  if (!rawLinks) return [];
  let normalized = rawLinks;
  if (typeof normalized === "string") {
    const trimmed = normalized.trim();
    if (!trimmed || trimmed === "[]" || trimmed === "{}") return [];
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        normalized = JSON.parse(trimmed);
      } catch (e) {
        return trimmed.startsWith("http") || trimmed.startsWith("/")
          ? [{ label: "Source Link", url: trimmed }]
          : [];
      }
    } else {
      return trimmed.startsWith("http") || trimmed.startsWith("/")
        ? [{ label: "Source Link", url: trimmed }]
        : [];
    }
  }
  if (Array.isArray(normalized)) {
    return normalized
      .map((entry, idx) => {
        if (typeof entry === "string" && entry.trim()) {
          return { label: `External Source ${idx + 1}`, url: entry.trim() };
        }
        if (entry && typeof entry === "object" && (entry.url || entry.href)) {
          return {
            label: entry.label || entry.title || `Source ${idx + 1}`,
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

export default function GarcyNewsSignalRoom({ items = [] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeYear, setActiveYear] = useState("all");
  const [activeMonth, setActiveMonth] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("25d");
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const categoryStats = useMemo(() => buildNewsCategoryStats(items), [items]);

  // Distinct real years present in data
  const yearOptions = useMemo(() => {
    const years = new Set();
    items.forEach((item) => {
      const { year } = extractNewsYearMonth(item);
      if (year) years.add(year);
    });
    return Array.from(years).sort((a, b) => Number(b) - Number(a));
  }, [items]);

  // Distinct months present (scoped to activeYear when chosen)
  const availableMonths = useMemo(() => {
    const months = new Set();
    items.forEach((item) => {
      const { year, month } = extractNewsYearMonth(item);
      if (month && (activeYear === "all" || year === activeYear)) {
        months.add(month);
      }
    });
    return MONTH_OPTIONS.filter((m) => months.has(m.id));
  }, [items, activeYear]);

  // Category taxonomy counts
  const categoryOptions = useMemo(() => {
    return [
      { id: "all", label: "All Publications", count: items.length },
      ...categoryStats,
    ];
  }, [items.length, categoryStats]);

  // Filtered and sorted records
  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = items.filter((item) => {
      const catLabel = extractNewsCategory(item);
      const catId = catLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      if (activeCategory !== "all" && catId !== activeCategory) return false;

      const { year, month } = extractNewsYearMonth(item);
      if (activeYear !== "all" && year !== activeYear) return false;
      if (activeMonth !== "all" && month !== activeMonth) return false;

      if (!q) return true;
      const haystack = [
        item.title,
        catLabel,
        item.content,
        item.rawBody,
        item.slug,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const ta = extractNewsTimestamp(a);
      const tb = extractNewsTimestamp(b);
      if (sortBy === "oldest") return ta - tb;
      return tb - ta;
    });
    return sorted;
  }, [items, searchTerm, activeCategory, activeYear, activeMonth, sortBy]);

  const {
    getId,
    selectedId,
    selectedItem,
    activeFilteredIdx,
    selectById,
    selectNext,
    selectPrev,
    clearSelection,
  } = useArchiveSelection({
    items,
    filteredItems,
    idPrefix: "news",
    onSelectHook: () => setMobileDrawerOpen(false),
  });

  const roomNavbarConfig = useMemo(
    () => ({
      accentColor: NEWS_THEME.burgundy,
      directoryOpen,
      recordCount: filteredItems.length,
      viewMode,
      view25DLabel: "2.5D Road",
      view2DLabel: "Compact List",
      showOverview: false,
      showQuality: false,
      hasPrev: activeFilteredIdx > 0,
      hasNext:
        activeFilteredIdx >= 0 && activeFilteredIdx < filteredItems.length - 1,
      primaryFilters: categoryOptions.map((cat) => ({
        id: cat.id,
        label: cat.id === "all" ? "All" : cat.label,
        active: activeCategory === cat.id,
      })),
      selectFilters: [
        ...(yearOptions.length > 0
          ? [
              {
                id: "year",
                label: "Publication Year",
                value: activeYear,
                options: [
                  { id: "all", label: "All Years" },
                  ...yearOptions.map((y) => ({ id: y, label: y })),
                ],
              },
            ]
          : []),
        ...(availableMonths.length > 0
          ? [
              {
                id: "month",
                label: "Publication Month",
                value: activeMonth,
                options: [{ id: "all", label: "All Months" }, ...availableMonths],
              },
            ]
          : []),
      ],
    }),
    [
      directoryOpen,
      filteredItems.length,
      viewMode,
      activeFilteredIdx,
      categoryOptions,
      activeCategory,
      yearOptions,
      activeYear,
      availableMonths,
      activeMonth,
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
      setActiveCategory(catId);
      clearSelection();
    },
    onSelectSubFilter: (groupId, val) => {
      if (groupId === "year") {
        setActiveYear(val);
        setActiveMonth("all");
      } else if (groupId === "month") {
        setActiveMonth(val);
      }
    },
    onPrev: selectPrev,
    onNext: selectNext,
    onSelectViewMode: setViewMode,
  });

  const filteredIdsSet = useMemo(() => {
    const set = new Set();
    filteredItems.forEach((item) => {
      const idx = items.indexOf(item);
      set.add(getId(item, idx >= 0 ? idx : 0));
    });
    return set;
  }, [filteredItems, items, getId]);

  const filterGroups = useMemo(() => {
    const groups = [];
    if (yearOptions.length > 0) {
      groups.push({
        id: "year",
        label: "Publication Year",
        value: activeYear,
        onChange: (val) => {
          setActiveYear(val);
          setActiveMonth("all");
        },
        options: [
          { id: "all", label: "All Years" },
          ...yearOptions.map((y) => ({ id: y, label: y })),
        ],
      });
    }
    if (availableMonths.length > 0) {
      groups.push({
        id: "month",
        label: "Month",
        value: activeMonth,
        onChange: setActiveMonth,
        options: [{ id: "all", label: "All Months" }, ...availableMonths],
      });
    }
    return groups;
  }, [yearOptions, availableMonths, activeYear, activeMonth]);

  const directoryContent = (
    <ArchiveDirectory
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      searchPlaceholder="Search headlines, categories, body..."
      taxonomyLabel="Categories"
      taxonomyOptions={categoryOptions}
      activeTaxonomy={activeCategory}
      onSelectTaxonomy={setActiveCategory}
      filterGroups={filterGroups}
      sortOptions={[
        { id: "newest", label: "Newest first" },
        { id: "oldest", label: "Oldest first" },
      ]}
      sortBy={sortBy}
      onSortChange={setSortBy}
      recordListLabel="Dispatches"
      records={filteredItems}
      getRecordId={(item) => {
        const origIdx = items.indexOf(item);
        return getId(item, origIdx >= 0 ? origIdx : 0);
      }}
      selectedId={selectedId}
      onSelectRecord={selectById}
      renderRecordMeta={(item) =>
        `${extractNewsCategory(item)} · ${formatNewsDate(item)}`
      }
      accentColor={NEWS_THEME.burgundy}
      accentSoftBg="color-mix(in srgb, var(--aac-burgundy) 18%, var(--aac-surface))"
      emptyMessage="No publications match these filters."
    />
  );

  // 2D Accessible Editorial Index Grid
  const fallback2D = (
    <div className="px-4 sm:px-8 py-6 max-w-[1380px] mx-auto">
      {filteredItems.length === 0 ? (
        <div
          className="text-center py-16 text-sm"
          style={{ color: NEWS_THEME.textSecondary }}
        >
          No publications match the current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item, idx) => {
            const origIdx = items.indexOf(item);
            const id = getId(item, origIdx >= 0 ? origIdx : idx);
            const isSelected = selectedId === id;
            const img = item.mainImageUrl || item.image;
            const cat = extractNewsCategory(item);
            const dateLabel = formatNewsDate(item);
            const body = item.content || item.rawBody || "";

            return (
              <button
                key={id}
                type="button"
                onClick={() => selectById(id)}
                className="text-left rounded-xl border overflow-hidden transition-all flex flex-col"
                style={{
                  background: isSelected
                    ? "color-mix(in srgb, var(--aac-burgundy) 14%, var(--aac-surface))"
                    : "var(--aac-surface)",
                  borderColor: isSelected
                    ? NEWS_THEME.burgundy
                    : "var(--aac-border)",
                }}
              >
                {img ? (
                  <div
                    className="h-40 w-full overflow-hidden border-b"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                    }}
                  >
                    <img
                      src={img}
                      alt={item.mainImageAltText || item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono font-bold uppercase tracking-wider mb-2">
                    <span
                      className="px-2.5 py-0.5 rounded-full"
                      style={{ background: "var(--aac-burgundy)", color: "#FFFFFF" }}
                    >
                      {cat}
                    </span>
                    <span
                      className="px-2 py-0.5 rounded border"
                      style={{
                        background: "color-mix(in srgb, var(--aac-burgundy) 20%, var(--aac-surface))",
                        borderColor: "var(--aac-burgundy)",
                        color: NEWS_THEME.textPrimary,
                      }}
                    >
                      {dateLabel}
                    </span>
                  </div>
                  <h3
                    className="text-lg font-extrabold leading-snug mb-2"
                    style={{ color: NEWS_THEME.textPrimary }}
                  >
                    {item.title}
                  </h3>
                  <p
                    className="text-sm font-medium line-clamp-3 leading-relaxed"
                    style={{ color: NEWS_THEME.textSecondary }}
                  >
                    {body}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // Slide-In Right Editorial Dossier
  const selectedLinks = selectedItem ? extractLinksList(selectedItem.links) : [];
  const selectedImages = selectedItem
    ? [
        selectedItem.mainImageUrl || selectedItem.image,
        ...(Array.isArray(selectedItem.images) ? selectedItem.images : []),
      ].filter(Boolean)
    : [];

  const dossierContent = selectedItem ? (
    <AnimatePresence mode="wait">
      <motion.aside
        key={selectedId}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 28 }}
        transition={{ duration: 0.26, ease: "easeOut" }}
        aria-label="Article Dossier"
        className="w-full lg:w-[440px] xl:w-[480px] h-full max-h-full flex flex-col rounded-xl border shadow-2xl overflow-hidden pointer-events-auto backdrop-blur-xl"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-burgundy)",
          color: "var(--aac-text-primary)",
        }}
      >
        {/* Dossier Top Toolbar */}
        <div
          className="px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0"
          style={{
            background: "var(--aac-bg-elevated)",
            borderColor: "var(--aac-border)",
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <IconNewspaper
              className="w-4 h-4 shrink-0"
              style={{ color: NEWS_THEME.burgundyLight }}
            />
            <span
              className="text-xs font-mono font-bold uppercase tracking-wider truncate"
              style={{ color: NEWS_THEME.textSecondary }}
            >
              Editorial Dispatch
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Close article dossier"
              className="p-1.5 rounded border transition-colors hover:opacity-80 cursor-pointer"
              style={{
                background: "var(--aac-surface)",
                borderColor: "var(--aac-border)",
                color: NEWS_THEME.textPrimary,
              }}
            >
              <IconX className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Folio Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Category & Date Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="px-3 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
              style={{
                background: "var(--aac-burgundy)",
                color: "#FFFFFF",
              }}
            >
              {extractNewsCategory(selectedItem)}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
              style={{
                background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                borderColor: "var(--aac-burgundy)",
                color: NEWS_THEME.textPrimary,
              }}
            >
              <IconCalendar className="w-3.5 h-3.5" />
              {formatNewsDate(selectedItem)}
            </span>
          </div>

          {/* Headline */}
          <h2
            className="text-xl sm:text-2xl font-extrabold leading-tight font-serif"
            style={{ color: NEWS_THEME.textPrimary }}
          >
            {selectedItem.title}
          </h2>

          {/* Main + Additional Images */}
          {selectedImages.length > 0 ? (
            <div className="space-y-2.5">
              {selectedImages.map((src, i) => (
                <div
                  key={`${src}-${i}`}
                  className="relative group rounded-xl overflow-hidden border"
                  style={{ background: "var(--aac-bg-elevated)", borderColor: "var(--aac-border)" }}
                >
                  <img
                    src={src}
                    alt={
                      i === 0
                        ? selectedItem.mainImageAltText || selectedItem.title
                        : `${selectedItem.title} image ${i + 1}`
                    }
                    className="w-full max-h-60 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src,
                        alt: selectedItem.mainImageAltText || selectedItem.title,
                      })
                    }
                    className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-bold border cursor-pointer"
                    style={{
                      background: "var(--aac-primary)",
                      borderColor: "var(--aac-primary)",
                      color: "var(--aac-primary-contrast)",
                    }}
                  >
                    <IconMaximize2 className="w-3 h-3" />
                    Enlarge
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          {/* Warm Paper Reading Block for High Editorial Legibility */}
          <article
            className="rounded-xl p-4 sm:p-5 border space-y-3"
            style={{
              background: NEWS_THEME.paper,
              borderColor: NEWS_THEME.paperBorder,
              color: NEWS_THEME.paperText,
            }}
          >
            {String(selectedItem.content || selectedItem.rawBody || "Full dispatch text is not yet archived.")
              .split(/\n{2,}/)
              .map((para, i) => (
                <p
                  key={i}
                  className="text-sm font-medium leading-relaxed font-sans"
                  style={{ color: NEWS_THEME.paperText }}
                >
                  {para}
                </p>
              ))}
          </article>

          {/* Verified Links (if present on record) */}
          {selectedLinks.length > 0 ? (
            <div className="space-y-1.5 pt-1">
              <div
                className="text-xs font-mono font-bold uppercase tracking-wider"
                style={{ color: NEWS_THEME.textSecondary }}
              >
                Associated Links
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedLinks.map((lnk, idx) => (
                  <a
                    key={idx}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors hover:opacity-90"
                    style={{
                      background: "color-mix(in srgb, var(--aac-teal) 20%, var(--aac-surface))",
                      borderColor: "var(--aac-teal)",
                      color: NEWS_THEME.textPrimary,
                    }}
                  >
                    {lnk.label}
                    <IconExternalLink className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Dossier Bottom Actions */}
        <div
          className="px-4 py-3 border-t flex flex-wrap items-center justify-between gap-2 shrink-0"
          style={{
            background: "var(--aac-bg-elevated)",
            borderColor: "var(--aac-border)",
          }}
        >
          <button
            type="button"
            onClick={() => {
              clearSelection();
              setMobileDrawerOpen(true);
            }}
            className="text-xs font-mono font-bold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer"
            style={{
              background: "color-mix(in srgb, var(--aac-teal) 20%, var(--aac-surface))",
              borderColor: "var(--aac-teal)",
              color: NEWS_THEME.textPrimary,
            }}
          >
            Back to Directory
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={activeFilteredIdx <= 0}
              onClick={selectPrev}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border disabled:opacity-40 cursor-pointer"
              style={{
                background: "var(--aac-surface)",
                borderColor: "var(--aac-border)",
                color: NEWS_THEME.textPrimary,
              }}
            >
              <IconArrowLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={
                activeFilteredIdx < 0 ||
                activeFilteredIdx >= filteredItems.length - 1
              }
              onClick={selectNext}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border disabled:opacity-40 cursor-pointer"
              style={{
                background: "var(--aac-primary)",
                borderColor: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              Next
              <IconArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  ) : null;

  return (
    <>
      {/* Full-Viewport 2.5D News Press Wall */}
      <ArchiveShell
        directoryTitle="News Directory"
        directoryContent={directoryContent}
        directoryOpen={directoryOpen}
        onSetDirectoryOpen={setDirectoryOpen}
        mobileDrawerOpen={mobileDrawerOpen}
        onSetMobileDrawerOpen={setMobileDrawerOpen}
        recordCount={filteredItems.length}
        accentColor={NEWS_THEME.burgundyLight}
        stageTint="color-mix(in srgb, var(--aac-burgundy) 12%, transparent)"
        mainContent={
          viewMode === "25d" ? (
            <NewsStage25D
              items={filteredItems}
              allItems={items}
              selectedId={selectedId}
              onSelectArticle={selectById}
            />
          ) : (
            fallback2D
          )
        }
        dossierContent={dossierContent}
      />

      {/* Image Enlargement Modal */}
      {lightboxImage ? (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: "var(--aac-overlay)" }}
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl overflow-hidden border"
            style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full border cursor-pointer"
              style={{
                background: "var(--aac-bg-elevated)",
                color: "var(--aac-text-primary)",
                borderColor: "var(--aac-border)",
              }}
              aria-label="Close enlarged photo"
            >
              <IconX className="w-4 h-4" />
            </button>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              className="w-full max-h-[82vh] object-contain"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
