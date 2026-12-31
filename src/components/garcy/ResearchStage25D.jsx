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

const JADE = "var(--aac-teal)";
const JADE_LIGHT = "var(--aac-teal)";
const DOMAIN_ACCENTS = ["var(--aac-teal)", "var(--aac-primary)", "var(--aac-burgundy)"];

function getBadgeTextColor(accent) {
  return accent === "var(--aac-primary)" ? "var(--aac-primary-contrast)" : "#FFFFFF";
}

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
        className="m-6 p-12 text-center rounded-2xl border font-mono text-sm font-medium"
        style={{
          background: "var(--aac-surface)",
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
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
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
                      "linear-gradient(180deg, rgba(14,18,17,0.06) 45%, rgba(14,18,17,0.78) 100%)",
                  }}
                />
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 max-w-[78%]">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase truncate shadow-sm"
                    style={{
                      background: cardAccent,
                      color: getBadgeTextColor(cardAccent),
                    }}
                  >
                    {extractResearchDomain(item)} · {year}
                  </span>
                </div>
                {hasPdf && (
                  <span
                    className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold shadow-sm"
                    style={{ background: "var(--aac-teal)", color: "#FFFFFF" }}
                  >
                    <FaFilePdf className="text-xs" />
                    PDF
                  </span>
                )}
              </div>
            ) : (
              <div
                className="relative h-40 w-full p-4 flex flex-col justify-between border-b"
                style={{
                  background: "linear-gradient(155deg, var(--aac-paper, #F7EFE0) 0%, var(--aac-paper-alt, #FAF4E8) 100%)",
                  borderColor: "var(--aac-paper-border, #D2C3A7)",
                  color: "var(--aac-paper-text, #201D18)",
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b pb-1.5"
                  style={{ borderColor: "var(--aac-paper-border, #D2C3A7)" }}
                >
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
                    style={{
                      background: cardAccent,
                      color: getBadgeTextColor(cardAccent),
                    }}
                  >
                    AAC FOLIO · {year}
                  </span>
                  {hasPdf ? (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "var(--aac-teal)", color: "#FFFFFF" }}
                    >
                      <FaFilePdf className="text-xs" />
                      PDF
                    </span>
                  ) : (
                    item.status && (
                      <span className="text-xs font-mono font-bold uppercase" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>
                        {item.status}
                      </span>
                    )
                  )}
                </div>
                <div className="font-serif font-extrabold text-lg leading-snug line-clamp-3">
                  {item.title}
                </div>
                <div className="flex items-center justify-between text-xs font-mono font-semibold" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>
                  <span className="truncate">{venue || extractResearchDomain(item)}</span>
                  <span>{item.type || "Monograph"}</span>
                </div>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-sans font-extrabold text-lg leading-snug line-clamp-2 transition-colors"
                  style={{
                    color: isSelected ? JADE_LIGHT : "var(--aac-text-primary)",
                  }}
                >
                  {item.title}
                </h3>

                {authors && (
                  <div
                    className="flex items-center gap-1.5 text-xs font-mono font-medium truncate"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaUserFriends className="text-xs shrink-0" style={{ color: JADE_LIGHT }} />
                    <span className="truncate">{authors}</span>
                  </div>
                )}

                {venue && (
                  <div
                    className="flex items-center gap-1.5 text-sm font-medium font-sans truncate"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaFlask className="text-xs shrink-0" style={{ color: "var(--aac-primary)" }} />
                    <span className="truncate">{venue}</span>
                  </div>
                )}
              </div>

              <div
                className="pt-2.5 border-t flex items-center justify-between gap-2 text-xs font-mono font-bold"
                style={{ borderColor: "var(--aac-border)" }}
              >
                <span style={{ color: isSelected ? JADE_LIGHT : JADE }}>
                  {isSelected ? "Active Folio" : "Inspect Study →"}
                </span>
                {linkCount > 0 && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border"
                    style={{
                      background: isRelated
                        ? "var(--aac-teal)"
                        : "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                      borderColor: isRelated ? "var(--aac-teal)" : "var(--aac-burgundy)",
                      color: isRelated ? "#FFFFFF" : "var(--aac-text-primary)",
                    }}
                  >
                    <FaLink className="text-xs" />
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
