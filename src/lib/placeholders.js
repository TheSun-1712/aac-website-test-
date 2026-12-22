// src/lib/placeholders.js - Resilient image resolver and fallback pool for AAC sections

export const FALLBACK_POOLS = {
  events: [
    "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
    "/images/AAC2.png",
    "/images/pic.webp",
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
  ],
  news: [
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
    "/images/8.webp",
    "/images/AAC1.png",
    "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
  ],
  achievements: [
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
    "/images/AAC1.png",
    "/images/AAC3.png",
    "/images/grietlogo.png",
    "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
  ],
};

/**
 * Optimizes Cloudinary image URLs with automatic width, format, and quality sizing
 * so oversized 4K PNG/JPEG assets do not saturate RAM or GPU texture memory.
 */
export function optimizeImageUrl(imgUrl, width = 720) {
  if (!imgUrl || typeof imgUrl !== "string") return imgUrl;
  const trimmed = imgUrl.trim();
  const marker = "/image/upload/";
  const idx = trimmed.indexOf(marker);
  if (idx === -1 || !trimmed.includes("res.cloudinary.com")) {
    return trimmed;
  }
  const prefix = trimmed.slice(0, idx + marker.length);
  const rest = trimmed.slice(idx + marker.length);
  // Skip if a version or existing transformation is already present cleanly
  if (/^(v\d+\/)/.test(rest)) {
    return `${prefix}w_${width},c_limit,q_auto,f_auto/${rest}`;
  }
  return trimmed;
}

/**
 * Returns a guaranteed valid image URL, falling back to thematic pools if missing.
 */
export function resolveItemImage(imgUrl, category = "events", index = 0) {
  if (
    imgUrl &&
    typeof imgUrl === "string" &&
    imgUrl.trim() !== "" &&
    !imgUrl.includes("undefined") &&
    !imgUrl.includes("null")
  ) {
    return optimizeImageUrl(imgUrl);
  }

  const pool = FALLBACK_POOLS[category] || FALLBACK_POOLS.events;
  return pool[Math.abs(index) % pool.length];
}

