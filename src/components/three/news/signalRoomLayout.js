// Pure geometry & layout helpers for the AAC Signal Room (/News) 3D space.
// Arranges editorial publication displays along a compact, curved segmented
// media wall grouped by real article categories, scaling wall radius cleanly
// to the live dispatch count so small and large archives both frame prominently.

import { resolveArchiveItemId } from "@/components/archive/useArchiveSelection";

export const SIGNAL_ROOM_OVERVIEW_CAMERA = {
  position: [0, 3.85, 7.2],
  lookAt: [0, 2.35, -3.8],
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function extractNewsId(item, idx = 0) {
  return resolveArchiveItemId(item, idx, "news");
}

export function extractNewsCategory(item) {
  const raw =
    item?.categories ||
    item?.category ||
    item?.tag ||
    "ANNOUNCEMENT";

  const first = Array.isArray(raw) ? raw[0] : String(raw).split(",")[0];
  const cleaned = String(first || "ANNOUNCEMENT").trim();
  if (!cleaned) return "Announcement";

  return cleaned
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function extractNewsTimestamp(item) {
  const raw = item?.publishedAt || item?.date || item?.createdAt || null;
  if (!raw) return 0;
  const parsed = new Date(raw).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function extractNewsYearMonth(item) {
  const raw = item?.publishedAt || item?.date || item?.createdAt || null;
  if (!raw) return { year: null, month: null, monthLabel: null };
  const dateObj = new Date(raw);
  if (Number.isNaN(dateObj.getTime())) {
    return { year: null, month: null, monthLabel: null };
  }
  const year = String(dateObj.getUTCFullYear());
  const monthIdx = dateObj.getUTCMonth();
  return {
    year,
    month: String(monthIdx + 1).padStart(2, "0"),
    monthLabel: MONTH_LABELS[monthIdx] || null,
  };
}

export function formatNewsDate(item) {
  const raw = item?.publishedAt || item?.date || item?.createdAt || null;
  if (!raw) return "Archive Release";
  const dateObj = new Date(raw);
  if (Number.isNaN(dateObj.getTime())) return String(raw);
  return dateObj.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Builds curved Media Wall coordinates grouped strictly by real article categories.
 */
export function buildSignalRoomLayout(newsItems = []) {
  const list = Array.isArray(newsItems) ? newsItems : [];
  if (list.length === 0) {
    return {
      wallRadius: 7.5,
      arcHalfSpan: 0.72,
      consoleZ: 0.8,
      overviewCamera: SIGNAL_ROOM_OVERVIEW_CAMERA,
      categories: [],
      items: [],
      chronologicalLinks: [],
    };
  }

  const byCategory = new Map();
  list.forEach((rawItem, originalIdx) => {
    const id = extractNewsId(rawItem, originalIdx);
    const category = extractNewsCategory(rawItem);
    const timestamp = extractNewsTimestamp(rawItem);
    const { year, month, monthLabel } = extractNewsYearMonth(rawItem);
    const normalized = {
      id,
      originalIdx,
      category,
      timestamp,
      year,
      month,
      monthLabel,
      formattedDate: formatNewsDate(rawItem),
      raw: rawItem,
    };
    if (!byCategory.has(category)) byCategory.set(category, []);
    byCategory.get(category).push(normalized);
  });

  for (const arr of byCategory.values()) {
    arr.sort((a, b) => b.timestamp - a.timestamp || a.originalIdx - b.originalIdx);
  }

  const categoryNames = Array.from(byCategory.keys());
  const totalCount = list.length;

  // Keep studio intimate for 3-6 articles and gracefully expand for larger archives
  const wallRadius = Math.max(7.2, Math.min(13.2, 6.4 + totalCount * 0.34));
  const arcHalfSpan = Math.min(
    Math.PI * 0.45,
    Math.max(0.62, totalCount * 0.13 + (categoryNames.length - 1) * 0.11)
  );
  const totalSpan = arcHalfSpan * 2;

  const dividerGap = categoryNames.length > 1 ? 0.14 : 0;
  const availableAngle = Math.max(
    0.5,
    totalSpan - dividerGap * Math.max(0, categoryNames.length - 1)
  );

  // Overview camera zooms comfortably inside the curved Signal Room so headlines and covers are easy to read
  const overviewCamZ = Math.max(3.2, wallRadius * 0.42);
  const overviewCamera = {
    position: [0.15, 2.55, overviewCamZ],
    lookAt: [0, 2.4, -wallRadius * 0.7],
  };

  const consoleZ = 0.65;
  const categories = [];
  const positionedItems = [];

  let cursorAngle = -arcHalfSpan;

  categoryNames.forEach((catName, catIdx) => {
    const catItems = byCategory.get(catName);
    const weight = catItems.length / Math.max(1, totalCount);
    const sectorAngle = Math.max(0.36, availableAngle * weight);
    const sectorStart = cursorAngle;
    const sectorEnd = sectorStart + sectorAngle;
    const midAngle = (sectorStart + sectorEnd) * 0.5;

    const useTwoRows = catItems.length > 2 || totalCount > 7;
    const cols = useTwoRows ? Math.ceil(catItems.length / 2) : catItems.length;

    const wallCenterX = Math.sin(midAngle) * wallRadius;
    const wallCenterZ = -Math.cos(midAngle) * wallRadius;

    const catCamDist = Math.max(3.6, wallRadius * 0.54);
    const catCamera = {
      position: [
        wallCenterX - Math.sin(midAngle) * catCamDist,
        2.95,
        wallCenterZ + Math.cos(midAngle) * catCamDist,
      ],
      lookAt: [wallCenterX, 2.45, wallCenterZ],
    };

    categories.push({
      id: catName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      label: catName,
      count: catItems.length,
      startAngle: sectorStart,
      endAngle: sectorEnd,
      midAngle,
      signPosition: [
        Math.sin(midAngle) * (wallRadius - 0.1),
        4.65,
        -Math.cos(midAngle) * (wallRadius - 0.1),
      ],
      signRotationY: -midAngle,
      dividerAngleAfter:
        catIdx < categoryNames.length - 1 ? sectorEnd + dividerGap * 0.5 : null,
      camera: catCamera,
    });

    catItems.forEach((entry, idxInCat) => {
      const col = useTwoRows ? Math.floor(idxInCat / 2) : idxInCat;
      const row = useTwoRows ? idxInCat % 2 : 0;

      const colFraction = cols === 1 ? 0.5 : (col + 0.5) / cols;
      const theta = sectorStart + sectorAngle * colFraction;

      const r = wallRadius - 0.45 - (row === 1 ? 0.15 : 0);
      const x = Math.sin(theta) * r;
      const z = -Math.cos(theta) * r;
      const y = useTwoRows ? (row === 0 ? 3.55 : 1.58) : 2.55;

      const facingX = -Math.sin(theta);
      const facingZ = Math.cos(theta);

      const focusDist = 2.45;
      const camPos = [
        x + facingX * focusDist,
        y + 0.06,
        z + facingZ * focusDist,
      ];

      positionedItems.push({
        ...entry,
        catIdx,
        position: [x, y, z],
        rotation: [0, -theta, 0],
        theta,
        row,
        focusCamera: {
          position: camPos,
          lookAt: [x, y, z],
        },
      });
    });

    cursorAngle = sectorEnd + dividerGap;
  });

  const datedItems = positionedItems
    .filter((item) => item.timestamp > 0)
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp);

  const chronologicalLinks = [];
  for (let i = 0; i < datedItems.length - 1; i += 1) {
    const from = datedItems[i];
    const to = datedItems[i + 1];
    chronologicalLinks.push({
      id: `${from.id}__${to.id}`,
      fromId: from.id,
      toId: to.id,
      fromPos: from.position,
      toPos: to.position,
    });
  }

  return {
    wallRadius,
    arcHalfSpan,
    consoleZ,
    overviewCamera,
    categories,
    items: positionedItems,
    chronologicalLinks,
  };
}
