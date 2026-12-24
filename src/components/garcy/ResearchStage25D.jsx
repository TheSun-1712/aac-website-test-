import React, { useMemo } from "react";
import { FaFilePdf, FaFlask, FaLink, FaUserFriends } from "react-icons/fa";
import PerspectiveRoadStage from "@/components/archive/PerspectiveRoadStage";
import Stage25DCard from "@/components/archive/Stage25DCard";
import { optimizeImageUrl } from "@/lib/placeholders";
import {
  buildVerifiedResearchConnections,
  extractResearchDomain,
  extractResearchId,
  extractResearchYear,
} from "@/components/archive/researchMetadata";

const JADE = "#719889";
const JADE_LIGHT = "#A8BFAE";
const DOMAIN_ACCENTS = ["#719889", "#688A7B", "#B97858", "#C2A36B", "#8EAA9C"];

function formatAuthors(item) {
  if (Array.isArray(item?.authors)) return item.authors.join(", ");
  return item?.authors || item?.participants || "";
}

/**
 * ResearchStage25D
 * Combines the scroll-reactive Scientific Prism Horizon Centerpiece with a
 * ~28deg Perspective Road of Research Monograph Folios.
 */
export default function ResearchStage25D({
  items = [],
  allItems = [],
  selectedId = null,
  onSelectPaper,
}) {
  const connections = useMemo(
    () => buildVerifiedResearchConnections(allItems.length > 0 ? allItems : items),
    [allItems, items]
  );

  const { linkCountById, relatedToSelected } = useMemo(() => {
    const counts = new Map();
    const related = new Set();
    connections.forEach((c) => {
      counts.set(c.fromId, (counts.get(c.fromId) || 0) + 1);
      counts.set(c.toId, (counts.get(c.toId) || 0) + 1);
      if (selectedId && c.fromId === selectedId) related.add(c.toId);
      if (selectedId && c.toId === selectedId) related.add(c.fromId);
    });
    return { linkCountById: counts, relatedToSelected: related };
  }, [connections, selectedId]);

  const groups = useMemo(() => {
    const map = new Map();
    items.forEach((item, idx) => {
      const dom = extractResearchDomain(item);
      const masterIdx = allItems.indexOf(item);
      const id = extractResearchId(item, masterIdx >= 0 ? masterIdx : idx);
      if (!map.has(dom)) {
        map.set(dom, {
          id: dom,
          word: dom,
          subtitle: "AAC RESEARCH MONOGRAPHS",
          accent: DOMAIN_ACCENTS[map.size % DOMAIN_ACCENTS.length],
          items: [],
        });
      }
      map.get(dom).items.push({ id, item });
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
        No research monographs match the active domain or filter criteria.
      </div>
    );
  }

  return (
    <PerspectiveRoadStage
      specimenVariant="prism"
      groups={groups}
      selectedId={selectedId}
      defaultAccent={JADE_LIGHT}
      renderCard={({ item, id, group, isSelected }) => {
        const isRelated = relatedToSelected.has(id);
        const year = extractResearchYear(item);
        const authors = formatAuthors(item);
        const venue = item.venue || item.publication || "";
        const imgUrl = item.image || item.cover || "";
        const hasPdf = Boolean(
          item?.pdfUrl ||
            item?.downloadUrl ||
            (item?.paperLink && /\.pdf($|\?)|arxiv\.org\/pdf/i.test(item.paperLink))
        );
        const linkCount = linkCountById.get(id) || 0;
        const cardAccent = group?.accent || JADE_LIGHT;

        return (
          <Stage25DCard
            variant="monograph"
            accentColor={isSelected || isRelated ? JADE_LIGHT : cardAccent}
            isSelected={isSelected}
            isHighlighted={isRelated}
            disableSelfTilt
            onClick={() => onSelectPaper?.(id)}
          >
            {imgUrl ? (
              <div
                className="relative h-40 w-full overflow-hidden border-b"
                style={{
                  background: "#1B1C18",
                  borderColor: "rgba(240, 237, 227, 0.1)",
                }}
              >
                <img
                  src={optimizeImageUrl(imgUrl, 640)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(27,28,24,0.06) 45%, rgba(27,28,24,0.82) 100%)",
                  }}
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 max-w-[78%]">
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase truncate"
                    style={{
                      background: "rgba(27, 28, 24, 0.9)",
                      color: cardAccent,
                      border: `1px solid ${cardAccent}66`,
                    }}
                  >
                    {extractResearchDomain(item)} · {year}
                  </span>
                </div>
                {hasPdf && (
                  <span
                    className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                    style={{ background: JADE, color: "#1E1F1B" }}
                  >
                    <FaFilePdf className="text-[9px]" />
                    PDF
                  </span>
                )}
              </div>
            ) : (
              <div
                className="relative h-40 w-full p-4 flex flex-col justify-between border-b"
                style={{
                  background: "linear-gradient(155deg, #EFE7D7 0%, #E1D5BE 100%)",
                  borderColor: "rgba(136, 107, 73, 0.35)",
                  color: "#302D27",
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b pb-1.5"
                  style={{ borderColor: "rgba(48,45,39,0.18)" }}
                >
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#355E4F]">
                    AAC FOLIO · {year}
                  </span>
                  {hasPdf ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#355E4F] text-[#F5F2EA]">
                      <FaFilePdf className="text-[9px]" />
                      PDF
                    </span>
                  ) : (
                    item.status && (
                      <span className="text-[10px] font-mono uppercase text-[#685E4F]">
                        {item.status}
                      </span>
                    )
                  )}
                </div>
                <div className="font-serif font-bold text-base leading-snug line-clamp-3">
                  {item.title}
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#5E5548]">
                  <span className="truncate">{venue || extractResearchDomain(item)}</span>
                  <span>{item.type || "Monograph"}</span>
                </div>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-sans font-bold text-sm sm:text-base leading-snug line-clamp-2 transition-colors group-hover:text-[#A8BFAE]"
                  style={{
                    color: isSelected ? JADE_LIGHT : "var(--aac-text-primary)",
                  }}
                >
                  {item.title}
                </h3>

                {authors && (
                  <div
                    className="flex items-center gap-1.5 text-xs font-mono truncate"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaUserFriends className="text-[10px] shrink-0" style={{ color: JADE_LIGHT }} />
                    <span className="truncate">{authors}</span>
                  </div>
                )}

                {venue && (
                  <div
                    className="flex items-center gap-1.5 text-[11px] font-sans truncate"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaFlask className="text-[10px] shrink-0" style={{ color: "#DDAF8D" }} />
                    <span className="truncate">{venue}</span>
                  </div>
                )}
              </div>

              <div
                className="pt-2 border-t flex items-center justify-between gap-2 text-[11px] font-mono font-semibold"
                style={{ borderColor: "rgba(240, 237, 227, 0.1)" }}
              >
                <span style={{ color: isSelected ? JADE_LIGHT : JADE }}>
                  {isSelected ? "Active Folio" : "Inspect Study →"}
                </span>
                {linkCount > 0 && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
                    style={{
                      background: isRelated
                        ? "rgba(168, 191, 174, 0.22)"
                        : "rgba(240, 237, 227, 0.06)",
                      color: isRelated ? JADE_LIGHT : "var(--aac-text-secondary)",
                    }}
                  >
                    <FaLink className="text-[8px]" />
                    {linkCount} linked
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
