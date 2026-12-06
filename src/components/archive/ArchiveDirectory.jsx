import React from "react";
import { FaSearch, FaTimes, FaSortAmountDown } from "react-icons/fa";

/**
 * ArchiveDirectory
 * Reusable left archive navigation panel shared across Research Observatory and News Signal Room.
 * Renders search, taxonomy list (with live counts), filter pills (years/months/statuses),
 * sort controls, and the full clickable record index without featured-only omission.
 */
export default function ArchiveDirectory({
  searchTerm = "",
  onSearchChange,
  searchPlaceholder = "Search archive...",
  taxonomyLabel = "Categories",
  taxonomyOptions = [],
  activeTaxonomy = "all",
  onSelectTaxonomy,
  filterGroups = [],
  sortOptions = [],
  sortBy = "newest",
  onSortChange,
  recordListLabel = "All Records",
  records = [],
  getRecordId,
  selectedId = null,
  onSelectRecord,
  renderRecordMeta,
  accentColor = "#B97858",
  accentSoftBg = "rgba(185, 120, 88, 0.16)",
  emptyMessage = "No matching records found.",
}) {
  return (
    <div className="space-y-3.5">
      {/* Search Bar */}
      <div className="relative">
        <FaSearch
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none"
          style={{ color: "var(--aac-text-secondary)" }}
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full pl-8 pr-7 py-2 rounded-lg text-xs font-sans focus:outline-none transition-colors"
          style={{
            background: "var(--aac-bg-elevated)",
            border: "1px solid var(--aac-border)",
            color: "var(--aac-text-primary)",
          }}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            <FaTimes className="text-xs" />
          </button>
        )}
      </div>

      {/* Primary Taxonomy Index (Domains / Sections) */}
      {taxonomyOptions.length > 0 && (
        <div>
          <div
            className="text-xs font-mono uppercase tracking-wider font-semibold mb-2"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            {taxonomyLabel}
          </div>
          <div className="space-y-1">
            {taxonomyOptions.map((opt) => {
              const active = activeTaxonomy === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectTaxonomy(opt.id)}
                  aria-pressed={active}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-sans transition-colors cursor-pointer flex items-center justify-between gap-2"
                  style={
                    active
                      ? {
                          background: accentSoftBg,
                          color: accentColor,
                          border: `1px solid ${accentColor}`,
                          fontWeight: 700,
                        }
                      : {
                          background: "transparent",
                          color: "var(--aac-text-secondary)",
                          border: "1px solid transparent",
                        }
                  }
                >
                  <span className="truncate">{opt.label}</span>
                  {typeof opt.count === "number" && (
                    <span
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                      style={{
                        background: "var(--aac-bg-elevated)",
                        color: active ? accentColor : "var(--aac-text-disabled)",
                      }}
                    >
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Additional Filter Pill Groups (Year, Month, Status, Type) */}
      {filterGroups.map(
        (group) =>
          group.options &&
          group.options.length > 1 && (
            <div
              key={group.id}
              className="pt-3 border-t"
              style={{ borderColor: "var(--aac-border)" }}
            >
              <div
                className="text-xs font-mono uppercase tracking-wider font-semibold mb-2"
                style={{ color: "var(--aac-text-secondary)" }}
              >
                {group.label}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {group.options.map((opt) => {
                  const val = typeof opt === "object" ? opt.id : opt;
                  const label = typeof opt === "object" ? opt.label : opt === "all" ? "All" : opt;
                  const active = group.value === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => group.onChange(val)}
                      className="px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer"
                      style={
                        active
                          ? {
                              background: accentColor,
                              color: "#242521",
                              border: `1px solid ${accentColor}`,
                              fontWeight: 700,
                            }
                          : {
                              background: "var(--aac-bg-elevated)",
                              color: "var(--aac-text-secondary)",
                              border: "1px solid var(--aac-border)",
                            }
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )
      )}

      {/* Sorting Control */}
      {sortOptions.length > 0 && (
        <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
          <label
            htmlFor="archive-sort-select"
            className="text-xs font-mono uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            <FaSortAmountDown className="text-xs" style={{ color: accentColor }} />
            <span>Sort</span>
          </label>
          <select
            id="archive-sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-xs font-mono cursor-pointer focus:outline-none"
            style={{
              background: "var(--aac-bg-elevated)",
              border: "1px solid var(--aac-border)",
              color: "var(--aac-text-primary)",
            }}
          >
            {sortOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Full Clickable Record Index (All Matching Records Directly Accessible) */}
      <div className="pt-3 border-t" style={{ borderColor: "var(--aac-border)" }}>
        <div
          className="text-xs font-mono uppercase tracking-wider font-semibold mb-2 flex items-center justify-between"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          <span>{recordListLabel}</span>
          <span style={{ color: accentColor }}>{records.length}</span>
        </div>

        {records.length === 0 ? (
          <div
            className="p-4 rounded-lg text-xs font-mono text-center border"
            style={{
              background: "var(--aac-bg-elevated)",
              borderColor: "var(--aac-border)",
              color: "var(--aac-text-disabled)",
            }}
          >
            {emptyMessage}
          </div>
        ) : (
          <div className="space-y-1.5">
            {records.map((item, idx) => {
              const id = getRecordId(item, idx);
              const isSelected = selectedId === id;
              const metaText = renderRecordMeta ? renderRecordMeta(item) : "";
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectRecord(id)}
                  aria-current={isSelected ? "true" : undefined}
                  className="w-full text-left px-3 py-2 rounded-lg transition-colors cursor-pointer border"
                  style={{
                    background: isSelected ? accentSoftBg : "var(--aac-bg-elevated)",
                    borderColor: isSelected ? accentColor : "var(--aac-border)",
                  }}
                >
                  <div
                    className="text-xs font-sans font-semibold line-clamp-2 leading-snug"
                    style={{
                      color: isSelected ? accentColor : "var(--aac-text-primary)",
                    }}
                  >
                    {item.title}
                  </div>
                  {metaText && (
                    <div
                      className="text-[10px] font-mono mt-1 truncate"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {metaText}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
