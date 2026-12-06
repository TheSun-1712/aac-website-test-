// Pure metadata, category, and date helpers for AAC News (zero Three.js weight).

import { resolveArchiveItemId } from "@/components/archive/useArchiveSelection";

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
  const raw = item?.categories || item?.category || item?.tag || "ANNOUNCEMENT";
  const first = Array.isArray(raw) ? raw[0] : String(raw).split(",")[0];
  const cleaned = String(first || "ANNOUNCEMENT").trim();
  if (!cleaned) return "Announcement";

  return cleaned
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function getNewsCategoryId(item) {
  return extractNewsCategory(item).toLowerCase().replace(/[^a-z0-9]+/g, "-");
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

export function buildNewsCategoryStats(newsItems = []) {
  const counts = new Map();
  (Array.isArray(newsItems) ? newsItems : []).forEach((item) => {
    const label = extractNewsCategory(item);
    const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    if (!counts.has(id)) {
      counts.set(id, { id, label, count: 0 });
    }
    counts.get(id).count += 1;
  });
  return Array.from(counts.values());
}
