import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExternalLinkAlt,
  FaFilePdf,
  FaFlask,
  FaLink,
  FaTimes,
  FaUserFriends,
} from "react-icons/fa";
import ArchiveDirectory from "@/components/archive/ArchiveDirectory";
import ArchiveShell from "@/components/archive/ArchiveShell";
import { useArchiveSelection } from "@/components/archive/useArchiveSelection";
import { useRegisterRoomControls } from "@/components/archive/RoomNavbarContext";
import ResearchStage25D from "@/components/garcy/ResearchStage25D";
import {
  buildVerifiedResearchConnections,
  extractResearchDomain,
  extractResearchYear,
} from "@/components/archive/researchMetadata";

const JADE = "var(--aac-teal)";
const JADE_LIGHT = "var(--aac-teal)";
const JADE_BG = "color-mix(in srgb, var(--aac-teal) 18%, var(--aac-surface))";

function extractYearNum(item) {
  const m = String(item?.date || item?.year || item?.publishedAt || "").match(
    /\b(20\d\d|19\d\d)\b/
  );
  return m ? parseInt(m[1], 10) : 0;
}

function formatAuthors(item) {
  if (Array.isArray(item?.authors)) return item.authors.join(", ");
  return item?.authors || item?.participants || "";
}

function resolveDocumentUrls(item) {
  const rawPdf = item?.pdfUrl || item?.downloadUrl || "";
  const rawPaperLink = item?.paperLink || "";
  const isRawPdfLink =
    Boolean(rawPdf) ||
    /\.pdf($|\?)/i.test(rawPaperLink) ||
    rawPaperLink.includes("arxiv.org/pdf");

  const pdfEmbedUrl = rawPdf || (isRawPdfLink ? rawPaperLink : "");
  const externalDocUrl =
    rawPaperLink || rawPdf || item?.link || "";

  return { pdfEmbedUrl, externalDocUrl };
}

/**
 * GarcyResearchObservatory
 * Interactive Research Environment combining:
 * - Two-level Persistent Directory (Domain Index + full clickable Paper Index)
 * - 3D Knowledge Observatory (Scientific Jade + Muted Bronze + Verified Connections)
 * - Accessible 2D Archive Fallback
 * - Two-Mode Research Dossier (Overview + Embedded PDF Reader)
 */
