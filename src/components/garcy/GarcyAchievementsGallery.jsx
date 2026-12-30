import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import AchievementsRoom3D from "@/components/achievements-gallery/AchievementsRoom3D";
import AchievementsWall2D from "@/components/achievements-gallery/AchievementsWall2D";
import AchievementLightbox2D from "@/components/achievements-gallery/AchievementLightbox2D";
import ScribbleSlashTransition from "@/components/achievements-gallery/ScribbleSlashTransition";
import {
  classifyAchievementWing,
  extractAchievementYear,
  resolveAchievementImage,
  useGalleryTheme,
} from "@/components/achievements-gallery/galleryTheme";

function getAchievementId(item, idx) {
  return String(item?.id || item?._id || item?.slug || `ach-${idx}`);
}

function cleanAchievementTitle(text) {
  if (!text || typeof text !== "string") return "Achievement";
  return text.replace(/Nidaar\s+Price\s+Winners/gi, "Nidaar Prize Winners");
}

/**
 * GarcyAchievementsGallery
 * Year-first two-tier interactive scribble explorer gallery:
 * - Tier 1: 3D Years Hall showing each milestone year as an interactive framed portal
 * - Tier 2: Selected Year Gallery (3D Hall or 2D Staggered Horizontal Wall) with Scribble Slash transitions
 * - Tier 3: 2D Framed Lightbox with SVG ink-ripple transitions, side metadata & idle scribble figure
 */
