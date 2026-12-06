// Role normalization and organizational hierarchy builder for AAC Core Committee

export const DOMAIN_DEFINITIONS = [
  {
    key: "training",
    label: "Training & Development",
    shortLabel: "Training & Development",
    accent: "#B97858", // Oxidised Copper
  },
  {
    key: "database",
    label: "Database & Event Management",
    shortLabel: "Database & Event Management",
    accent: "#719889", // Verdigris Teal
  },
  {
    key: "pr",
    label: "Public & Corporate Relations",
    shortLabel: "Public & Corporate Relations",
    accent: "#C2A36B", // Antique Brass
  },
  {
    key: "accounting",
    label: "Accounting & Assets",
    shortLabel: "Accounting & Assets",
    accent: "#A75B65", // Muted Mineral Burgundy
  },
  {
    key: "cap",
    label: "Campus Advancement Programme (CAP)",
    shortLabel: "Campus Advancement Programme (CAP)",
    accent: "#82977A", // Moss Patina
  },
];

function detectDomainKey(designation = "") {
  const lower = String(designation).toLowerCase();
  if (lower.includes("training")) return "training";
  if (lower.includes("database") || lower.includes("event")) return "database";
  if (lower.includes("public") || lower.includes("corporate") || lower.includes("relations")) return "pr";
  if (lower.includes("accounting") || lower.includes("finance") || lower.includes("asset")) return "accounting";
  if (/\bcap\b/.test(lower)) return "cap";
  return null;
}

/**
 * Classifies a merged list of year members into:
 * - executives: [President, Vice President]
 * - domains: ordered domain groups each with { key, label, shortLabel, accent, head, members }
 * - generalMembers: coordinators without an explicit domain tag (e.g., 2023 "Assistant Coordinator")
 */
export function buildCoreCommitteeTree(rawMembers = []) {
  let president = null;
  let vicePresident = null;
  const extraExecs = [];

  const buckets = new Map(
    DOMAIN_DEFINITIONS.map((def) => [
      def.key,
      {
        ...def,
        head: null,
        members: [],
      },
    ])
  );
  const generalMembers = [];

  rawMembers.forEach((member) => {
    const des = String(member?.designation || member?.role || "").trim();
    const lower = des.toLowerCase();

    // Executive apex checks first (check vice president before president)
    if (/\bvice\s+president\b/.test(lower)) {
      if (!vicePresident) vicePresident = member;
      else extraExecs.push(member);
      return;
    }
    if (/\bpresident\b/.test(lower)) {
      if (!president) president = member;
      else extraExecs.push(member);
      return;
    }

    const domainKey = detectDomainKey(des);
    const isHead =
      /\bhead\b/.test(lower) && !/\bassistant\b/.test(lower) && !/\bcoordinator\b/.test(lower);

    if (domainKey && buckets.has(domainKey)) {
      const bucket = buckets.get(domainKey);
      if (isHead && !bucket.head) {
        bucket.head = member;
      } else {
        bucket.members.push(member);
      }
      return;
    }

    generalMembers.push(member);
  });

  const executives = [president, vicePresident, ...extraExecs].filter(Boolean);
  const domains = Array.from(buckets.values()).filter(
    (b) => b.head !== null || b.members.length > 0
  );

  return {
    executives,
    domains,
    generalMembers,
  };
}

/**
 * Merges dynamic DB committee rows with static data rows so static metadata
 * (like LinkedIn links) is preserved alongside live Neon records.
 */
export function mergeYearCommitteeMembers(dynamicMembers = [], staticMembers = []) {
  const staticByName = new Map();
  staticMembers.forEach((m) => {
    const key = String(m?.name || "").trim().toLowerCase();
    if (key) staticByName.set(key, m);
  });

  if (dynamicMembers.length === 0) {
    return staticMembers;
  }

  const seenNames = new Set();
  const merged = dynamicMembers.map((dyn) => {
    const key = String(dyn?.name || "").trim().toLowerCase();
    if (key) seenNames.add(key);
    const stat = staticByName.get(key);
    return {
      ...stat,
      ...dyn,
      linkedin: dyn.linkedin || stat?.linkedin || null,
      image: dyn.image || stat?.image || null,
    };
  });

  staticMembers.forEach((stat) => {
    const key = String(stat?.name || "").trim().toLowerCase();
    if (key && !seenNames.has(key)) {
      seenNames.add(key);
      merged.push(stat);
    }
  });

  return merged;
}
