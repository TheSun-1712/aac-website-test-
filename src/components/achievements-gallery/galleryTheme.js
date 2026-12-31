import { useState, useEffect } from "react";

/**
 * Syncs the Achievements Gallery cleanly with the global Light/Dark Theme Switcher:
 * - Light mode: Gallery plaster white (#EAEBEE walls, #111114 black frames & black ink scribbles)
 * - Dark mode: Obsidian & Lilac (#0B0911 walls, #C8A2FF highlights & #EFE9FF pale-lilac ink scribbles)
 */
export function useGalleryTheme() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const sync = () => {
      if (typeof document === "undefined") return;
      setIsDark(document.documentElement.dataset.theme !== "light");
    };
    sync();
    window.addEventListener("aac:theme-change", sync);
    return () => window.removeEventListener("aac:theme-change", sync);
  }, []);

  if (!isDark) {
    return {
      isDark: false,
      pageBg: "#DFDFE2",
      wallFront: "#EBEBED",
      wallBack: "#C5C6CA",
      wallSide: "linear-gradient(90deg, #BFC1C5 0%, #D9DADF 55%, #EBEBED 100%)",
      wallSideRight: "linear-gradient(270deg, #BFC1C5 0%, #D9DADF 55%, #EBEBED 100%)",
      ceilingBg: "#C7C8CC",
      skylightPane: "#F8F8FA",
      skylightBorder: "#141417",
      trackFixture: "#141417",
      floorBg: "linear-gradient(180deg, #CDCFD3 0%, #E7E8EB 38%, #F6F6F8 100%)",
      floorSheen: "linear-gradient(90deg, rgba(255,255,255,0) 20%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 80%)",
      frameOuter: "#1A1A1E",
      frameBevel: "linear-gradient(145deg, #2C2D33 0%, #141418 48%, #0C0C0F 100%)",
      frameInnerMat: "#FAFAFB",
      frameInnerBorder: "#D0D2D8",
      frameShadow: "0 18px 42px rgba(0, 0, 0, 0.22), 0 4px 12px rgba(0, 0, 0, 0.14)",
      placardBg: "rgba(255, 255, 255, 0.88)",
      placardBorder: "rgba(17, 17, 20, 0.16)",
      stanchionColor: "#141417",
      hotspotBorder: "#161619",
      hotspotActiveBorder: "#6D28D9",
      hotspotActiveBg: "rgba(109, 40, 217, 0.08)",
      inkColor: "#111114",
      inkSecondary: "#2F3036",
      inkShadow: "rgba(0, 0, 0, 0.2)",
      footprintColor: "rgba(17, 17, 20, 0.22)",
      textPrimary: "#141417",
      textSecondary: "#4B4E56",
      accent: "#4A148C",
      hudBg: "rgba(255, 255, 255, 0.72)",
      hudBorder: "rgba(17, 17, 20, 0.22)",
      lightboxBg: "radial-gradient(circle at 50% 40%, #ECECEE 0%, #D9DADE 100%)",
      grainOpacity: 0.04,
      slashBg: "rgba(235, 235, 238, 0.25)",
    };
  }

  return {
    isDark: true,
    pageBg: "#07060B",
    wallFront: "#120F1B",
    wallBack: "#0C0A14",
    wallSide: "linear-gradient(90deg, #090710 0%, #110E1B 58%, #181326 100%)",
    wallSideRight: "linear-gradient(270deg, #090710 0%, #110E1B 58%, #181326 100%)",
    ceilingBg: "#09070F",
    skylightPane: "#221B35",
    skylightBorder: "#C8A2FF",
    trackFixture: "#C8A2FF",
    floorBg: "linear-gradient(180deg, #08070D 0%, #110D1B 42%, #191328 100%)",
    floorSheen: "linear-gradient(90deg, rgba(200,162,255,0) 20%, rgba(200,162,255,0.16) 50%, rgba(200,162,255,0) 80%)",
    frameOuter: "#141020",
    frameBevel: "linear-gradient(145deg, #28203B 0%, #141020 52%, #09070F 100%)",
    frameInnerMat: "#171322",
    frameInnerBorder: "rgba(200, 162, 255, 0.36)",
    frameShadow: "0 24px 52px rgba(0, 0, 0, 0.72), 0 0 24px rgba(200, 162, 255, 0.1)",
    placardBg: "rgba(18, 15, 27, 0.9)",
    placardBorder: "rgba(200, 162, 255, 0.28)",
    stanchionColor: "#2C243D",
    hotspotBorder: "rgba(200, 162, 255, 0.55)",
    hotspotActiveBorder: "#C8A2FF",
    hotspotActiveBg: "rgba(200, 162, 255, 0.16)",
    inkColor: "#F2EBFF",
    inkSecondary: "#C8A2FF",
    inkShadow: "rgba(200, 162, 255, 0.24)",
    footprintColor: "rgba(200, 162, 255, 0.3)",
    textPrimary: "#F4F0FA",
    textSecondary: "#B4A9CD",
    accent: "#C8A2FF",
    hudBg: "rgba(15, 13, 22, 0.84)",
    hudBorder: "rgba(200, 162, 255, 0.35)",
    lightboxBg: "radial-gradient(circle at 50% 40%, #151120 0%, #07060B 100%)",
    grainOpacity: 0.06,
    slashBg: "rgba(7, 6, 11, 0.32)",
  };
}

/**
 * Normalizes an achievement's year group label cleanly across static and DB schemas.
 */
export function extractAchievementYear(item) {
  const candidates = [
    item?.date,
    item?.year,
    item?.publishedAt,
    item?.createdAt,
  ];
  for (const val of candidates) {
    if (!val) continue;
    const match = String(val).match(/\b(20\d\d|19\d\d)\b/);
    if (match) return match[1];
  }
  return "Heritage";
}

export function classifyAchievementWing(item) {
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

export function resolveAchievementImage(item) {
  if (!item) return "/images/pic.webp";
  let candidate = item.image || item.mainImageUrl || item.mainImage || "";
  if (!candidate && item.images) {
    let imgs = item.images;
    if (typeof imgs === "string" && imgs.trim().startsWith("[")) {
      try {
        imgs = JSON.parse(imgs);
      } catch (e) {}
    }
    if (Array.isArray(imgs)) {
      candidate = imgs.find((u) => typeof u === "string" && u.trim()) || "";
    }
  }
  return candidate || "/images/pic.webp";
}

export function formatAchievementDisplayDate(raw) {
  if (!raw) return "";
  const str = String(raw);
  if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
    }
  }
  return str;
}
