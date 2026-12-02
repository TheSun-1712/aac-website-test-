import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import {
  FaSearch,
  FaTimes,
  FaExternalLinkAlt,
  FaFilePdf,
  FaBookOpen,
  FaBars,
  FaUserFriends,
  FaCalendarAlt,
  FaFlask,
} from "react-icons/fa";

/**
 * GarcyResearchAtlas
 * Three-part Research Atlas:
 * 1. Persistent left Research Index (Search, Domains, Years, clickable papers)
 * 2. Wider main Research Detail panel (Title, Authors, Year, Domain, Abstract, Methodology, Findings, Links)
 * 3. Mobile searchable drawer + URL ?id=<entry> deep-linking & browser back/forward support
 */
export default function GarcyResearchAtlas({ items = [] }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const getEntryId = (item, idx) =>
    String(item?.id || item?._id || item?.slug || `research-${idx}`);

  // Extract unique domains & years dynamically
  const domains = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      const d = item.category || item.domain;
      if (d) set.add(d);
    });
    return ["all", ...Array.from(set)];
  }, [items]);

  const years = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      const m = String(item.date || item.year || "").match(/\b(20\d\d)\b/);
      if (m) set.add(m[1]);
    });
    return ["all", ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const desc = (item.description || item.abstract || "").toLowerCase();
      const authors = (item.participants || item.authors || "").toLowerCase();
      const domain = (item.category || item.domain || "").toLowerCase();
      const venue = (item.venue || "").toLowerCase();

      const matchesSearch =
        !q ||
        title.includes(q) ||
        desc.includes(q) ||
        authors.includes(q) ||
        domain.includes(q) ||
        venue.includes(q);

      const matchesDomain =
        selectedDomain === "all" ||
        (item.category || item.domain || "").toLowerCase() ===
          selectedDomain.toLowerCase();

      const yrMatch = String(item.date || item.year || "").match(/\b(20\d\d)\b/);
      const itemYear = yrMatch ? yrMatch[1] : "";
      const matchesYear = selectedYear === "all" || itemYear === selectedYear;

      return matchesSearch && matchesDomain && matchesYear;
    });
  }, [items, searchTerm, selectedDomain, selectedYear]);

  // Sync selected entry with URL ?id=<entry-id> for deep-linking & browser back/forward
  useEffect(() => {
    if (!router.isReady || items.length === 0) return;
    const queryId = router.query?.id ? String(router.query.id) : null;
    if (queryId) {
      const found = items.find((it, idx) => getEntryId(it, idx) === queryId);
      if (found) {
        setSelectedId(queryId);
        return;
      }
    }
    if (!selectedId && filteredItems.length > 0) {
      setSelectedId(getEntryId(filteredItems[0], 0));
    }
  }, [router.isReady, router.query?.id, items]);

  const handleSelectEntry = (entryId) => {
    setSelectedId(entryId);
    setMobileDrawerOpen(false);
    if (router.isReady) {
      router.push(
        { pathname: router.pathname, query: { ...router.query, id: entryId } },
        undefined,
        { shallow: true }
      );
    }
  };

  const activeEntry = useMemo(() => {
    if (filteredItems.length === 0) return null;
    const matched = filteredItems.find(
      (it, idx) => getEntryId(it, idx) === selectedId
    );
    return matched || filteredItems[0];
  }, [filteredItems, selectedId]);

  const renderIndexContent = () => (
    <div className="flex flex-col h-full">
      {/* Search Field */}
      <div className="relative mb-4">
        <FaSearch
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
          style={{ color: "var(--aac-text-secondary)" }}
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search research, authors, domains..."
          aria-label="Search research index"
          className="w-full pl-9 pr-8 py-2.5 rounded-lg text-sm font-sans focus:outline-none transition-colors"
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

      {/* Domain Filters */}
      <div className="mb-3">
        <div
          className="text-xs font-mono uppercase tracking-wider mb-2 font-semibold"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          Domains
        </div>
        <div className="flex flex-wrap gap-1.5">
          {domains.map((dom) => {
            const active = selectedDomain === dom;
            return (
              <button
                key={dom}
                type="button"
                onClick={() => setSelectedDomain(dom)}
                aria-pressed={active}
                className="px-2.5 py-1 rounded-md text-xs font-sans font-medium transition-colors cursor-pointer"
                style={
                  active
                    ? {
                        background: "var(--aac-teal)",
                        color: "#FAF7F1",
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
                {dom === "all" ? "All papers" : dom}
              </button>
            );
          })}
        </div>
      </div>

      {/* Year Filters */}
      {years.length > 2 && (
        <div className="mb-4 pb-3 border-b" style={{ borderColor: "var(--aac-border)" }}>
          <div
            className="text-xs font-mono uppercase tracking-wider mb-2 font-semibold"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            Year
          </div>
          <div className="flex flex-wrap gap-1.5">
            {years.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setSelectedYear(yr)}
                  aria-pressed={active}
                  className="px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          background: "rgba(49, 95, 155, 0.14)",
                          color: "var(--aac-cobalt)",
                          border: "1px solid var(--aac-cobalt)",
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

      {/* Clickable Research Index List */}
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-xs font-mono uppercase tracking-wider font-semibold"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          Research Index ({filteredItems.length})
        </span>
        {(searchTerm || selectedDomain !== "all" || selectedYear !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setSelectedDomain("all");
              setSelectedYear("all");
            }}
            className="text-xs font-mono hover:underline cursor-pointer"
            style={{ color: "var(--aac-cobalt)" }}
          >
            Reset
          </button>
        )}
      </div>

      <div className="space-y-1.5 overflow-y-auto max-h-[520px] pr-1">
        {filteredItems.length === 0 ? (
          <div
            className="p-6 text-center rounded-lg text-sm font-sans"
            style={{
              background: "var(--aac-bg-elevated)",
              color: "var(--aac-text-secondary)",
              border: "1px solid var(--aac-border)",
            }}
          >
            No matching research entries found.
          </div>
        ) : (
          filteredItems.map((item, idx) => {
            const entryId = getEntryId(item, idx);
            const isSelected = activeEntry && getEntryId(activeEntry, idx) === entryId;
            return (
              <button
                key={entryId}
                type="button"
                onClick={() => handleSelectEntry(entryId)}
                aria-current={isSelected ? "true" : undefined}
                className="w-full text-left p-3.5 rounded-xl transition-all cursor-pointer block"
                style={
                  isSelected
                    ? {
                        background: "var(--aac-surface-raised)",
                        border: "1px solid var(--aac-teal)",
                        boxShadow: "inset 3px 0 0 var(--aac-teal)",
                      }
                    : {
                        background: "var(--aac-bg-elevated)",
                        border: "1px solid var(--aac-border)",
                      }
                }
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className="text-xs font-mono font-semibold truncate"
                    style={{
                      color: isSelected ? "var(--aac-cobalt)" : "var(--aac-teal)",
                    }}
                  >
                    {item.category || item.domain || "Research"}
                  </span>
                  {item.date && (
                    <span
                      className="text-xs font-mono flex-shrink-0"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {item.date}
                    </span>
                  )}
                </div>

                <div
                  className="font-sans font-semibold text-sm leading-snug line-clamp-2"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  {item.title}
                </div>

                {(item.participants || item.venue) && (
                  <div
                    className="text-xs font-sans mt-1 truncate"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {item.participants || item.venue}
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* Mobile Index Trigger */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-sans font-semibold cursor-pointer"
          style={{
            background: "var(--aac-surface)",
            border: "1px solid var(--aac-border)",
            color: "var(--aac-text-primary)",
          }}
        >
          <FaBars style={{ color: "var(--aac-teal)" }} />
          <span>Research Index ({filteredItems.length})</span>
        </button>
      </div>

      {/* Desktop Split Workspace: Left Persistent Index (4 cols) + Wider Detail Area (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside
          className="hidden lg:block lg:col-span-4 p-5 rounded-[14px]"
          style={{
            background: "var(--aac-surface)",
            border: "1px solid var(--aac-border)",
          }}
          aria-label="Research Index"
        >
          {renderIndexContent()}
        </aside>

        {/* Main Research Detail Panel */}
        <section
          className="lg:col-span-8 p-6 sm:p-8 rounded-[14px] min-h-[540px] flex flex-col justify-between"
          style={{
            background: "var(--aac-surface)",
            border: "1px solid var(--aac-border)",
          }}
          aria-live="polite"
        >
          {!activeEntry ? (
            <div
              className="my-auto text-center py-16 font-sans text-base"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Select a paper from the Research Index to inspect its abstract, methodology, and findings.
            </div>
          ) : (
            <>
              <div>
                {/* Domain, Venue & Year Metadata */}
                <div
                  className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b"
                  style={{ borderColor: "var(--aac-border)" }}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-mono font-semibold"
                      style={{
                        background: "rgba(71, 125, 118, 0.16)",
                        color: "var(--aac-teal)",
                        border: "1px solid rgba(71, 125, 118, 0.4)",
                      }}
                    >
                      {activeEntry.category || activeEntry.domain || "Research"}
                    </span>
                    {activeEntry.venue && (
                      <span
                        className="text-xs font-mono flex items-center gap-1.5"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        <FaFlask className="text-xs" style={{ color: "var(--aac-teal)" }} />
                        {activeEntry.venue}
                      </span>
                    )}
                  </div>

                  {activeEntry.date && (
                    <span
                      className="text-xs font-mono flex items-center gap-1.5 font-semibold"
                      style={{ color: "var(--aac-cobalt)" }}
                    >
                      <FaCalendarAlt className="text-xs" />
                      {activeEntry.date}
                    </span>
                  )}
                </div>

                {/* Title & Authors */}
                <h2
                  className="font-sans font-bold text-2xl sm:text-3xl leading-tight mb-3"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  {activeEntry.title}
                </h2>

                {(activeEntry.participants || activeEntry.authors) && (
                  <div
                    className="flex items-center gap-2 text-sm font-sans mb-6"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaUserFriends style={{ color: "var(--aac-cobalt)" }} />
                    <span>{activeEntry.participants || activeEntry.authors}</span>
                  </div>
                )}

                {/* Abstract */}
                <div className="mb-6">
                  <h3
                    className="text-xs font-mono uppercase tracking-wider font-semibold mb-2"
                    style={{ color: "var(--aac-cobalt)" }}
                  >
                    Abstract &amp; Overview
                  </h3>
                  <p
                    className="text-base leading-relaxed font-sans"
                    style={{ color: "var(--aac-text-primary)" }}
                  >
                    {activeEntry.abstract ||
                      activeEntry.description ||
                      "Detailed research summary available in the AAC archive."}
                  </p>
                </div>

                {/* Methodology & Findings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div
                    className="p-4 rounded-xl"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      border: "1px solid var(--aac-border)",
                    }}
                  >
                    <h4
                      className="text-xs font-mono uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: "var(--aac-teal)" }}
                    >
                      Methodology
                    </h4>
                    <p
                      className="text-sm leading-relaxed font-sans"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {activeEntry.methodology ||
                        `Experimental validation and iterative prototyping conducted at ${activeEntry.venue || "AAC Research Labs"} using reproducible benchmarks.`}
                    </p>
                  </div>

                  <div
                    className="p-4 rounded-xl"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      border: "1px solid var(--aac-border)",
                    }}
                  >
                    <h4
                      className="text-xs font-mono uppercase tracking-wider font-semibold mb-1.5"
                      style={{ color: "var(--aac-cobalt)" }}
                    >
                      Findings &amp; Outcomes
                    </h4>
                    <p
                      className="text-sm leading-relaxed font-sans"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {activeEntry.findings ||
                        activeEntry.outcomes ||
                        "Demonstrated measurable improvements in system reliability, latency, and applied engineering readiness."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Accessible Document / Portal Actions */}
              <div
                className="pt-5 border-t flex flex-wrap items-center justify-between gap-4"
                style={{ borderColor: "var(--aac-border)" }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  {(activeEntry.pdfUrl || activeEntry.paperLink) && (
                    <a
                      href={activeEntry.pdfUrl || activeEntry.paperLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-sans font-bold transition-all"
                      style={{
                        background: "var(--aac-cobalt)",
                        color: "#FAF7F1",
                      }}
                    >
                      <FaFilePdf />
                      <span>Open Paper PDF</span>
                      <FaExternalLinkAlt className="text-xs" />
                    </a>
                  )}

                  {activeEntry.path && (
                    <Link
                      href={activeEntry.path}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-sans font-semibold transition-all"
                      style={
                        activeEntry.pdfUrl || activeEntry.paperLink
                          ? {
                              background: "transparent",
                              color: "var(--aac-text-primary)",
                              border: "1px solid var(--aac-border)",
                            }
                          : {
                              background: "var(--aac-cobalt)",
                              color: "#FAF7F1",
                              fontWeight: 700,
                            }
                      }
                    >
                      <FaBookOpen className="text-xs" />
                      <span>{activeEntry.ctaText || "Explore Related Portal"}</span>
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* Mobile Searchable Index Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm lg:hidden flex"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="w-full max-w-sm h-full p-5 overflow-y-auto"
              style={{
                background: "var(--aac-bg-elevated)",
                borderRight: "1px solid var(--aac-border)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <span
                  className="font-sans font-bold text-base"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  Research Index
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close research index"
                  className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                  style={{
                    background: "var(--aac-surface)",
                    border: "1px solid var(--aac-border)",
                    color: "var(--aac-text-secondary)",
                  }}
                >
                  <FaTimes className="text-xs" />
                </button>
              </div>
              {renderIndexContent()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