export default function GarcyResearchObservatory({ items = [] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("25d");
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [dossierTab, setDossierTab] = useState("overview"); // "overview" | "read"
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Extract taxonomy & real supported filter sets directly from actual items
  const domainOptions = useMemo(() => {
    const counts = new Map();
    items.forEach((item) => {
      const dom = extractResearchDomain(item);
      counts.set(dom, (counts.get(dom) || 0) + 1);
    });
    return [
      { id: "all", label: "All Research", count: items.length },
      ...Array.from(counts.entries()).map(([dom, count]) => ({
        id: dom,
        label: dom,
        count,
      })),
    ];
  }, [items]);

  const yearOptions = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      const y = extractYearNum(item);
      if (y) set.add(String(y));
    });
    return ["all", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [items]);

  const statusOptions = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      if (item?.status && String(item.status).trim()) {
        set.add(String(item.status).trim());
      }
    });
    return set.size > 0 ? ["all", ...Array.from(set)] : [];
  }, [items]);

  const typeOptions = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      if (item?.type && String(item.type).trim()) {
        set.add(String(item.type).trim());
      }
    });
    return set.size > 0 ? ["all", ...Array.from(set)] : [];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = items.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const abstract = (item.abstract || item.description || "").toLowerCase();
      const authors = formatAuthors(item).toLowerCase();
      const domain = extractResearchDomain(item).toLowerCase();
      const venue = (item.venue || item.publication || "").toLowerCase();
      const keywords = Array.isArray(item.keywords)
        ? item.keywords.join(" ").toLowerCase()
        : String(item.keywords || "").toLowerCase();
      const yrStr = String(extractYearNum(item) || "");
      const status = String(item.status || "").toLowerCase();

      const matchesSearch =
        !q ||
        title.includes(q) ||
        abstract.includes(q) ||
        authors.includes(q) ||
        domain.includes(q) ||
        venue.includes(q) ||
        keywords.includes(q) ||
        yrStr.includes(q) ||
        status.includes(q);

      const matchesDomain =
        selectedDomain === "all" || extractResearchDomain(item) === selectedDomain;
      const matchesYear =
        selectedYear === "all" || yrStr === selectedYear;
      const matchesStatus =
        selectedStatus === "all" || String(item.status || "").trim() === selectedStatus;
      const matchesType =
        selectedType === "all" || String(item.type || "").trim() === selectedType;

      return (
        matchesSearch &&
        matchesDomain &&
        matchesYear &&
        matchesStatus &&
        matchesType
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") return extractYearNum(a) - extractYearNum(b);
      if (sortBy === "alphabetical") {
        return (a.title || "").localeCompare(b.title || "");
      }
      if (sortBy === "recent") {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : extractYearNum(a);
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : extractYearNum(b);
        return bt - at;
      }
      return extractYearNum(b) - extractYearNum(a);
    });
  }, [
    items,
    searchTerm,
    selectedDomain,
    selectedYear,
    selectedStatus,
    selectedType,
    sortBy,
  ]);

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
    idPrefix: "research",
    onSelectHook: () => {
      setDossierTab("overview");
      setMobileDrawerOpen(false);
    },
  });

  const roomNavbarConfig = useMemo(
    () => ({
      accentColor: JADE_LIGHT,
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
      primaryFilters: domainOptions.map((dom) => ({
        id: dom.id,
        label: dom.id === "all" ? "All Domains" : dom.label,
        active: selectedDomain === dom.id,
      })),
      selectFilters: [
        ...(yearOptions.length > 2
          ? [
              {
                id: "year",
                label: "Publication Year",
                value: selectedYear,
                options: yearOptions.map((y) => ({
                  id: y,
                  label: y === "all" ? "All Years" : y,
                })),
              },
            ]
          : []),
        ...(statusOptions.length > 1
          ? [
              {
                id: "status",
                label: "Status",
                value: selectedStatus,
                options: statusOptions.map((s) => ({
                  id: s,
                  label: s === "all" ? "All Statuses" : s,
                })),
              },
            ]
          : []),
        ...(typeOptions.length > 1
          ? [
              {
                id: "type",
                label: "Type",
                value: selectedType,
                options: typeOptions.map((t) => ({
                  id: t,
                  label: t === "all" ? "All Types" : t,
                })),
              },
            ]
          : []),
      ],
    }),
    [
      directoryOpen,
      filteredItems.length,
      viewMode,
      selectedDomain,
      activeFilteredIdx,
      domainOptions,
      yearOptions,
      selectedYear,
      statusOptions,
      selectedStatus,
      typeOptions,
      selectedType,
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
    onSelectPrimaryFilter: (domId) => {
      setSelectedDomain(domId);
      clearSelection();
    },
    onSelectSubFilter: (groupId, val) => {
      if (groupId === "year") setSelectedYear(val);
      else if (groupId === "status") setSelectedStatus(val);
      else if (groupId === "type") setSelectedType(val);
    },
    onPrev: selectPrev,
    onNext: selectNext,
    onSelectViewMode: setViewMode,
  });

  // Compute verified related papers for the active selection using real metadata connections
  const verifiedRelatedRecords = useMemo(() => {
    if (!selectedId) return [];
    const connections = buildVerifiedResearchConnections(items);
    const related = [];
    connections.forEach((conn) => {
      const targetId =
        conn.fromId === selectedId
          ? conn.toId
          : conn.toId === selectedId
          ? conn.fromId
          : null;
      if (targetId) {
        const matchItem = items.find((it, i) => getId(it, i) === targetId);
        if (matchItem) {
          related.push({
            id: targetId,
            item: matchItem,
            reason: conn.reason,
          });
        }
      }
    });
    return related;
  }, [selectedId, items, getId]);

  const filterGroups = useMemo(() => {
    const groups = [];
    if (yearOptions.length > 2) {
      groups.push({
        id: "year",
        label: "Publication Year",
        value: selectedYear,
        onChange: setSelectedYear,
        options: yearOptions,
      });
    }
    if (statusOptions.length > 1) {
      groups.push({
        id: "status",
        label: "Status",
        value: selectedStatus,
        onChange: setSelectedStatus,
        options: statusOptions,
      });
    }
    if (typeOptions.length > 1) {
      groups.push({
        id: "type",
        label: "Research Type",
        value: selectedType,
        onChange: setSelectedType,
        options: typeOptions,
      });
    }
    return groups;
  }, [yearOptions, selectedYear, statusOptions, selectedStatus, typeOptions, selectedType]);

  const directoryNode = (
    <ArchiveDirectory
      searchTerm={searchTerm}
      onSearchChange={setSearchTerm}
      searchPlaceholder="Search papers, authors, keywords..."
      taxonomyLabel="01 // Domain Index"
      taxonomyOptions={domainOptions}
      activeTaxonomy={selectedDomain}
      onSelectTaxonomy={(dom) => {
        setSelectedDomain(dom);
        setMobileDrawerOpen(false);
      }}
      filterGroups={filterGroups}
      sortOptions={[
        { id: "newest", label: "Newest first" },
        { id: "oldest", label: "Oldest first" },
        { id: "alphabetical", label: "Alphabetical (A–Z)" },
        { id: "recent", label: "Recently added" },
      ]}
      sortBy={sortBy}
      onSortChange={setSortBy}
      recordListLabel="02 // Paper Index"
      records={filteredItems}
      getRecordId={(item, idx) => getId(item, items.indexOf(item) >= 0 ? items.indexOf(item) : idx)}
      selectedId={selectedId}
      onSelectRecord={selectById}
      renderRecordMeta={(item) => {
        const authors = formatAuthors(item);
        const yr = extractResearchYear(item);
        return [extractResearchDomain(item), yr, authors ? authors.split(",")[0] : ""]
          .filter(Boolean)
          .join(" • ");
      }}
      accentColor={JADE_LIGHT}
      accentSoftBg={JADE_BG}
      emptyMessage="No research papers match these filters."
    />
  );

  const render2DGrid = () =>
    filteredItems.length === 0 ? (
      <div
        className="p-10 text-center rounded-[16px] border font-mono text-xs"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-border)",
          color: "var(--aac-text-secondary)",
        }}
      >
        No matching research records found.
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 px-4 sm:px-8 py-6 max-w-[1380px] mx-auto">
        {filteredItems.map((item) => {
          const masterIdx = items.indexOf(item);
          const id = getId(item, masterIdx);
          const active = selectedId === id;
          const authors = formatAuthors(item);
          return (
            <button
              key={id}
              type="button"
              onClick={() => selectById(id)}
              className="text-left p-5 rounded-[14px] border transition-all cursor-pointer flex flex-col justify-between gap-3 hover:-translate-y-0.5"
              style={{
                background: "var(--aac-surface)",
                borderColor: active ? JADE_LIGHT : "var(--aac-border)",
                boxShadow: active
                  ? "0 14px 32px color-mix(in srgb, var(--aac-teal) 24%, transparent)"
                  : "0 8px 22px var(--aac-shadow-card)",
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2 text-xs font-mono font-bold">
                  <span
                    className="px-2.5 py-0.5 rounded-full"
                    style={{ background: "var(--aac-teal)", color: "#FFFFFF" }}
                  >
                    {extractResearchDomain(item)}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded border"
                    style={{
                      background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                      borderColor: "var(--aac-burgundy)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    {extractResearchYear(item)}
                  </span>
                </div>
                <h3
                  className="font-sans font-extrabold text-lg leading-snug mb-1.5"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  {item.title}
                </h3>
                {authors && (
                  <p
                    className="text-xs font-mono font-semibold truncate mb-2"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {authors}
                  </p>
                )}
                <p
                  className="text-sm font-medium font-sans line-clamp-2 leading-relaxed"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {item.abstract || item.description}
                </p>
              </div>
              <div
                className="pt-2.5 border-t flex items-center justify-between text-xs font-mono font-bold"
                style={{ borderColor: "var(--aac-border)", color: JADE_LIGHT }}
              >
                <span>Open Research Dossier</span>
                <span>&rarr;</span>
              </div>
            </button>
          );
        })}
      </div>
    );

  const renderResearchDossier = () => {
    if (!selectedItem) return null;
    const { pdfEmbedUrl, externalDocUrl } = resolveDocumentUrls(selectedItem);
    const authors = formatAuthors(selectedItem);
    const venue = selectedItem.venue || selectedItem.publication || "";
    const abstractText =
      selectedItem.abstract ||
      selectedItem.description ||
      "Detailed summary available in the AAC research archive.";

    return (
      <article
        className="w-full lg:w-[540px] xl:w-[600px] h-full max-h-full flex flex-col rounded-xl border backdrop-blur-xl shadow-2xl overflow-hidden pointer-events-auto"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-teal)",
          color: "var(--aac-text-primary)",
        }}
        aria-label="Selected Research Dossier"
      >
        <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
        {/* Top Metadata & Navigation Bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b"
          style={{ borderColor: "var(--aac-border)" }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-3 py-1 rounded-full text-xs font-mono font-bold"
              style={{
                background: "var(--aac-teal)",
                color: "#FFFFFF",
              }}
            >
              {extractResearchDomain(selectedItem)}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
              style={{
                background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                borderColor: "var(--aac-burgundy)",
                color: "var(--aac-text-primary)",
              }}
            >
              <FaCalendarAlt className="text-xs" />
              <span>{extractResearchYear(selectedItem)}</span>
            </span>
            {selectedItem.status && (
              <span
                className="px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase border"
                style={{
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-secondary)",
                }}
              >
                {selectedItem.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectPrev}
              disabled={filteredItems.length <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer disabled:opacity-40"
              style={{
                background: "var(--aac-bg-elevated)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-primary)",
              }}
            >
              <FaChevronLeft className="text-xs" />
              <span>Prev</span>
            </button>
            <span className="text-xs font-mono font-bold" style={{ color: "var(--aac-text-secondary)" }}>
              {activeFilteredIdx >= 0 ? activeFilteredIdx + 1 : 1}/{filteredItems.length || 1}
            </span>
            <button
              type="button"
              onClick={selectNext}
              disabled={filteredItems.length <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer disabled:opacity-40"
              style={{
                background: "var(--aac-bg-elevated)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-primary)",
              }}
            >
              <span>Next</span>
              <FaChevronRight className="text-xs" />
            </button>
            <button
              type="button"
              onClick={clearSelection}
              aria-label="Close dossier and return to overview"
              className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{
                background: "var(--aac-bg-elevated)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-secondary)",
              }}
            >
              <FaTimes className="text-xs" />
            </button>
          </div>
        </div>

        {/* Title, Authors & Venue */}
        <div>
          <h2
            className="font-sans font-extrabold text-2xl sm:text-3xl leading-tight mb-2"
            style={{ color: "var(--aac-text-primary)" }}
          >
            {selectedItem.title}
          </h2>
          <div
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-medium font-sans"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            {authors && (
              <span className="inline-flex items-center gap-1.5">
                <FaUserFriends style={{ color: JADE_LIGHT }} />
                <span>{authors}</span>
              </span>
            )}
            {venue && (
              <span className="inline-flex items-center gap-1.5">
                <FaFlask style={{ color: "var(--aac-primary)" }} />
                <span>{venue}</span>
              </span>
            )}
          </div>
        </div>

        {/* Two-Mode Switcher: Overview vs Read Paper */}
        <div
          className="inline-flex items-center p-1 rounded-xl border"
          style={{
            background: "var(--aac-bg-elevated)",
            borderColor: "var(--aac-border)",
          }}
          role="tablist"
          aria-label="Research reading mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={dossierTab === "overview"}
            onClick={() => setDossierTab("overview")}
            className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors"
            style={
              dossierTab === "overview"
                ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }
                : { color: "var(--aac-text-secondary)" }
            }
          >
            Overview &amp; Abstract
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={dossierTab === "read"}
            onClick={() => setDossierTab("read")}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold cursor-pointer transition-colors"
            style={
              dossierTab === "read"
                ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }
                : { color: "var(--aac-text-secondary)" }
            }
          >
            <FaFilePdf className="text-xs" />
            <span>Read Paper</span>
          </button>
        </div>

        {dossierTab === "overview" ? (
          <div className="space-y-5">
            <div>
              <h3
                className="text-xs font-mono uppercase tracking-wider font-bold mb-1.5"
                style={{ color: JADE_LIGHT }}
              >
                Abstract
              </h3>
              <p
                className="text-sm sm:text-base font-medium leading-relaxed font-sans"
                style={{ color: "var(--aac-text-primary)" }}
              >
                {abstractText}
              </p>
            </div>

            {(selectedItem.methodology || selectedItem.findings || selectedItem.outcomes) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedItem.methodology && (
                  <div
                    className="p-4 rounded-xl border"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                    }}
                  >
                    <h4
                      className="text-xs font-mono uppercase tracking-wider font-bold mb-1"
                      style={{ color: JADE_LIGHT }}
                    >
                      Methodology
                    </h4>
                    <p
                      className="text-sm font-medium font-sans leading-relaxed"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {selectedItem.methodology}
                    </p>
                  </div>
                )}
                {(selectedItem.findings || selectedItem.outcomes) && (
                  <div
                    className="p-4 rounded-xl border"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                    }}
                  >
                    <h4
                      className="text-xs font-mono uppercase tracking-wider font-bold mb-1"
                      style={{ color: "var(--aac-primary)" }}
                    >
                      Findings &amp; Outcomes
                    </h4>
                    <p
                      className="text-sm font-medium font-sans leading-relaxed"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {selectedItem.findings || selectedItem.outcomes}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Verified Metadata Related Research */}
            {verifiedRelatedRecords.length > 0 && (
              <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
                <div
                  className="text-xs font-mono uppercase tracking-wider font-bold mb-2 flex items-center gap-1.5"
                  style={{ color: JADE_LIGHT }}
                >
                  <FaLink className="text-xs" />
                  <span>Verified Related Research</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {verifiedRelatedRecords.slice(0, 6).map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => selectById(rel.id)}
                      className="text-left px-3 py-1.5 rounded-lg border text-xs font-sans transition-colors cursor-pointer hover:brightness-110"
                      style={{
                        background: "var(--aac-bg-elevated)",
                        borderColor: "var(--aac-border)",
                        color: "var(--aac-text-primary)",
                      }}
                    >
                      <span className="font-bold block line-clamp-1">{rel.item.title}</span>
                      <span
                        className="text-xs font-mono font-semibold block"
                        style={{ color: JADE_LIGHT }}
                      >
                        {rel.reason}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* READ PAPER TAB: Embedded PDF viewer where URL exists, graceful fallback otherwise */
          <div className="space-y-4">
            {pdfEmbedUrl ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    Embedded Document Preview
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={pdfEmbedUrl}
                      download
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold"
                      style={{ background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }}
                    >
                      <FaDownload className="text-xs" />
                      <span>Download PDF</span>
                    </a>
                    <a
                      href={pdfEmbedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border"
                      style={{
                        background: "color-mix(in srgb, var(--aac-teal) 20%, var(--aac-surface))",
                        borderColor: "var(--aac-teal)",
                        color: "var(--aac-text-primary)",
                      }}
                    >
                      <span>Open External</span>
                      <FaExternalLinkAlt className="text-xs" />
                    </a>
                  </div>
                </div>
                <div
                  className="w-full h-[520px] rounded-xl overflow-hidden border"
                  style={{
                    background: "var(--aac-bg-elevated)",
                    borderColor: "var(--aac-border)",
                  }}
                >
                  <iframe
                    src={pdfEmbedUrl}
                    title={`Document viewer: ${selectedItem.title}`}
                    className="w-full h-full border-0"
                  />
                </div>
              </>
            ) : (
              <div
                className="p-6 rounded-xl border text-center space-y-3"
                style={{
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
                }}
              >
                <p
                  className="text-sm font-sans"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  No standalone PDF file is attached directly to this record.
                  {externalDocUrl ? " You can access its linked publication portal below." : ""}
                </p>
                {externalDocUrl && (
                  <a
                    href={externalDocUrl}
                    target={externalDocUrl.startsWith("http") ? "_blank" : "_self"}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-bold"
                    style={{ background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }}
                  >
                    <FaExternalLinkAlt className="text-xs" />
                    <span>{selectedItem.ctaText || "Open Linked Publication"}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div
          className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: "var(--aac-border)" }}
        >
          <button
            type="button"
            onClick={clearSelection}
            className="px-4 py-2 rounded-lg text-xs font-mono font-bold border cursor-pointer"
            style={{
              background: "var(--aac-bg-elevated)",
              borderColor: "var(--aac-border)",
              color: "var(--aac-text-primary)",
            }}
          >
            Close Dossier
          </button>

          {selectedItem.path && (
            <Link
              href={selectedItem.path}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-bold"
              style={{ background: "var(--aac-teal)", color: "#FFFFFF" }}
            >
              <FaBookOpen className="text-xs" />
              <span>{selectedItem.ctaText || "Explore Related Portal"}</span>
            </Link>
          )}
        </div>
        </div>
      </article>
    );
  };

  return (
    <ArchiveShell
      directoryTitle="Research Directory"
      directoryContent={directoryNode}
      directoryOpen={directoryOpen}
      onSetDirectoryOpen={setDirectoryOpen}
      mobileDrawerOpen={mobileDrawerOpen}
      onSetMobileDrawerOpen={setMobileDrawerOpen}
      recordCount={filteredItems.length}
      accentColor={JADE_LIGHT}
      stageTint="color-mix(in srgb, var(--aac-teal) 12%, transparent)"
      mainContent={
        viewMode === "25d" ? (
          <ResearchStage25D
            items={filteredItems}
            allItems={items}
            selectedId={selectedId}
            onSelectPaper={selectById}
          />
        ) : (
          render2DGrid()
        )
      }
      dossierContent={renderResearchDossier()}
    />
  );
}
