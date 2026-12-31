import React, { useMemo, useState } from "react";
import { FaAward, FaExternalLinkAlt, FaTrophy } from "react-icons/fa";
import PerspectiveRoadStage from "@/components/archive/PerspectiveRoadStage";
import Stage25DCard from "@/components/archive/Stage25DCard";
import { optimizeImageUrl } from "@/lib/placeholders";

const PRIMARY = "var(--aac-primary)";

const YEAR_ACCENTS = ["var(--aac-primary)", "var(--aac-teal)", "var(--aac-burgundy)"];

function getBadgeTextColor(accent) {
  return accent === "var(--aac-primary)" ? "var(--aac-primary-contrast)" : "#FFFFFF";
}

function extractYearGroupKey(item) {
  const m = String(item?.date || item?.year || "").match(/\b(20\d\d)\b/);
  return m ? m[1] : "HERITAGE";
}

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
    const yearMap = new Map();
    items.forEach((item, idx) => {
      const yearKey = extractYearGroupKey(item);
      if (!yearMap.has(yearKey)) {
        yearMap.set(yearKey, []);
      }
      const masterIdx = allItems.indexOf(item);
      const id = extractExhibitId(item, masterIdx >= 0 ? masterIdx : idx);
      yearMap.get(yearKey).push({ id, item });
    });

    const sortedKeys = Array.from(yearMap.keys()).sort((a, b) => {
      if (a === "HERITAGE") return 1;
      if (b === "HERITAGE") return -1;
      return Number(b) - Number(a);
    });

    return sortedKeys.map((yearKey, idx) => {
      const entries = yearMap.get(yearKey) || [];
      const countLabel = entries.length === 1 ? "1 MILESTONE" : `${entries.length} MILESTONES`;
      return {
        id: `year-${yearKey}`,
        word: yearKey,
        subtitle:
          yearKey === "HERITAGE"
            ? `FOUNDATIONAL HONORS & MOUS // ${countLabel}`
            : `YEAR ${yearKey} CHRONICLE // ${countLabel}`,
        accent: YEAR_ACCENTS[idx % YEAR_ACCENTS.length],
        items: entries,
      };
    });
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
        No achievements match the selected wing or year filter.
      </div>
    );
  }

  return (
    <PerspectiveRoadStage
      specimenVariant="trophy"
      groups={groups}
      selectedId={selectedId}
      defaultAccent={PRIMARY}
      renderCard={({ item, id, group, isSelected }) => {
        const rawImg = getAchievementPhoto(item);
        const showPhoto = isRealPhoto(rawImg) && !brokenImages[id];
        const title = cleanTitle(item.title || "Achievement");
        const yearLabel = extractYearLabel(item);
        const cardAccent = group?.accent || PRIMARY;

        return (
          <Stage25DCard
            variant="plinth"
            accentColor={isSelected ? PRIMARY : cardAccent}
            isSelected={isSelected}
            disableSelfTilt
            onClick={() => onSelectExhibit?.(id)}
            plinthFooter={
              <span
                className="text-xs font-mono font-bold uppercase tracking-[0.2em]"
                style={{ color: isSelected ? PRIMARY : cardAccent }}
              >
                {item.tag || yearLabel}
              </span>
            }
          >
            {showPhoto ? (
              <div
                className="relative h-48 w-full overflow-hidden border-b"
                style={{
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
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
                      "linear-gradient(180deg, rgba(14,18,17,0.06) 45%, rgba(14,18,17,0.78) 100%)",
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
                    {item.category || "Honor"}
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold border"
                    style={{
                      background: "color-mix(in srgb, var(--aac-burgundy) 22%, var(--aac-surface))",
                      borderColor: "var(--aac-burgundy)",
                      color: "var(--aac-text-primary)",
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
                  background: "linear-gradient(155deg, var(--aac-paper, #F7EFE0) 0%, var(--aac-paper-alt, #FAF4E8) 100%)",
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
                    <FaAward className="text-xs" />
                    {item.category || "Recognition"}
                  </span>
                  <span className="text-xs font-mono font-bold" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>
                    {yearLabel}
                  </span>
                </div>
                <div className="font-serif font-extrabold text-lg leading-snug line-clamp-3">
                  {title}
                </div>
                <div className="flex items-center justify-between text-xs font-mono font-semibold" style={{ color: "var(--aac-paper-muted, #6C6355)" }}>
                  <span className="truncate">{item.registry || "AAC Hall Archive"}</span>
                  <FaTrophy className="text-sm shrink-0" style={{ color: "var(--aac-primary)" }} />
                </div>
              </div>
            )}

            <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
              <div className="space-y-1.5">
                <h3
                  className="font-sans font-extrabold text-lg leading-snug line-clamp-2 transition-colors"
                  style={{
                    color: isSelected ? PRIMARY : "var(--aac-text-primary)",
                  }}
                >
                  {title}
                </h3>
                {item.registry && (
                  <div className="text-xs font-mono font-bold truncate" style={{ color: "var(--aac-teal)" }}>
                    {item.registry}
                  </div>
                )}
                <p
                  className="text-sm font-medium font-sans line-clamp-2 leading-relaxed pt-0.5"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {cleanTitle(item.desc || item.description)}
                </p>
              </div>

              <div
                className="pt-2.5 border-t flex items-center justify-between text-xs font-mono font-bold"
                style={{ borderColor: "var(--aac-border)" }}
              >
                <span style={{ color: isSelected ? PRIMARY : cardAccent }}>
                  {isSelected ? "Inspecting Exhibit" : "Inspect Exhibit →"}
                </span>
                {item.link && (
                  <span
                    className="inline-flex items-center gap-1 text-xs font-semibold"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <FaExternalLinkAlt className="text-xs" />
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
