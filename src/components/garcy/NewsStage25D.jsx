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

const BURGUNDY = "#A75B65";
const BURGUNDY_LIGHT = "#D58A83";
const NEWS_ACCENTS = ["#A75B65", "#B97858", "#C2A36B", "#719889"];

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
        className="m-6 p-12 text-center rounded-2xl border font-mono text-xs"
        style={{
          background: "rgba(45, 46, 40, 0.72)",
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
                className="text-[9px] font-mono uppercase tracking-[0.2em]"
                style={{
                  color: isSelected ? BURGUNDY_LIGHT : "rgba(192, 187, 174, 0.65)",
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
                  background: "#1B1C18",
                  borderColor: "rgba(136, 107, 73, 0.35)",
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
                      "linear-gradient(180deg, rgba(27,28,24,0.08) 45%, rgba(27,28,24,0.82) 100%)",
                  }}
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold"
                    style={{
                      background: "rgba(27, 28, 24, 0.9)",
                      border: `1px solid ${cardAccent}77`,
                      color: BURGUNDY_LIGHT,
                    }}
                  >
                    {catLabel}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono"
                    style={{
                      background: "rgba(27, 28, 24, 0.88)",
                      color: "#F0EDE3",
                    }}
                  >
                    <FaCalendarAlt className="text-[9px]" />
                    {dateLabel}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="relative h-48 w-full p-5 flex flex-col justify-between border-b"
                style={{
                  background: "linear-gradient(160deg, #EFE7D7 0%, #E3D6BF 100%)",
                  borderColor: "rgba(136, 107, 73, 0.45)",
                  color: "#302D27",
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b pb-2"
                  style={{ borderColor: "rgba(48, 45, 39, 0.18)" }}
                >
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#82333E]">
                    <FaNewspaper className="text-[10px]" />
                    {catLabel}
                  </span>
                  <span className="text-[10px] font-mono text-[#685E4F]">{dateLabel}</span>
                </div>
                <div className="font-serif font-bold text-lg leading-snug line-clamp-3">
                  {item.title}
                </div>
                <p className="text-xs font-sans line-clamp-2 leading-relaxed text-[#4D463B]">
                  {body}
                </p>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-serif font-bold text-base sm:text-lg leading-snug line-clamp-2 transition-colors group-hover:text-[#D58A83]"
                  style={{
                    color: isSelected ? BURGUNDY_LIGHT : "var(--aac-text-primary)",
                  }}
                >
                  {item.title}
                </h3>
                {imgUrl && body ? (
                  <p
                    className="text-xs font-sans line-clamp-2 leading-relaxed"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {body}
                  </p>
                ) : null}
              </div>

              <div
                className="pt-2 border-t flex items-center justify-between text-[11px] font-mono font-semibold"
                style={{ borderColor: "rgba(240, 237, 227, 0.1)" }}
              >
                <span style={{ color: isSelected ? BURGUNDY_LIGHT : cardAccent }}>
                  {isSelected ? "Reading Dispatch" : "Read Dispatch →"}
                </span>
                {hasLinks && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px]"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaExternalLinkAlt className="text-[9px]" />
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