export default function GarcyAchievementsGallery({ items = [] }) {
  const router = useRouter();
  const theme = useGalleryTheme();

  const [viewLevel, setViewLevel] = useState("years"); // "years" | "year-2d"
  const [selectedYear, setSelectedYear] = useState(null);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [slashActive, setSlashActive] = useState(false);
  const pendingTransitionRef = useRef(null);

  // Normalize all items with year, wing, image & cleaned title
  const normalizedItems = useMemo(() => {
    return items.map((item, idx) => ({
      id: getAchievementId(item, idx),
      title: cleanAchievementTitle(item.title || "Achievement"),
      image: resolveAchievementImage(item),
      yearLabel: extractAchievementYear(item),
      wing: classifyAchievementWing(item),
      raw: item,
    }));
  }, [items]);

  // Full normalized pool (no menu wing filter)
  const wingFilteredItems = normalizedItems;

  // Group achievements year-wise (newest first, Heritage last)
  const yearGroups = useMemo(() => {
    const map = new Map();
    wingFilteredItems.forEach((it) => {
      if (!map.has(it.yearLabel)) {
        map.set(it.yearLabel, []);
      }
      map.get(it.yearLabel).push(it);
    });

    const sortedYears = Array.from(map.keys()).sort((a, b) => {
      if (a === "Heritage") return 1;
      if (b === "Heritage") return -1;
      return Number(b) - Number(a);
    });

    return sortedYears.map((yr) => {
      const entries = map.get(yr) || [];
      const lead =
        entries.find((e) => e.image && !/\/images\/(aac|logo|pic)/i.test(e.image)) ||
        entries[0];
      return {
        id: `year-${yr}`,
        year: yr,
        title: yr,
        image: lead?.image || "/images/pic.webp",
        countLabel: "",
        entries,
      };
    });
  }, [wingFilteredItems]);

  const availableYears = useMemo(() => yearGroups.map((g) => g.year), [yearGroups]);

  // Items currently inside the active selected Year gallery
  const activeYearGroup = useMemo(
    () => yearGroups.find((g) => g.year === selectedYear) || yearGroups[0] || null,
    [yearGroups, selectedYear]
  );

  const activeYearExhibits = useMemo(
    () =>
      (activeYearGroup?.entries || []).map((entry) => ({
        id: entry.id,
        title: entry.title,
        image: entry.image,
        countLabel: entry.raw?.category || entry.wing.toUpperCase(),
        yearLabel: entry.yearLabel,
        raw: entry.raw,
      })),
    [activeYearGroup]
  );

  // Sync deep-linked ?year= / ?id= query params on mount
  useEffect(() => {
    if (!router.isReady) return;
    const qYear = typeof router.query.year === "string" ? router.query.year : null;
    const qId = typeof router.query.id === "string" ? router.query.id : null;

    if (qId) {
      const match = normalizedItems.find((it) => it.id === qId);
      if (match) {
        setSelectedYear(match.yearLabel);
        setViewLevel("year-2d");
        const grp = yearGroups.find((g) => g.year === match.yearLabel);
        const foundIdx = grp ? grp.entries.findIndex((e) => e.id === qId) : 0;
        setLightboxIdx(foundIdx >= 0 ? foundIdx : 0);
        return;
      }
    }

    if (qYear && availableYears.includes(qYear)) {
      setSelectedYear(qYear);
      setViewLevel("year-2d");
    }
  }, [router.isReady]); // eslint-disable-line react-hooks/exhaustive-deps

  const runWithScribbleTransition = useCallback((fn) => {
    if (slashActive) {
      fn();
      return;
    }
    pendingTransitionRef.current = fn;
    setSlashActive(true);
  }, [slashActive]);

  const enterYearGallery = useCallback(
    (yearStr) => {
      runWithScribbleTransition(() => {
        setSelectedYear(yearStr);
        setViewLevel("year-2d");
        setLightboxIdx(null);
        router.replace({ pathname: router.pathname, query: { year: yearStr } }, undefined, { shallow: true });
      });
    },
    [runWithScribbleTransition, router]
  );

  const returnToYearsHall = useCallback(() => {
    runWithScribbleTransition(() => {
      setViewLevel("years");
      setLightboxIdx(null);
      router.replace({ pathname: router.pathname }, undefined, { shallow: true });
    });
  }, [runWithScribbleTransition, router]);

  // Step-back ESC hierarchy: Detailed Lightbox -> 2D Wall -> 3D Years Hall
  useEffect(() => {
    if (lightboxIdx !== null || viewLevel !== "year-2d") return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        returnToYearsHall();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, viewLevel, returnToYearsHall]);

  const openExhibitLightbox = useCallback(
    (item, idx) => {
      runWithScribbleTransition(() => {
        setLightboxIdx(idx);
        if (item?.id) {
          router.replace(
            {
              pathname: router.pathname,
              query: { ...(selectedYear ? { year: selectedYear } : {}), id: item.id },
            },
            undefined,
            { shallow: true }
          );
        }
      });
    },
    [runWithScribbleTransition, router, selectedYear]
  );

  // Inside Lightbox, step directly between exhibits so the SVG liquid-ink morph plays cleanly
  const stepExhibitLightbox = useCallback(
    (nextIdx) => {
      const item = activeYearExhibits[nextIdx];
      setLightboxIdx(nextIdx);
      if (item?.id) {
        router.replace(
          {
            pathname: router.pathname,
            query: { ...(selectedYear ? { year: selectedYear } : {}), id: item.id },
          },
          undefined,
          { shallow: true }
        );
      }
    },
    [activeYearExhibits, router, selectedYear]
  );

  const closeExhibitLightbox = useCallback(() => {
    setLightboxIdx(null);
    router.replace(
      {
        pathname: router.pathname,
        ...(selectedYear && viewLevel !== "years" ? { query: { year: selectedYear } } : {}),
      },
      undefined,
      { shallow: true }
    );
  }, [router, selectedYear, viewLevel]);

  const mainWallParagraphs = useMemo(
    () => [
      "Welcome to the Advanced Academic Center Honours Hall. Walk toward any framed Year wing or click directly to enter that cohort's milestone gallery.",
      "Across national hackathons, AICTE Vishwakarma awards, published Indian patents, and ISRO NRSC alliances, each year room preserves every verified AAC milestone.",
      "Use your arrow keys or click the floor hotspots to explore, and press Enter on any circle to inspect enlarged photography and full project notes.",
    ],
    []
  );

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{ background: theme.pageBg, color: theme.textPrimary }}
    >
      {/* TIER 1: 3D YEARS HALL */}
      {viewLevel === "years" && (
        <AchievementsRoom3D
          mode="years"
          exhibits={yearGroups.map((g) => ({
            id: g.id,
            title: g.title,
            image: g.image,
            countLabel: "",
            year: g.year,
          }))}
          wallTitle="AAC Achievements"
          wallEyebrow="Years Gallery"
          wallParagraphs={mainWallParagraphs}
          theme={theme}
          paused={slashActive}
          onInspectExhibit={(yearPortal) => {
            if (yearPortal?.year) {
              enterYearGallery(yearPortal.year);
            }
          }}
        />
      )}

      {/* TIER 2: SELECTED YEAR 2D STAGGERED HORIZONTAL WALL */}
      {viewLevel === "year-2d" && (
        <AchievementsWall2D
          yearLabel={activeYearGroup?.year || selectedYear || "Archive"}
          exhibits={activeYearExhibits}
          availableYears={availableYears}
          theme={theme}
          paused={lightboxIdx !== null || slashActive}
          onInspectExhibit={(item, idx) => openExhibitLightbox(item, idx)}
          onSelectYear={(yr) => enterYearGallery(yr)}
          onBackToYears={returnToYearsHall}
        />
      )}

      {/* TIER 3: ZOOMED 2D FRAMED LIGHTBOX WITH LIQUID-INK MORPH */}
      {lightboxIdx !== null && activeYearExhibits.length > 0 && (
        <AchievementLightbox2D
          exhibits={activeYearExhibits}
          activeIdx={lightboxIdx}
          theme={theme}
          onChangeIdx={stepExhibitLightbox}
          onClose={closeExhibitLightbox}
        />
      )}

      {/* CHAOTIC INK-LINE SLASH TRANSITION BETWEEN HALLS / WALLS */}
      <ScribbleSlashTransition
        active={slashActive}
        inkColor={theme.inkColor}
        backdropTint={theme.slashBg}
        onMidpoint={() => {
          const fn = pendingTransitionRef.current;
          pendingTransitionRef.current = null;
          fn?.();
        }}
        onComplete={() => setSlashActive(false)}
      />
    </div>
  );
}
