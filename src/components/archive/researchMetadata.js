// Pure metadata helpers & strictly verified study connections for AAC Research.
// Zero Three.js dependency so 2.5D pages load cleanly with minimal JS weight.

const GENERIC_VENUES = new Set([
  "",
  "griet",
  "aac",
  "advanced academic center",
  "griet campus, hyderabad",
  "aac labs",
]);

export function extractResearchId(item, idx = 0) {
  return String(item?.id || item?._id || item?.slug || `research-${idx}`);
}

export function extractResearchDomain(item) {
  return String(item?.category || item?.domain || "Interdisciplinary Research").trim();
}

export function extractResearchYear(item) {
  const m = String(item?.date || item?.year || item?.publishedAt || "").match(
    /\b(20\d\d|19\d\d)\b/
  );
  return m ? m[1] : String(item?.date || item?.year || "Active");
}

export function buildVerifiedResearchConnections(items = []) {
  const normalized = items.map((item, idx) => ({
    id: extractResearchId(item, idx),
    item,
    domain: extractResearchDomain(item),
  }));

  const connections = [];
  const seenPairs = new Set();

  for (let i = 0; i < normalized.length; i += 1) {
    for (let j = i + 1; j < normalized.length; j += 1) {
      const a = normalized[i];
      const b = normalized[j];
      let reason = null;

      const aRel = Array.isArray(a.item?.relatedIds) ? a.item.relatedIds.map(String) : [];
      const bRel = Array.isArray(b.item?.relatedIds) ? b.item.relatedIds.map(String) : [];
      if (aRel.includes(b.id) || bRel.includes(a.id)) {
        reason = "Explicitly Linked Study";
      }

      const aVenue = String(a.item?.venue || a.item?.publication || "").trim().toLowerCase();
      const bVenue = String(b.item?.venue || b.item?.publication || "").trim().toLowerCase();
      if (!reason && aVenue && aVenue === bVenue && !GENERIC_VENUES.has(aVenue)) {
        reason = `Shared Venue (${a.item?.venue || a.item?.publication})`;
      }

      const aPath = String(a.item?.path || "").trim();
      const bPath = String(b.item?.path || "").trim();
      if (!reason && aPath && aPath === bPath && (aPath === "/Patents" || aPath === "/Publications")) {
        reason = aPath === "/Patents" ? "Shared Patent Portfolio" : "Peer-Reviewed Track";
      }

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
            reason,
            crossDomain: a.domain !== b.domain,
          });
        }
      }
    }
  }

  return connections;
}
