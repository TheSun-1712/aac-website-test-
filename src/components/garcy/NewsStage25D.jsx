import React, { useMemo } from "react";
import { FaCalendarAlt, FaExternalLinkAlt, FaNewspaper } from "react-icons/fa";
import PerspectiveRoadStage from "@/components/archive/PerspectiveRoadStage";
import Stage25DCard from "@/components/archive/Stage25DCard";
import { optimizeImageUrl } from "@/lib/placeholders";
import {
  extractNewsCategory,
  extractNewsId,
  extractNewsYearMonth,
  formatNewsDate,
} from "@/components/archive/newsMetadata";

const BURGUNDY = "var(--aac-burgundy)";
const BURGUNDY_LIGHT = "var(--aac-burgundy)";
const NEWS_ACCENTS = ["var(--aac-burgundy)", "var(--aac-primary)", "var(--aac-teal)"];

function getBadgeTextColor(accent) {
  return accent === "var(--aac-primary)" ? "var(--aac-primary-contrast)" : "#FFFFFF";
}

/**
 * NewsStage25D
 * Combines the scroll-reactive Brass Press Dispatch Seal & Swapping Horizon Header
 * with a ~28deg Perspective Road of Bronze-Framed Editorial Easels.
 */
export default function NewsStage25D({
  items = [],
  allItems = [],
  selectedId = null,
  onSelectArticle,
}) {
  const groups = useMemo(() => {
    const map = new Map();
    items.forEach((item, idx) => {
      const cat = extractNewsCategory(item);
      const { year } = extractNewsYearMonth(item);
      const masterIdx = allItems.indexOf(item);
      const id = extractNewsId(item, masterIdx >= 0 ? masterIdx : idx);
      if (!map.has(cat)) {
        map.set(cat, {
          id: cat.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          word: cat,
          subtitle: year ? `AAC DISPATCHES · ${year}` : "AAC PRESS ARCHIVE",
          accent: NEWS_ACCENTS[map.size % NEWS_ACCENTS.length],
          items: [],
        });
      }
      map.get(cat).items.push({ id, item });
    });
    return Array.from(map.values());
  }, [items, allItems]);

  if (items.length === 0) {
    return (
      <div
        className="m-6 p-12 text-center rounded-2xl border font-mono text-sm font-medium"
        style={{
          background: "var(--aac-surface)",
          borderColor: "var(--aac-border)",
          color: "var(--aac-text-secondary)",
        }}
      >
        No publications match the current category or timeline filters.
      </div>
    );
  }

  return (
    <PerspectiveRoadStage
      specimenVariant="seal"
      groups={groups}
      selectedId={selectedId}
      defaultAccent={BURGUNDY_LIGHT}
      renderCard={({ item, id, group, isSelected }) => {
        const imgUrl = item.mainImageUrl || item.image || "";
        const catLabel = extractNewsCategory(item);
        const dateLabel = formatNewsDate(item);
        const body = item.content || item.rawBody || "";
        const hasLinks = (() => {
          if (!item.links) return false;
          if (Array.isArray(item.links)) return item.links.length > 0;
          if (typeof item.links === "string") {
            const t = item.links.trim();
            return Boolean(t && t !== "[]" && t !== "{}");
          }
          return typeof item.links === "object" && Object.keys(item.links).length > 0;
        })();
        const cardAccent = group?.accent || BURGUNDY;

        return (
          <Stage25DCard
            variant="easel"
            accentColor={isSelected ? BURGUNDY_LIGHT : cardAccent}
            isSelected={isSelected}
            disableSelfTilt
            onClick={() => onSelectArticle?.(id)}
            plinthFooter={
              <span
                className="text-xs font-mono font-bold uppercase tracking-[0.2em]"
                style={{
                  color: isSelected ? BURGUNDY_LIGHT : cardAccent,
                }}
              >
                {catLabel}
              </span>
            }
          >
            {imgUrl ? (
              <div
                className="relative h-48 w-full overflow-hidden border-b"
                style={{
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
                }}
              >
                <img
                  src={optimizeImageUrl(imgUrl, 640)}
                  alt={item.mainImageAltText || item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(14,18,17,0.08) 45%, rgba(14,18,17,0.78) 100%)",
                  }}
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase tracking-wider font-bold shadow-sm"
                    style={{
                      background: cardAccent,
                      color: getBadgeTextColor(cardAccent),
                    }}
                  >
                    {catLabel}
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
                    {dateLabel}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="relative h-48 w-full p-5 flex flex-col justify-between border-b"
                style={{
                  background: "linear-gradient(160deg, var(--aac-paper, #F7EFE0) 0%, var(--aac-paper-alt, #FAF4E8) 100%)",
                  borderColor: "var(--aac-paper-border, #D2C3A7)",
                  color: "var(--aac-paper-text, #201D18)",
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b pb-2"
                  style={{ borderColor: "var(--aac-paper-border, #D2C3A7)" }}
                >
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
                    style={{
                      background: cardAccent,
                      color: getBadgeTextColor(cardAccent),
                    }}
                  >
                    <FaNewspaper className="text-xs" />
                    {catLabel}
                  </span>
                  <span className="text-xs font-mono font-bold" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>{dateLabel}</span>
                </div>
                <div className="font-serif font-extrabold text-lg leading-snug line-clamp-3">
                  {item.title}
                </div>
                <p className="text-sm font-medium font-sans line-clamp-2 leading-relaxed" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>
                  {body}
                </p>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-serif font-extrabold text-lg leading-snug line-clamp-2 transition-colors"
                  style={{
                    color: isSelected ? BURGUNDY_LIGHT : "var(--aac-text-primary)",
                  }}
                >
                  {item.title}
                </h3>
                {imgUrl && body ? (
                  <p
                    className="text-sm font-medium font-sans line-clamp-2 leading-relaxed"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {body}
                  </p>
                ) : null}
              </div>

              <div
                className="pt-2.5 border-t flex items-center justify-between text-xs font-mono font-bold"
                style={{ borderColor: "var(--aac-border)" }}
              >
                <span style={{ color: isSelected ? BURGUNDY_LIGHT : cardAccent }}>
                  {isSelected ? "Reading Dispatch" : "Read Dispatch →"}
                </span>
                {hasLinks && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaExternalLinkAlt className="text-xs" />
                    Sources
                  </span>
                )}
              </div>
            </div>
          </Stage25DCard>
        );
      }}
    />
  );
}
