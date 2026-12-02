import { AAC_3D_PALETTE } from "../AACThreeStage";

export const OBSERVATORY_CORE_ORIGIN = [0, 0, 2.0];

export const OBSERVATORY_OVERVIEW_CAMERA = {
  position: [0, 5.0, 9.2],
  lookAt: [0, 1.45, -5.2],
};

export function extractResearchId(item, idx = 0) {
  return String(item?.id || item?._id || item?.slug || `research-${idx}`);
}

export function extractResearchDomain(item) {
  return String(item?.category || item?.domain || "Interdisciplinary Research").trim();
}

export function extractResearchYear(item) {
  const m = String(item?.date || item?.year || item?.publishedAt || "").match(/\b(20\d\d|19\d\d)\b/);
  return m ? m[1] : String(item?.date || item?.year || "Active");
}

const GENERIC_VENUES = new Set([
  "",
  "griet",
  "aac",
  "advanced academic center",
  "griet campus, hyderabad",
  "aac labs",
]);

/**
 * Computes fixed spatial domain cluster platforms, non-overlapping document exhibit placements,
 * and strictly verified knowledge connections based on actual item metadata.
 */
export function buildObservatoryLayout(items = []) {
  const domainGroups = new Map();

  items.forEach((item, idx) => {
    const domain = extractResearchDomain(item);
    if (!domainGroups.has(domain)) {
      domainGroups.set(domain, []);
    }
    domainGroups.get(domain).push({
      id: extractResearchId(item, idx),
      item,
      domain,
    });
  });

  const domains = Array.from(domainGroups.keys());
  const domainCount = Math.max(domains.length, 1);

  // Fan domain clusters across front observatory arc (-56° .. +56°) so all are visible from overview
  const minArc = domainCount === 1 ? 0 : -56;
  const maxArc = domainCount === 1 ? 0 : 56;
  const span = maxArc - minArc;

  const clusters = [];
  const placements = [];
  const domainCameraMap = {};

  domains.forEach((domainName, dIdx) => {
    const angleDeg = domainCount === 1 ? 0 : minArc + (dIdx / (domainCount - 1)) * span;
    const theta = (angleDeg * Math.PI) / 180;
    const dirX = Math.sin(theta);
    const dirZ = -Math.cos(theta);
    const perpX = Math.cos(theta);
    const perpZ = Math.sin(theta);

    const clusterDist = 8.8 + (dIdx % 2 === 1 && domainCount > 3 ? 1.1 : 0);
    const cx = OBSERVATORY_CORE_ORIGIN[0] + dirX * clusterDist;
    const cz = OBSERVATORY_CORE_ORIGIN[2] + dirZ * clusterDist;

    const clusterEntries = domainGroups.get(domainName) || [];
    const platformRadius = Math.max(2.5, 2.2 + Math.ceil(clusterEntries.length / 2) * 0.5);

    clusters.push({
      domain: domainName,
      angleDeg,
      position: [cx, 0, cz],
      platformRadius,
      count: clusterEntries.length,
      accent: dIdx % 2 === 0 ? AAC_3D_PALETTE.jade : AAC_3D_PALETTE.patina,
    });

    domainCameraMap[domainName] = {
      position: [
        cx - dirX * 4.4 + perpX * 0.8,
        4.1,
        cz - dirZ * 4.4 + perpZ * 0.8,
      ],
      lookAt: [cx, 1.45, cz],
    };

    clusterEntries.forEach((entry, localIdx) => {
      const cols = Math.min(clusterEntries.length, 2);
      const row = Math.floor(localIdx / 2);
      const col = localIdx % 2;
      const itemsInRow = localIdx + 1 < clusterEntries.length || col === 1 ? cols : 1;

      const lateral = itemsInRow === 2 ? (col === 0 ? -1.45 : 1.45) : 0;
      const forward = (row - Math.floor((clusterEntries.length - 1) / 2) * 0.45) * 2.15;

      const ex = cx + perpX * lateral + dirX * forward;
      const ez = cz + perpZ * lateral + dirZ * forward;

      // Angle artefact cleanly toward observatory viewer approach
      const faceX = OBSERVATORY_CORE_ORIGIN[0] - dirX * 2.5 - ex;
      const faceZ = OBSERVATORY_CORE_ORIGIN[2] - dirZ * 2.5 - ez;
      const yaw = Math.atan2(faceX, faceZ);

      const camDist = 2.35;
      placements.push({
        id: entry.id,
        item: entry.item,
        domain: domainName,
        position: [ex, 0.16, ez],
        rotationY: yaw,
        cameraPosition: [ex + Math.sin(yaw) * camDist, 2.05, ez + Math.cos(yaw) * camDist],
        cameraLookAt: [ex, 1.52, ez],
      });
    });
  });

  // Build strictly verified metadata relationships (no superficial keyword similarity)
  const connections = [];
  const seenPairs = new Set();

  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      const a = placements[i];
      const b = placements[j];
      let reason = null;

      // 1. Explicit relatedIds / relatedSlugs array on record
      const aRel = Array.isArray(a.item?.relatedIds) ? a.item.relatedIds.map(String) : [];
      const bRel = Array.isArray(b.item?.relatedIds) ? b.item.relatedIds.map(String) : [];
      if (aRel.includes(b.id) || bRel.includes(a.id)) {
        reason = "Explicitly Linked Study";
      }

      // 2. Shared non-generic venue / journal / laboratory
      const aVenue = String(a.item?.venue || a.item?.publication || "").trim().toLowerCase();
      const bVenue = String(b.item?.venue || b.item?.publication || "").trim().toLowerCase();
      if (!reason && aVenue && aVenue === bVenue && !GENERIC_VENUES.has(aVenue)) {
        reason = `Shared Venue (${a.item?.venue || a.item?.publication})`;
      }

      // 3. Shared specific non-generic portal pathway (e.g., both filed at /Patents)
      const aPath = String(a.item?.path || "").trim();
      const bPath = String(b.item?.path || "").trim();
      if (
        !reason &&
        aPath &&
        aPath === bPath &&
        (aPath === "/Patents" || aPath === "/Publications")
      ) {
        reason = aPath === "/Patents" ? "Shared Patent Portfolio" : "Peer-Reviewed Track";
      }

      // 4. Shared explicit research domain cluster
      if (!reason && a.domain === b.domain) {
        reason = `Same Domain (${a.domain})`;
      }

      if (reason) {
        const key = `${a.id}::${b.id}`;
        if (!seenPairs.has(key)) {
          seenPairs.add(key);
          connections.push({
            id: key,
            fromId: a.id,
            toId: b.id,
            fromPos: [a.position[0], a.position[1] + 0.55, a.position[2]],
            toPos: [b.position[0], b.position[1] + 0.55, b.position[2]],
            reason,
            crossDomain: a.domain !== b.domain,
          });
        }
      }
    }
  }

  return { clusters, placements, domainCameraMap, connections };
}
