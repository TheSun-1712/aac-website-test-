import React, { useMemo, useState } from "react";
import { FaAward, FaExternalLinkAlt, FaTrophy } from "react-icons/fa";
import PerspectiveRoadStage from "@/components/archive/PerspectiveRoadStage";
import Stage25DCard from "@/components/archive/Stage25DCard";
import { optimizeImageUrl } from "@/lib/placeholders";

const COPPER = "#B97858";
const GOLD = "#C2A36B";

const WINGS_ORDER = [
  { id: "institutional", word: "INSTITUTIONAL", subtitle: "WING 01 // HONORS & AWARDS", accent: GOLD },
  { id: "competition", word: "COMPETITIONS", subtitle: "WING 02 // HACKATHONS & PODIUMS", accent: COPPER },
  { id: "research", word: "RESEARCH & IP", subtitle: "WING 03 // PATENTS & SCOPUS", accent: "#719889" },
  { id: "collaborations", word: "ALLIANCES", subtitle: "WING 04 // STRATEGIC MOUs", accent: "#A75B65" },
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

function classifyWing(item) {
  const raw = `${item?.type || ""} ${item?.category || ""} ${item?.title || ""}`.toLowerCase();
  if (
    raw.includes("hackathon") ||
    raw.includes("competition") ||
    raw.includes("winner") ||
    raw.includes("prize")
  ) {
    return "competition";
  }
  if (
    raw.includes("mou") ||
    raw.includes("alliance") ||
    raw.includes("nrsc") ||
    raw.includes("isro") ||
    raw.includes("collab")
  ) {
    return "collaborations";
  }
  if (
    raw.includes("patent") ||
    raw.includes("publication") ||
    raw.includes("scopus") ||
    raw.includes("research")
  ) {
    return "research";
  }
  return "institutional";
}

function extractExhibitId(item, idx) {
  return String(item?.id || item?._id || item?.slug || `ach-${idx}`);
}

function extractYearLabel(item) {
  const m = String(item?.date || item?.year || "").match(/\b(20\d\d)\b/);
  return m ? m[1] : item?.date || "Archive";
}

function cleanTitle(text) {
  if (!text || typeof text !== "string") return text;
  return text.replace(/Nidaar\s+Price\s+Winners/gi, "Nidaar Prize Winners");
}

/**
 * AchievementsStage25D
 * Combines the scroll-reactive Brushed Copper AAC Medallion Crest with a
 * ~28deg Perspective Promenade of Stepped Plinth Exhibits.
 */
export default function AchievementsStage25D({
  items = [],
  allItems = [],
  selectedId = null,
  onSelectExhibit,
}) {
  const [brokenImages, setBrokenImages] = useState({});

  const groups = useMemo(() => {
    const map = new Map(
      WINGS_ORDER.map((w) => [
        w.id,
        { id: w.id, word: w.word, subtitle: w.subtitle, accent: w.accent, items: [] },
      ])
    );
    items.forEach((item, idx) => {
      const wingId = classifyWing(item);
      const bucket = map.get(wingId) || map.get("institutional");
      const masterIdx = allItems.indexOf(item);
      const id = extractExhibitId(item, masterIdx >= 0 ? masterIdx : idx);
      bucket.items.push({ id, item });
    });
    return Array.from(map.values()).filter((g) => g.items.length > 0);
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
        No achievements match the selected wing or year filter.
      </div>
    );
  }

  return (
    <PerspectiveRoadStage
      specimenVariant="trophy"
      groups={groups}
      selectedId={selectedId}
      defaultAccent={GOLD}
      renderCard={({ item, id, group, isSelected }) => {
        const rawImg = getAchievementPhoto(item);
        const showPhoto = isRealPhoto(rawImg) && !brokenImages[id];
        const title = cleanTitle(item.title || "Achievement");
        const yearLabel = extractYearLabel(item);
        const cardAccent = group?.accent || GOLD;

        return (
          <Stage25DCard
            variant="plinth"
            accentColor={isSelected ? "#DDAF8D" : cardAccent}
            isSelected={isSelected}
            disableSelfTilt
            onClick={() => onSelectExhibit?.(id)}
            plinthFooter={
              <span
                className="text-[9px] font-mono uppercase tracking-[0.2em]"
                style={{ color: isSelected ? "#DDAF8D" : cardAccent }}
              >
                {item.tag || yearLabel}
              </span>
            }
          >
            {showPhoto ? (
              <div
                className="relative h-48 w-full overflow-hidden border-b"
                style={{
                  background: "#1B1C18",
                  borderColor: "rgba(194, 163, 107, 0.35)",
                }}
              >
                <img
                  src={optimizeImageUrl(rawImg, 640)}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [id]: true }))
                  }
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(27,28,24,0.06) 45%, rgba(27,28,24,0.82) 100%)",
                  }}
                />
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold"
                    style={{
                      background: "rgba(27, 28, 24, 0.9)",
                      border: `1px solid ${cardAccent}66`,
                      color: cardAccent,
                    }}
                  >
                    {item.category || "Honor"}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono"
                    style={{
                      background: "rgba(27, 28, 24, 0.88)",
                      color: "#F0EDE3",
                    }}
                  >
                    {yearLabel}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="relative h-48 w-full p-5 flex flex-col justify-between border-b"
                style={{
                  background: "linear-gradient(155deg, #EFE7D7 0%, #E3D6BF 100%)",
                  borderColor: "rgba(136, 107, 73, 0.45)",
                  color: "#302D27",
                }}
              >
                <div
                  className="flex items-center justify-between gap-2 border-b pb-2"
                  style={{ borderColor: "rgba(48, 45, 39, 0.18)" }}
                >
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-[#88543F]">
                    <FaAward className="text-xs" />
                    {item.category || "Recognition"}
                  </span>
                  <span className="text-[10px] font-mono font-semibold text-[#685E4F]">
                    {yearLabel}
                  </span>
                </div>
                <div className="font-serif font-bold text-lg leading-snug line-clamp-3">
                  {title}
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono text-[#685E4F]">
                  <span className="truncate">{item.registry || "AAC Hall Archive"}</span>
                  <FaTrophy className="text-xs shrink-0 text-[#9C783F]" />
                </div>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-sans font-bold text-base sm:text-lg leading-snug line-clamp-2 transition-colors group-hover:text-[#DDAF8D]"
                  style={{
                    color: isSelected ? "#DDAF8D" : "var(--aac-text-primary)",
                  }}
                >
                  {title}
                </h3>
                {item.registry && (
                  <div className="text-xs font-mono font-semibold truncate" style={{ color: GOLD }}>
                    {item.registry}
                  </div>
                )}
                <p
                  className="text-xs font-sans line-clamp-2 leading-relaxed pt-0.5"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {cleanTitle(item.desc || item.description)}
                </p>
              </div>

              <div
                className="pt-2 border-t flex items-center justify-between text-[11px] font-mono font-semibold"
                style={{ borderColor: "rgba(240, 237, 227, 0.1)" }}
              >
                <span style={{ color: isSelected ? "#DDAF8D" : cardAccent }}>
                  {isSelected ? "Inspecting Exhibit" : "Inspect Exhibit →"}
                </span>
                {item.link && (
                  <span
                    className="inline-flex items-center gap-1 text-[10px]"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaExternalLinkAlt className="text-[9px]" />
                    Record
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
