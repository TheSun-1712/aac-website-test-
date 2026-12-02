import { AAC_3D_PALETTE } from "../AACThreeStage";

/**
 * Four symmetrical AAC exhibition wings arranged along a gentle panoramic arc
 * (-50 deg .. +50 deg) so every wing bay and exhibit photo stand is visible
 * and clearly readable from the wide entrance perspective.
 */
export const EXHIBITION_WINGS = [
  {
    id: "institutional",
    code: "WING 01",
    title: "Institutional Recognition",
    shortLabel: "Institutional",
    angleDeg: -50,
    accent: AAC_3D_PALETTE.antiqueGold,
    description: "National honors, AICTE distinctions & civic awards",
  },
  {
    id: "competition",
    code: "WING 02",
    title: "Competition Awards",
    shortLabel: "Competitions",
    angleDeg: -17,
    accent: AAC_3D_PALETTE.copper,
    description: "Hackathon podiums & national championship wins",
  },
  {
    id: "research",
    code: "WING 03",
    title: "Research Recognition",
    shortLabel: "Research & IP",
    angleDeg: 17,
    accent: AAC_3D_PALETTE.jade,
    description: "Published Indian patents & peer-reviewed papers",
  },
  {
    id: "collaborations",
    code: "WING 04",
    title: "Strategic Collaborations",
    shortLabel: "Collaborations",
    angleDeg: 50,
    accent: AAC_3D_PALETTE.burgundy,
    description: "Official R&D Memoranda of Understanding & alliances",
  },
];

export const ROTUNDA_ORIGIN = [0, 0, 2.0];

export const OVERVIEW_CAMERA = {
  position: [0, 4.9, 9.4],
  lookAt: [0, 1.55, -5.2],
};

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

export function determineExhibitArchetype(item) {
  const raw = `${item?.type || ""} ${item?.category || ""} ${item?.title || ""}`.toLowerCase();
  if (raw.includes("patent")) return "patent";
  if (raw.includes("mou") || raw.includes("alliance") || raw.includes("collab")) return "mou";
  if (raw.includes("award") || raw.includes("vishwakarma") || raw.includes("champion") || raw.includes("hackathon")) {
    return "trophy";
  }
  if (raw.includes("publication") || raw.includes("certificate") || raw.includes("scopus")) {
    return "certificate";
  }
  return "general";
}

export function extractExhibitId(item, idx) {
  return String(item?.id || item?._id || item?.slug || `ach-${idx}`);
}

export function extractExhibitYear(item) {
  const m = String(item?.date || item?.year || "").match(/\b(20\d\d)\b/);
  return m ? m[1] : item?.date || "AAC Archive";
}

/**
 * Computes unobstructed radial bay coordinates & zoom-in camera targets
 * across the four architectural wings.
 */
export function buildHallExhibitsLayout(items = []) {
  const grouped = {
    institutional: [],
    competition: [],
    research: [],
    collaborations: [],
  };

  items.forEach((item, idx) => {
    const wingId = classifyAchievementWing(item);
    grouped[wingId].push({ item, rawIdx: idx, id: extractExhibitId(item, idx) });
  });

  const placements = [];
  const wingCameraMap = {};

  EXHIBITION_WINGS.forEach((wing, wIdx) => {
    const theta = (wing.angleDeg * Math.PI) / 180;
    const dirX = Math.sin(theta);
    const dirZ = -Math.cos(theta);
    const perpX = Math.cos(theta);
    const perpZ = Math.sin(theta);

    const bayDist = 9.0 + (wIdx === 0 || wIdx === 3 ? 0.5 : 0);
    const wingCenter = [
      ROTUNDA_ORIGIN[0] + dirX * bayDist,
      0,
      ROTUNDA_ORIGIN[2] + dirZ * bayDist,
    ];

    // Wing camera frames the bay up-close from the rotunda aisle
    wingCameraMap[wing.id] = {
      position: [
        wingCenter[0] - dirX * 4.4 + perpX * 0.6,
        3.9,
        wingCenter[2] - dirZ * 4.4 + perpZ * 0.6,
      ],
      lookAt: [wingCenter[0], 1.55, wingCenter[2]],
    };

    const wingItems = grouped[wing.id] || [];
    const count = wingItems.length;

    wingItems.forEach((entry, localIdx) => {
      const cols = Math.min(count, 2);
      const row = Math.floor(localIdx / 2);
      const col = localIdx % 2;
      const colCountInRow =
        localIdx + (localIdx % 2 === 0 && localIdx + 1 < count ? 2 : 1) > localIdx &&
        count - row * 2 >= 2
          ? 2
          : 1;

      const lateralOffset = colCountInRow === 2 ? (col === 0 ? -1.45 : 1.45) : 0;
      const forwardOffset = (row - Math.floor((count - 1) / 2) * 0.45) * 2.1;

      const posX = wingCenter[0] + perpX * lateralOffset + dirX * forwardOffset;
      const posZ = wingCenter[2] + perpZ * lateralOffset + dirZ * forwardOffset;

      // Face exhibits smoothly toward visitor standing at center approach
      const faceX = ROTUNDA_ORIGIN[0] - dirX * 2.4 - posX;
      const faceZ = ROTUNDA_ORIGIN[2] - dirZ * 2.4 - posZ;
      const yaw = Math.atan2(faceX, faceZ);

      // Focus camera zooms closely in front of the framed plaque & pedestal
      const camOffsetDist = 2.4;
      const camX = posX + Math.sin(yaw) * camOffsetDist;
      const camZ = posZ + Math.cos(yaw) * camOffsetDist;

      placements.push({
        id: entry.id,
        item: entry.item,
        wingId: wing.id,
        wingAccent: wing.accent,
        bayDist,
        archetype: determineExhibitArchetype(entry.item),
        position: [posX, 0.16, posZ],
        rotationY: yaw,
        cameraPosition: [camX, 2.05, camZ],
        cameraLookAt: [posX, 1.56, posZ],
      });
    });
  });

  return {
    placements,
    wingCameraMap,
    groupedCounts: Object.fromEntries(
      Object.entries(grouped).map(([k, v]) => [k, v.length])
    ),
  };
}
