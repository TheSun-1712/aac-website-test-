import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import {
  FaTimes,
  FaExternalLinkAlt,
  FaGithub,
  FaGlobe,
  FaBookOpen,
  FaShareAlt,
  FaCheck,
  FaArrowLeft,
  FaTerminal,
  FaSearch,
} from "react-icons/fa";
import { useDatabase } from "@/hooks/useDatabase";
import { optimizeImageUrl } from "@/lib/placeholders";

// AAC Core Engineering Projects & Prototypes
const DOME_PROJECTS = [
  {
    id: "uav",
    title: "Autonomous Multi-Rotor UAV",
    subtitle: "Next-gen aerial autonomy with sub-millisecond edge obstacle avoidance",
    client: "AAC ROBOTICS & AUTONOMOUS SYSTEMS LAB",
    field: "AERIAL ROBOTICS / EDGE AI",
    services: "PX4 AUTOPILOT, ROS2, JETSON NANO, LIDAR ODOMETRY",
    image: "/images/8.webp",
    link: "/projects",
    year: "2024–2025",
    desc: "Autonomous multi-rotor UAV platform featuring edge obstacle avoidance, GPS waypoint guidance, and live telemetry downlink developed at AAC Robotics Lab.",
    content: "Engineered from first principles with custom carbon-fiber airframes, onboard NVIDIA Jetson edge inference compute, and dual optical flow sensors for GPS-denied indoor flight stabilization. The platform streams high-throughput telemetry to the ground station over encrypted 5.8GHz links.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "AAC Robotics Lab Team",
  },
  {
    id: "nav",
    title: "Intelligent Campus Navigation",
    subtitle: "Sub-meter AR indoor positioning and directional wayfinding",
    client: "AAC MOBILE & AR RESEARCH LAB",
    field: "AUGMENTED REALITY / SPATIAL MAPPING",
    services: "AR SPATIAL MAPPING, INDOOR POSITIONING, LOW-LATENCY PATHFINDING",
    image: "/images/pic.webp",
    link: "/projects",
    year: "2024–2025",
    desc: "Sub-meter AR indoor positioning and directional wayfinding system mapping GRIET campus complexes.",
    content: "Combines localized radio fingerprinting, inertial dead-reckoning, and camera-based AR visual odometry. Eliminates orientation friction across collegiate corridors without external satellite reception.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Abhiram Pedamallu, V. Dinesh Chandra, Seetaram Koushik",
  },
  {
    id: "pill",
    title: "Automated Pill Reminder",
    subtitle: "Indian Patent 201941002559 — Patented Two-Way Medication Compliance",
    client: "AAC BIOMEDICAL IP INVENTIONS CELL",
    field: "BIOMEDICAL DEVICES / EMBEDDED HEALTHCARE IP",
    services: "PATENT PROSECUTION, TWO-WAY VERIFICATION, CUSTOM PCB, REPLACEABLE MODULES",
    image: "/images/AAC1.png",
    link: "/Patents",
    year: "PATENT GRANTED",
    desc: "Patented assistive medical adherence system with modular dosage cartridges and two-way verification.",
    content: "Features automated dispensing carousels, tactile auditory reminders, and cryptographic two-way compliance logging to eradicate medication double-dosing among elderly patients.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Yelma Chethan Reddy, Alence Abhinay, B.S.V.S Anoop, M Srikanth, D. Naga pavan, G Pradeep Reddy",
  },
  {
    id: "glove",
    title: "Smart Sign Language Glove",
    subtitle: "Indian Patent 202041038106 — Real-Time Sensory Gesture Translation",
    client: "AAC ASSISTIVE WEARABLES LAB",
    field: "ASSISTIVE TECH / WEARABLE MECHATRONICS",
    services: "FLEX TRANSDUCERS, REAL-TIME DSP, TEXT-TO-SPEECH, SENSOR FUSION",
    image: "/images/AAC3.png",
    link: "/Patents",
    year: "PATENT PUBLISHED",
    desc: "Low-latency sensory wearable interpreting Indian Sign Language gestures into synthesized speech.",
    content: "Integrates 5 conductive polymer flex sensors, 9-DOF IMU motion tracking, and embedded speech synthesis firmware operating with under 25ms end-to-end latency.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Jashwanth Kranthi Bopanna, Santosh Sanjeev, Bharath Varma Kantheti, Gowtham Sai Ponnekanti, Suhas Gangireddy, G Pradeep Reddy",
  },
  {
    id: "energy",
    title: "Smart Campus Energy Grid",
    subtitle: "Real-time MQTT telemetry and predictive institutional load-balancing",
    client: "AAC IOT & SMART GRID LAB",
    field: "IOT / PREDICTIVE ANALYTICS / CLEAN-TECH",
    services: "DISTRIBUTED CT SENSORS, MQTT BROKER, EDGE ML, POWER FORECASTING",
    image: "/images/AAC2.png",
    link: "/projects",
    year: "2023–2025",
    desc: "Intelligent power telemetry network balancing building energy loads and optimizing institutional consumption.",
    content: "Monitors electrical substations across campus using custom ESP32 current transducer arrays. An autoregressive ML model dynamically shifts non-critical loads to prevent peak demand penalties.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Abhiram Dodda, Manav, Srija Cherukuri",
  },
  {
    id: "satellite",
    title: "Earth Imaging Space Payload",
    subtitle: "Multispectral sensor instrumentation in partnership with ISRO NRSC",
    client: "ISRO NRSC RESEARCH ALLIANCE",
    field: "AEROSPACE INSTRUMENTATION / REMOTE SENSING",
    services: "MULTISPECTRAL SENSORS, RADIATION-HARDENED FPGA, TELEMETRY",
    image: "/images/AAC1.png",
    link: "/News",
    year: "RESEARCH MoU",
    desc: "High-resolution multispectral imaging payload designed under academic partnership with National Remote Sensing Centre.",
    content: "Engineered under institutional scientific agreement with NRSC, focusing on low-earth orbit imaging architectures and compression algorithms optimized for ground station transmission.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "AAC Space Payload Cell & Faculty Mentors",
  },
  {
    id: "rover",
    title: "Autonomous Solar Rover",
    subtitle: "All-terrain research rover utilizing adaptive solar tracking & LiDAR SLAM",
    client: "AAC VEHICULAR AUTONOMY CELL",
    field: "ROVER MECHATRONICS / FIELD ROBOTICS",
    services: "LIDAR SLAM, MPPT SOLAR HARVESTING, BRUSHLESS DRIVE, TELEMETRY",
    image: "/images/8.webp",
    link: "/projects",
    year: "2025",
    desc: "All-terrain research rover utilizing solar harvesting and real-time obstacle avoidance telemetry.",
    content: "Designed for unstructured outdoor terrain mapping, combining a 4-wheel independent rocker-bogie suspension with real-time 2D LiDAR SLAM and sun-tracking photovoltaic arrays.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Autonomous Vehicles Group",
  },
  {
    id: "matrix",
    title: "AAC Core R&D Ecosystem",
    subtitle: "Flagship innovation cluster incubating student engineering prototypes",
    client: "ADVANCED ACADEMIC CENTER // GRIET",
    field: "INTERDISCIPLINARY SYSTEMS / INNOVATION HUB",
    services: "HARDWARE RAPID PROTOTYPING, PATENT DRAFTING, EMBEDDED LABS",
    image: "/images/grietlogo.png",
    link: "/Research",
    year: "ROOM 3614",
    desc: "Flagship innovation hub incubating student engineering prototypes, patents, and multi-disciplinary research.",
    content: "Operating out of Room 3614 at GRIET, AAC provides undergraduate researchers with precision lab benches, RF spectrum analyzers, 3D printing farms, and high-performance compute clusters.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Core Committee, Alumni & Faculty Mentors",
  },
  {
    id: "gprime",
    title: "G-Prime Competitive Judge",
    subtitle: "High-concurrency distributed sandbox engine for algorithmic championships",
    client: "GPRIME STEERING COMMITTEE",
    field: "DISTRIBUTED SOFTWARE / SANDBOX RUNTIMES",
    services: "DOCKER RUNTIME, SECURE EVALUATION, WEBSOCKET TELEMETRY, CIPHER",
    image: "/images/AAC2.png",
    link: "/gprime2026-results",
    year: "CONTEST INFRA",
    desc: "Distributed sandboxed code evaluation engine supporting high-concurrency national coding competitions.",
    content: "Evaluates untrusted multi-language user submissions within micro-sandboxes with sub-80ms response times, real-time telemetry leaderboards, and automated test-case generation.",
    githubRepo: "https://github.com/AAC-GRIET",
    team: "Software Systems Engineering Cohort",
  },
];

// Decode GitHub camo proxy URLs to direct Cloudinary/source URLs and optimize dimensions for RAM/GPU
function resolveProjectImage(url) {
  if (!url || typeof url !== "string" || !url.trim()) return "/images/pic.webp";
  const camoMatch = url.match(/camo\.githubusercontent\.com\/[^/]+\/([0-9a-fA-F]+)/);
  if (camoMatch) {
    try {
      const hex = camoMatch[1];
      let decoded = "";
      for (let i = 0; i < hex.length; i += 2) {
        decoded += String.fromCharCode(parseInt(hex.substr(i, 2), 16));
      }
      if (decoded.startsWith("http")) return optimizeImageUrl(decoded, 640);
    } catch (e) { }
  }
  return optimizeImageUrl(url, 640);
}

// Helper functions from the authentic Garcy dome.js
const mod = (value, size) => ((value % size) + size) % size;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function wrapPosition(value, period) {
  return mod(value + period / 2, period) - period / 2;
}

function gridCell(column, row, count = 9) {
  return mod(column + 1 + mod(row + 1, Math.max(1, Math.floor(count / 3))) * 3, count);
}

// Convert 4 quadrilateral warped corners to CSS matrix3d
function quadMatrix([p0, p1, p2, p3], width, height) {
  const dx1 = p1.x - p3.x, dy1 = p1.y - p3.y, dx2 = p2.x - p3.x, dy2 = p2.y - p3.y;
  const sx = p0.x - p1.x - p2.x + p3.x, sy = p0.y - p1.y - p2.y + p3.y;
  const denominator = dx1 * dy2 - dx2 * dy1;
  const g = denominator ? (sx * dy2 - dx2 * sy) / denominator : 0;
  const h = denominator ? (dx1 * sy - sx * dy1) / denominator : 0;
  const a = p1.x - p0.x + g * p1.x, b = p2.x - p0.x + h * p2.x;
  const d = p1.y - p0.y + g * p1.y, e = p2.y - p0.y + h * p2.y;
  return `matrix3d(${a / width},${d / width},0,${g / width},${b / height},${e / height},0,${h / height},0,0,1,0,${p0.x},${p0.y},0,1)`;
}

const DOMAIN_MAP = {
  uav: "IoT",
  nav: "App Development",
  pill: "IoT",
  glove: "IoT",
  energy: "IoT",
  satellite: "IoT",
};

const DOMAIN_FILTERS = [
  "All",
  "Machine Learning & Deep Learning",
  "Computer Vision",
  "Web Development",
  "App Development",
  "IoT",
];

function normalizeProjectDomain(raw) {
  const v = String(raw || "").trim().toLowerCase();
  if (!v) return "Machine Learning & Deep Learning";
  if (v === "cv" || v.includes("computer vision") || v.includes("image processing") || v.includes("opencv")) {
    return "Computer Vision";
  }
  if (v.includes("web") || v.includes("mern") || v.includes("next") || v.includes("react")) {
    return "Web Development";
  }
  if (v.includes("mobile") || v.includes("app") || v.includes("flutter") || v.includes("android") || v.includes("ios")) {
    return "App Development";
  }
  if (v.includes("iot") || v.includes("embedded") || v.includes("robot") || v.includes("uav") || v.includes("rover") || v.includes("hardware") || v.includes("sensor") || v.includes("biomedical")) {
    return "IoT";
  }
  if (v.includes("machine learning") || v.includes("deep learning") || v.includes("ai/ml") || v.includes("artificial intelligence") || v === "ml" || v === "dl" || v === "ai") {
    return "Machine Learning & Deep Learning";
  }
  return "Machine Learning & Deep Learning";
}

export default function GarcyProjectsGallery({
  initialProjects = [],
  onSelectCase,
  onNavigateBack,
}) {
  const { data: dbProjects } = useDatabase("projects", initialProjects);
  const rootRef = useRef(null);
  const surfaceRef = useRef(null);

  const [selectedProject, setSelectedProject] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest"); // "newest" | "oldest"

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const dom = params.get("domain");
      if (dom) setDomainFilter(normalizeProjectDomain(dom));
    }
  }, []);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && selectedProject) {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  const handleCopyProjectRef = (proj) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/projects#${proj.id}`;
      navigator.clipboard?.writeText(url);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  const allProjectsData = useMemo(() => {
    const list =
      dbProjects && dbProjects.length > 0
        ? dbProjects
        : initialProjects && initialProjects.length > 0
          ? initialProjects
          : DOME_PROJECTS;

    return list.map((p) => {
      let parsedNames = p.names;
      if (typeof parsedNames === "string" && parsedNames.trim().startsWith("[")) {
        try {
          parsedNames = JSON.parse(parsedNames);
        } catch (e) { }
      }
      const teamStr = Array.isArray(parsedNames)
        ? parsedNames.map((n) => String(n).trim()).filter(Boolean).join(", ")
        : (Array.isArray(p.authors) ? p.authors.join(", ") : (parsedNames || p.author || p.team || "AAC Research Cohort"));
      const categoryStr = (p.categories || p.category || "Autonomous Systems").toUpperCase();
      const id = p.id || p._id || p.slug || `proj-${Math.random()}`;
      const inferredDomain = normalizeProjectDomain(DOMAIN_MAP[id] || p.domain || p.category || p.categories || p.field);
      return {
        id,
        title: p.title || "Engineering Project",
        subtitle: p.subtitle || p.tagline || `${categoryStr} Research Prototype`,
        client: p.client || p.lab || "AAC RESEARCH LAB // GRIET",
        field: p.field || p.domain || categoryStr,
        domainCategory: inferredDomain,
        services: p.techStack || p.services || (p.technologies ? (Array.isArray(p.technologies) ? p.technologies.join(", ") : p.technologies) : categoryStr),
        image: resolveProjectImage(p.mainImageUrl || p.image),
        link: p.website || p.demoLink || p.liveUrl || p.link || `/projects/${p.id || p._id || p.slug || ""}`,
        githubRepo: p.githubRepo || p.github || p.githubUrl || p.repo || "https://github.com/AAC-GRIET",
        paperLink: p.paperLink || p.docLink || p.documentation || "",
        year: p.publishedAt ? new Date(p.publishedAt).getFullYear().toString() : (p.year || "2025"),
        desc: p.description || p.intro || p.content || "Autonomous engineering prototype engineered at the Advanced Academic Center.",
        content: p.content || p.description || "",
        team: teamStr,
        raw: p,
      };
    });
  }, [dbProjects, initialProjects]);

  const dynamicDomainFilters = useMemo(() => {
    const present = new Set(allProjectsData.map((p) => p.domainCategory));
    const ordered = DOMAIN_FILTERS.filter((dom) => dom === "All" || present.has(dom));
    return ordered.length > 1 ? ordered : DOMAIN_FILTERS;
  }, [allProjectsData]);

  const yearOptions = useMemo(() => {
    const years = Array.from(
      new Set(allProjectsData.map((p) => String(p.year || "").trim()).filter(Boolean))
    ).sort((a, b) => b.localeCompare(a));
    return ["All", ...years];
  }, [allProjectsData]);

  const projectsData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allProjectsData.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.field.toLowerCase().includes(q) ||
        p.services.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q);
      const matchesDomain =
        domainFilter === "All" || p.domainCategory === domainFilter;
      const matchesYear =
        yearFilter === "All" || String(p.year || "").trim() === yearFilter;
      return matchesSearch && matchesDomain && matchesYear;
    });
    return [...list].sort((a, b) => {
      const ya = parseInt(String(a.year || "0").match(/\d{4}/)?.[0] || "0", 10);
      const yb = parseInt(String(b.year || "0").match(/\d{4}/)?.[0] || "0", 10);
      return sortOrder === "oldest" ? ya - yb : yb - ya;
    });
  }, [allProjectsData, searchQuery, domainFilter, yearFilter, sortOrder]);

  // Dome coordinate state refs
  const stateRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    vx: 0,
    vy: 0,
    pointer: null,
    dragDistance: 0,
    lastMoveX: 0,
    lastMoveY: 0,
    lastMoveTime: 0,
    clickedTileId: null,
    cursorX: 0,
    cursorY: 0,
    cursorTargetX: 0,
    cursorTargetY: 0,
    lens: 0,
    lensTarget: 0,
    width: 0,
    height: 0,
    cardWidth: 0,
    cardHeight: 0,
    stepX: 0,
    stepY: 0,
    columns: 0,
    rows: 0,
    pool: [],
  });

  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const wakeRef = useRef(null);
  const projectsRef = useRef(projectsData);
  projectsRef.current = projectsData;

  // Restore saved dome position if user returns from another page
  useEffect(() => {
    try {
      const savedX = sessionStorage.getItem("aac_dome_x");
      const savedY = sessionStorage.getItem("aac_dome_y");
      if (savedX !== null && savedY !== null) {
        stateRef.current.x = parseFloat(savedX) || 0;
        stateRef.current.targetX = stateRef.current.x;
        stateRef.current.y = parseFloat(savedY) || 0;
        stateRef.current.targetY = stateRef.current.y;
      }
    } catch (e) { }
  }, []);

  const saveState = useCallback(() => {
    try {
      sessionStorage.setItem("aac_dome_x", stateRef.current.x.toString());
      sessionStorage.setItem("aac_dome_y", stateRef.current.y.toString());
      sessionStorage.setItem("aac_last_section", "projects");
    } catch (e) { }
  }, []);

  // Build tile pool DOM elements
  const buildPool = useCallback(() => {
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;

    const s = stateRef.current;
    const count = projectsData.length;
    const filterKey = `${searchQuery}::${domainFilter}::${yearFilter}::${sortOrder}::${count}`;

    if (count === 0) {
      s.lastFilterKey = filterKey;
      s.lastCount = 0;
      surface.innerHTML = "";
      s.pool = [];
      return;
    }

    // Keep a compact viewport-sized reusable tile pool (~20-30 tiles max instead of 1,200+ eager DOM nodes)
    const cols = Math.max(4, Math.ceil(s.width / s.stepX) + 2);
    const nextRows = Math.max(3, Math.ceil(s.height / s.stepY) + 2);

    if (cols === s.columns && nextRows === s.rows && s.pool.length > 0 && s.lastCount === count && s.lastFilterKey === filterKey) return;

    s.columns = cols;
    s.rows = nextRows;
    s.lastCount = count;
    s.lastFilterKey = filterKey;
    surface.innerHTML = "";
    s.pool = [];

    const fragment = document.createDocumentFragment();

    for (let row = 0; row < nextRows; row++) {
      for (let col = 0; col < cols; col++) {
        const column = col - Math.floor(cols / 2);
        const line = row - Math.floor(nextRows / 2);
        const projectIndex = gridCell(column, line, count);
        const project = projectsData[projectIndex];

        const card = document.createElement("div");
        card.className = "dome-tile";
        card.setAttribute("role", "link");
        card.setAttribute("aria-label", project.title);
        card.tabIndex = -1;
        card.dataset.id = project.id;
        card.dataset.index = projectIndex.toString();

        // Skeleton placeholder while image loads
        const skel = document.createElement("div");
        skel.className = "garcy-skeleton";
        skel.style.position = "absolute";
        skel.style.inset = "0";
        card.appendChild(skel);

        // Image container with automatic fallback
        const img = document.createElement("img");
        img.src = project.image || "/images/pic.webp";
        img.alt = project.title;
        img.draggable = false;
        img.loading = "eager";
        img.decoding = "async";
        img.style.position = "absolute";
        img.style.inset = "0";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        img.style.pointerEvents = "none";
        img.style.willChange = "transform";
        img.onload = () => {
          skel.style.display = "none";
        };
        img.onerror = () => {
          img.onerror = null;
          img.src = "/images/pic.webp";
          skel.style.display = "none";
        };
        card.appendChild(img);

        // Caption overlay: Title, single domain tag, and year
        const caption = document.createElement("div");
        caption.className = "project-caption";
        caption.style.position = "absolute";
        caption.style.zIndex = "2";
        caption.style.left = "16px";
        caption.style.right = "16px";
        caption.style.bottom = "16px";
        caption.style.display = "flex";
        caption.style.alignItems = "flex-end";
        caption.style.justifyContent = "space-between";
        caption.style.gap = "8px";
        caption.style.pointerEvents = "none";

        const titleDiv = document.createElement("div");
        titleDiv.style.minWidth = "0";
        const h3 = document.createElement("h3");
        h3.textContent = project.title;
        h3.style.margin = "0";
        h3.style.fontSize = "18px";
        h3.style.fontWeight = "800";
        h3.style.color = "#FFFFFF";
        h3.style.letterSpacing = "-0.02em";
        h3.style.lineHeight = "1.2";
        titleDiv.appendChild(h3);

        const metaDiv = document.createElement("div");
        metaDiv.style.flexShrink = "0";
        metaDiv.style.textAlign = "right";
        metaDiv.style.display = "flex";
        metaDiv.style.flexDirection = "column";
        metaDiv.style.alignItems = "flex-end";
        metaDiv.style.gap = "4px";

        const domainSpan = document.createElement("span");
        domainSpan.textContent = project.domainCategory || "Project";
        domainSpan.style.fontFamily = "var(--garcy-mono, monospace)";
        domainSpan.style.fontSize = "12px";
        domainSpan.style.background = "var(--aac-teal)";
        domainSpan.style.color = "#FFFFFF";
        domainSpan.style.padding = "2px 8px";
        domainSpan.style.borderRadius = "9999px";
        domainSpan.style.fontWeight = "700";

        const yearSpan = document.createElement("span");
        yearSpan.textContent = project.year || "2025";
        yearSpan.style.fontFamily = "var(--garcy-mono, monospace)";
        yearSpan.style.fontSize = "12px";
        yearSpan.style.background = "color-mix(in srgb, var(--aac-burgundy) 32%, #141A18)";
        yearSpan.style.border = "1px solid var(--aac-burgundy)";
        yearSpan.style.color = "#FFFFFF";
        yearSpan.style.padding = "2px 8px";
        yearSpan.style.borderRadius = "9999px";
        yearSpan.style.fontWeight = "700";

        metaDiv.appendChild(domainSpan);
        metaDiv.appendChild(yearSpan);

        caption.appendChild(titleDiv);
        caption.appendChild(metaDiv);
        card.appendChild(caption);

        fragment.appendChild(card);
        s.pool.push({
          card,
          img,
          skel,
          h3,
          domainSpan,
          yearSpan,
          column,
          line,
          project,
          assignedIdx: projectIndex,
          visible: null,
        });
      }
    }

    surface.appendChild(fragment);
  }, [projectsData, searchQuery, domainFilter, yearFilter, sortOrder]);

  const measure = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;

    const s = stateRef.current;
    s.width = root.clientWidth;
    s.height = root.clientHeight;

    s.cardWidth = clamp(s.width / 3.4, 245, 480);
    s.cardHeight = s.cardWidth * 0.82;
    s.stepX = s.cardWidth + Math.max(12, s.cardWidth * 0.035);
    s.stepY = s.cardHeight + Math.max(12, s.cardWidth * 0.035);

    root.style.setProperty("--project-width", `${s.cardWidth}px`);
    root.style.setProperty("--project-height", `${s.cardHeight}px`);
    root.style.setProperty("--project-scale", String(s.cardWidth / 458));

    buildPool();
  }, [buildPool]);

  // Re-measure and build when projects data updates
  useEffect(() => {
    measure();
  }, [measure]);

  // Main 60fps Paint loop: Dome warping and 3D matrix projection
  const paint = useCallback(() => {
    const s = stateRef.current;
    if (!s.width || !s.height || !s.stepX || !s.stepY) return;

    function warp(px, py) {
      const nx = px / (s.width / 2);
      const ny = py / (s.height / 2);
      const factor = 1 + 0.15 * (nx * nx + ny * ny);
      let wx = px * factor;
      let wy = py * factor;
      const dx = wx - s.cursorX;
      const dy = wy - s.cursorY;
      const reach = s.stepX * 1.5;
      const push = 0.25 * s.lens * Math.exp(-(dx * dx + dy * dy) / (reach * reach));
      return { x: wx + dx * push, y: wy + dy * push };
    }

    const list = projectsRef.current;
    const count = list.length;
    const periodX = s.columns * s.stepX;
    const periodY = s.rows * s.stepY;

    s.pool.forEach((tile) => {
      const rawX = tile.column * s.stepX + s.x;
      const rawY = tile.line * s.stepY + s.y;
      const px = wrapPosition(rawX, periodX);
      const py = wrapPosition(rawY, periodY);

      const visible = Math.abs(px) < s.width / 2 + s.stepX && Math.abs(py) < s.height / 2 + s.stepY;

      if (tile.visible !== visible) {
        tile.card.style.visibility = visible ? "visible" : "hidden";
        tile.card.setAttribute("aria-hidden", String(!visible));
        tile.card.tabIndex = visible ? 0 : -1;
        tile.visible = visible;
      }

      if (!visible) return;

      // Dynamically map virtual grid coordinate -> project record so all 62+ projects cycle through ~24 DOM tiles
      if (count > 0 && periodX > 0 && periodY > 0) {
        const wrapShiftX = Math.round((rawX - px) / periodX);
        const wrapShiftY = Math.round((rawY - py) / periodY);
        const virtualCol = tile.column - wrapShiftX * s.columns;
        const virtualRow = tile.line - wrapShiftY * s.rows;
        const nextIndex = gridCell(virtualCol, virtualRow, count);
        if (tile.assignedIdx !== nextIndex) {
          const nextProj = list[nextIndex];
          if (nextProj) {
            tile.assignedIdx = nextIndex;
            tile.project = nextProj;
            tile.card.dataset.id = nextProj.id;
            tile.card.dataset.index = String(nextIndex);
            tile.card.setAttribute("aria-label", nextProj.title);
            tile.h3.textContent = nextProj.title;
            tile.domainSpan.textContent = nextProj.domainCategory || "Project";
            tile.yearSpan.textContent = nextProj.year || "2025";
            const nextSrc = nextProj.image || "/images/pic.webp";
            if (tile.img.getAttribute("src") !== nextSrc) {
              tile.skel.style.display = "block";
              tile.img.src = nextSrc;
            }
          }
        }
      }

      const q = [
        warp(px - s.stepX / 2, py - s.stepY / 2),
        warp(px + s.stepX / 2, py - s.stepY / 2),
        warp(px - s.stepX / 2, py + s.stepY / 2),
        warp(px + s.stepX / 2, py + s.stepY / 2),
      ];

      const inset = (c, a, b) => {
        const da = Math.hypot(a.x - c.x, a.y - c.y) || 1;
        const db = Math.hypot(b.x - c.x, b.y - c.y) || 1;
        const gap = (s.stepX - s.cardWidth) / 2;
        return {
          x: c.x + gap * ((a.x - c.x) / da + (b.x - c.x) / db),
          y: c.y + gap * ((a.y - c.y) / da + (b.y - c.y) / db),
        };
      };

      const corners = [
        inset(q[0], q[1], q[2]),
        inset(q[1], q[0], q[3]),
        inset(q[2], q[0], q[3]),
        inset(q[3], q[1], q[2]),
      ];

      tile.card.style.transform = quadMatrix(corners, s.cardWidth, s.cardHeight);

      const driftX = clamp((s.cursorX - px) / (s.stepX * 1.5), -1, 1) * 5 * s.lens;
      const driftY = clamp((s.cursorY - py) / (s.stepX * 1.5), -1, 1) * 5 * s.lens;
      const zoomScale = 1 + 0.018 * s.lens;
      tile.img.style.transform = `translate3d(${driftX.toFixed(1)}px, ${driftY.toFixed(1)}px, 0) scale(${zoomScale.toFixed(3)})`;
    });
  }, []);

  // On-demand spring loop with momentum decay (sleeps cleanly when settled for 0% idle GPU/CPU)
  useEffect(() => {
    measure();
    lastTimeRef.current = performance.now();

    const tick = (now) => {
      const dt = Math.min(now - lastTimeRef.current, 50);
      lastTimeRef.current = now;
      const s = stateRef.current;

      if (s.pointer === null) {
        if (Math.abs(s.vx) > 0.02) {
          s.targetX += (s.vx * dt) / 16.67;
          s.vx *= Math.pow(0.92, dt / 16.67);
        } else {
          s.vx = 0;
        }
        if (Math.abs(s.vy) > 0.02) {
          s.targetY += (s.vy * dt) / 16.67;
          s.vy *= Math.pow(0.92, dt / 16.67);
        } else {
          s.vy = 0;
        }
      }

      const blend = 1 - Math.pow(0.88, dt / 16.67);
      s.x += (s.targetX - s.x) * blend;
      s.y += (s.targetY - s.y) * blend;

      s.cursorX += (s.cursorTargetX - s.cursorX) * (1 - Math.pow(0.88, dt / 16.67));
      s.cursorY += (s.cursorTargetY - s.cursorY) * (1 - Math.pow(0.88, dt / 16.67));

      const calm = 1 / (1 + (Math.abs(s.targetX - s.x) + Math.abs(s.targetY - s.y)) / 40);
      const desiredLens = s.lensTarget * calm;
      s.lens += (desiredLens - s.lens) * (1 - Math.pow(0.92, dt / 16.67));

      paint();

      const settled =
        s.pointer === null &&
        s.vx === 0 &&
        s.vy === 0 &&
        Math.abs(s.targetX - s.x) < 0.08 &&
        Math.abs(s.targetY - s.y) < 0.08 &&
        Math.abs(s.cursorTargetX - s.cursorX) < 0.25 &&
        Math.abs(s.cursorTargetY - s.cursorY) < 0.25 &&
        Math.abs(desiredLens - s.lens) < 0.004;

      if (settled) {
        s.x = s.targetX;
        s.y = s.targetY;
        s.cursorX = s.cursorTargetX;
        s.cursorY = s.cursorTargetY;
        s.lens = desiredLens;
        paint();
        animFrameRef.current = null;
      } else {
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!animFrameRef.current) {
        lastTimeRef.current = performance.now();
        animFrameRef.current = requestAnimationFrame(tick);
      }
    };
    wakeRef.current = wake;
    wake();

    const handleResize = () => {
      measure();
      paint();
      wake();
    };
    window.addEventListener("resize", handleResize);

    let ro;
    if (typeof ResizeObserver !== "undefined" && rootRef.current) {
      ro = new ResizeObserver(() => {
        measure();
        paint();
        wake();
      });
      ro.observe(rootRef.current);
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
      wakeRef.current = null;
      window.removeEventListener("resize", handleResize);
      if (ro) ro.disconnect();
    };
  }, [measure, paint]);

  // Rebuild pool when filtered projects change
  useEffect(() => {
    buildPool();
    paint();
    wakeRef.current?.();
  }, [buildPool, paint]);

  // Pointer interactions: Drag anywhere in 2D
  const handlePointerDown = (e) => {
    if (e.button !== 0 || e.target.closest("button") || e.target.closest("input") || e.target.closest("select") || e.target.closest(".projects-filter-bar") || e.target.closest(".case-modal")) return;
    const s = stateRef.current;
    s.pointer = e.pointerId;
    s.dragDistance = 0;
    s.lastMoveX = e.clientX;
    s.lastMoveY = e.clientY;
    s.lastMoveTime = performance.now();
    s.vx = 0;
    s.vy = 0;

    const tile = e.target.closest(".dome-tile");
    s.clickedTileId = tile ? tile.dataset.id : null;

    setIsDragging(true);
    wakeRef.current?.();
    if (surfaceRef.current) {
      surfaceRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    const root = rootRef.current;
    if (root) {
      const rect = root.getBoundingClientRect();
      s.cursorTargetX = e.clientX - rect.left - s.width / 2;
      s.cursorTargetY = e.clientY - rect.top - s.height / 2;
      s.lensTarget = 1;
      wakeRef.current?.();
    }

    if (e.pointerId !== s.pointer) return;

    const now = performance.now();
    const dt = Math.max(1, now - (s.lastMoveTime || now));
    const deltaX = e.clientX - s.lastMoveX;
    const deltaY = e.clientY - s.lastMoveY;

    s.dragDistance += Math.hypot(deltaX, deltaY);

    const speed = 1.35;
    s.targetX += deltaX * speed;
    s.targetY += deltaY * speed;

    if (dt > 0) {
      const instVx = (deltaX / dt) * 16.67 * speed;
      const instVy = (deltaY / dt) * 16.67 * speed;
      s.vx = s.vx * 0.4 + instVx * 0.6;
      s.vy = s.vy * 0.4 + instVy * 0.6;
    }

    s.lastMoveX = e.clientX;
    s.lastMoveY = e.clientY;
    s.lastMoveTime = now;
  };

  const handlePointerUp = (e) => {
    const s = stateRef.current;
    if (e.pointerId === s.pointer) {
      setIsDragging(false);
      s.pointer = null;

      // If released after pause, kill momentum so it stays exactly where released
      const now = performance.now();
      if (now - (s.lastMoveTime || now) > 60) {
        s.vx = 0;
        s.vy = 0;
      } else {
        s.vx = clamp(s.vx, -35, 35);
        s.vy = clamp(s.vy, -25, 25);
      }

      saveState();
      wakeRef.current?.();

      // If clicked without dragging (dragDistance < 10), open project details!
      if (s.dragDistance < 10 && s.clickedTileId) {
        const proj =
          projectsData.find((p) => String(p.id) === String(s.clickedTileId)) ||
          DOME_PROJECTS.find((p) => String(p.id) === String(s.clickedTileId));
        if (proj) {
          if (onSelectCase) {
            onSelectCase(proj.id);
          } else {
            setSelectedProject(proj);
          }
        }
      }
    }
  };

  // Mouse wheel: Pan freely in 2D
  const handleWheel = (e) => {
    const s = stateRef.current;
    s.targetX -= e.deltaX * 1.2;
    s.targetY -= e.deltaY * 1.2;
    s.vx = 0;
    s.vy = 0;
    wakeRef.current?.();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      const s = stateRef.current;
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(e.key)) {
        e.preventDefault();
        s.vx = 0;
        s.vy = 0;
        if (e.key === "ArrowLeft") s.targetX += s.stepX * 0.8;
        if (e.key === "ArrowRight") s.targetX -= s.stepX * 0.8;
        if (e.key === "ArrowUp") s.targetY += s.stepY * 0.8;
        if (e.key === "ArrowDown") s.targetY -= s.stepY * 0.8;
        if (e.key === "Home") s.targetX = s.targetY = 0;
        wakeRef.current?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handlePrev = (e) => {
    e.stopPropagation();
    stateRef.current.targetX += stateRef.current.stepX * 1.2;
    wakeRef.current?.();
  };

  const handleNext = (e) => {
    e.stopPropagation();
    stateRef.current.targetX -= stateRef.current.stepX * 1.2;
    wakeRef.current?.();
  };

  return (
    <section
      ref={rootRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => {
        stateRef.current.lensTarget = 0;
        wakeRef.current?.();
      }}
      className={`projects projects-page relative w-full h-full overflow-hidden select-none bg-[var(--aac-bg)] text-[var(--aac-text-primary)] ${isDragging ? "dome-dragging cursor-grabbing" : "cursor-grab"
        }`}
      style={{
        position: "absolute",
        inset: 0,
        touchAction: "none",
      }}
    >
      {/* Top Breadcrumb & Filter Bar — Positioned cleanly BELOW fixed navbar */}
      <div
        className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-6 sm:px-10 pt-24 sm:pt-28 pb-3 border-b pointer-events-auto backdrop-blur-md"
        style={{
          borderColor: "var(--aac-border)",
          background: "color-mix(in srgb, var(--aac-bg) 85%, transparent)",
        }}
      >
        <div className="flex items-center gap-3">
          {onNavigateBack ? (
            <button
              type="button"
              onClick={onNavigateBack}
              className="font-mono text-xs uppercase tracking-[0.2em] font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
              style={{ color: "var(--aac-primary)" }}
            >
              <span>← 02 // 3D HELIX</span>
            </button>
          ) : (
            <span className="font-mono text-xs uppercase tracking-[0.2em] font-bold" style={{ color: "var(--aac-primary)" }}>
              03 // SHOWCASE
            </span>
          )}
          <span style={{ color: "var(--aac-text-secondary)", opacity: 0.4 }}>/</span>
          <h2 className="font-sans font-extrabold text-sm sm:text-base uppercase tracking-wider" style={{ color: "var(--aac-text-primary)" }}>
            Engineering Projects
          </h2>
        </div>

        <div className="projects-filter-bar flex flex-wrap items-center gap-2">
          {/* Search by Name */}
          <div className="relative flex items-center">
            <FaSearch className="absolute left-2.5 text-xs pointer-events-none" style={{ color: "var(--aac-text-secondary)" }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search projects..."
              className="pl-8 pr-3 py-1.5 rounded-lg border focus:border-[var(--aac-primary)] focus:outline-none text-xs font-mono font-semibold w-44 sm:w-52 transition-colors"
              style={{
                background: "var(--aac-surface)",
                borderColor: "var(--aac-border)",
                color: "var(--aac-text-primary)",
              }}
            />
          </div>

          {/* Domain Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {dynamicDomainFilters.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setDomainFilter(dom)}
                className="px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all cursor-pointer border font-bold"
                style={
                  domainFilter === dom
                    ? {
                      background: "var(--aac-primary)",
                      borderColor: "var(--aac-primary)",
                      color: "var(--aac-primary-contrast)",
                    }
                    : {
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-secondary)",
                    }
                }
              >
                {dom}
              </button>
            ))}
          </div>

          {/* Year Filter */}
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter projects by year"
            className="px-2.5 py-1.5 rounded-lg border focus:border-[var(--aac-primary)] focus:outline-none text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
            style={{
              background: "var(--aac-surface)",
              borderColor: "var(--aac-border)",
              color: "var(--aac-text-primary)",
            }}
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr === "All" ? "All Years" : yr}
              </option>
            ))}
          </select>

          {/* Sort Order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            aria-label="Sort projects"
            className="px-2.5 py-1.5 rounded-lg border focus:border-[var(--aac-primary)] focus:outline-none text-xs font-mono font-bold uppercase tracking-wider cursor-pointer"
            style={{
              background: "var(--aac-surface)",
              borderColor: "var(--aac-border)",
              color: "var(--aac-text-primary)",
            }}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {projectsData.length === 0 && (
        <div className="relative z-30 flex items-center justify-center h-[55vh] pointer-events-none">
          <div className="text-center font-mono text-sm font-medium" style={{ color: "var(--aac-text-secondary)" }}>
            No projects match &ldquo;{searchQuery || domainFilter}&rdquo;{yearFilter !== "All" ? ` (${yearFilter})` : ""}.
          </div>
        </div>
      )}

      {/* Infinite 2D Dome Canvas Surface */}
      <div
        ref={surfaceRef}
        className="dome-surface"
        style={{
          position: "absolute",
          inset: 0,
          touchAction: "none",
        }}
      />

      {/* Bottom Controls Pill (Back / Next) */}
      <div
        className="project-controls pointer-events-auto"
        style={{
          position: "absolute",
          zIndex: 40,
          bottom: "32px",
          right: "32px",
          display: "flex",
          gap: "10px",
        }}
      >
        <button
          type="button"
          onClick={handlePrev}
          className="projects-back group"
          aria-label="Previous projects"
        >
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          <span>Back</span>
        </button>
        <button
          type="button"
          onClick={handleNext}
          className="projects-next group"
          aria-label="Next projects"
        >
          <span>Next</span>
          <span className="group-hover:translate-x-1 transition-transform">→</span>
        </button>
      </div>

      {/* Full-Viewport Project Showcase Overlay */}
      {selectedProject && (
        <div
          className="case-modal fixed inset-0 z-[130] bg-[var(--aac-overlay)] backdrop-blur-xl p-3 sm:p-5 lg:p-7 flex flex-col justify-center items-center pointer-events-auto animate-fadeIn overflow-y-auto"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-[1720px] h-full max-h-[96vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">

              {/* LEFT COLUMN */}
              <div className="lg:col-span-6 h-[440px] sm:h-[520px] lg:h-full relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--aac-border)] bg-[var(--aac-surface)] shadow-2xl group flex flex-col justify-between">
                <img
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover absolute inset-0 select-none group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F13]/85 via-transparent to-[#0D0F13]/60 pointer-events-none" />

                <div className="relative z-10 p-5 sm:p-7 flex items-center justify-between pointer-events-auto">
                  <div className="flex flex-col gap-2.5">
                    <span className="font-mono text-xs uppercase tracking-[0.25em] text-white/95 font-bold drop-shadow">
                      aac // griet
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--aac-surface)] hover:bg-[var(--aac-bg-elevated)] backdrop-blur-md border border-[var(--aac-border)] text-[var(--aac-text-primary)] font-sans text-xs font-bold hover:border-[var(--aac-primary)] transition-all cursor-pointer shadow-lg active:scale-95 group/back"
                    >
                      <FaArrowLeft className="text-xs text-[var(--aac-primary)] group-hover/back:-translate-x-0.5 transition-transform" />
                      <span>Back</span>
                    </button>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-[var(--aac-teal)] text-white text-xs font-mono uppercase tracking-wider font-bold shadow-md">
                    {selectedProject.services?.split(",")[0] || "PROJECT"}
                  </span>
                </div>

                <div className="relative z-10 p-5 sm:p-7">
                  <p className="font-mono text-xs text-white/95 font-bold truncate">
                    {selectedProject.field || selectedProject.client || "AAC GRIET"}
                  </p>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="lg:col-span-6 flex flex-col gap-4 lg:gap-6 h-full min-h-0">

                {/* TOP-RIGHT PANEL */}
                <div className="flex-1 bg-[var(--aac-surface)] border border-[var(--aac-border)] rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-y-auto">
                  <div className="flex items-center justify-between border-b border-[var(--aac-border)] pb-3 mb-4">
                    <span className="font-mono text-xs uppercase tracking-widest text-[var(--aac-primary)] font-bold">
                      Project Overview
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(null)}
                        className="w-8 h-8 rounded-lg bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                        aria-label="Close project"
                      >
                        <FaTimes className="text-xs" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    <p className="font-sans text-sm text-[var(--aac-text-primary)] leading-relaxed font-medium">
                      {selectedProject.desc || selectedProject.content}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-y-3 gap-x-6 my-2 py-4 border-y border-[var(--aac-border)] font-mono text-xs">
                    <div>
                      <span className="text-[var(--aac-text-secondary)] uppercase tracking-wider block text-xs font-bold mb-0.5">LAB</span>
                      <span className="text-[var(--aac-text-primary)] font-bold uppercase">{selectedProject.client || "AAC RESEARCH LAB"}</span>
                    </div>
                    <div>
                      <span className="text-[var(--aac-text-secondary)] uppercase tracking-wider block text-xs font-bold mb-0.5">FIELD</span>
                      <span className="text-[var(--aac-text-primary)] font-bold uppercase">{selectedProject.field || selectedProject.services}</span>
                    </div>
                    <div>
                      <span className="text-[var(--aac-text-secondary)] uppercase tracking-wider block text-xs font-bold mb-0.5">STACK</span>
                      <span className="text-[var(--aac-text-primary)] font-bold uppercase truncate block" title={selectedProject.services}>
                        {selectedProject.services || "HARDWARE & EDGE AI"}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--aac-text-secondary)] uppercase tracking-wider block text-xs font-bold mb-0.5">YEAR</span>
                      <span className="text-[var(--aac-primary)] font-extrabold uppercase">{selectedProject.year || "2024–2025"}</span>
                    </div>
                  </div>

                  <div className="pt-3">
                    <h2 className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl text-[var(--aac-text-primary)] tracking-tight leading-tight">
                      {selectedProject.title}
                    </h2>
                    <p className="font-sans text-sm text-[var(--aac-text-secondary)] mt-1.5 font-medium">
                      {selectedProject.subtitle}
                    </p>
                  </div>
                </div>

                {/* BOTTOM-RIGHT PANEL */}
                <div className="flex-1 bg-[var(--aac-surface)] border border-[var(--aac-border)] rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-y-auto">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[var(--aac-border)] pb-3 font-mono text-xs text-[var(--aac-text-secondary)] uppercase tracking-wider font-bold">
                      <span className="flex items-center gap-1.5 text-[var(--aac-teal)] font-bold">
                        <span className="w-2 h-2 rounded-full bg-[var(--aac-teal)]" />
                        Implementation Details
                      </span>
                      <span className="text-[var(--aac-text-secondary)]">AAC REPOSITORY</span>
                    </div>

                    <div className="font-sans text-sm text-[var(--aac-text-secondary)] leading-relaxed max-h-36 overflow-y-auto pr-2 custom-scroll">
                      <p className="text-[var(--aac-text-primary)] font-medium">
                        {selectedProject.content && selectedProject.content !== selectedProject.desc
                          ? selectedProject.content
                          : selectedProject.desc}
                      </p>

                      {selectedProject.team && (
                        <div className="mt-3 pt-3 border-t border-[var(--aac-border)] flex items-center gap-2 font-mono text-xs">
                          <span className="text-[var(--aac-burgundy)] uppercase font-bold">Team:</span>
                          <span className="text-[var(--aac-text-primary)] font-semibold">{selectedProject.team}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[var(--aac-border)] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--aac-text-secondary)] uppercase tracking-widest">
                      <span>Project Links</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {selectedProject.githubRepo && (
                        <a
                          href={selectedProject.githubRepo}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-teal)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-teal)] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                          aria-label="GitHub Repository"
                          title="Open GitHub Repository"
                        >
                          <FaGithub className="text-lg sm:text-xl" />
                        </a>
                      )}

                      {(selectedProject.link || selectedProject.demoLink) && (
                        <a
                          href={selectedProject.link || selectedProject.demoLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-teal)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-teal)] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                          aria-label="Live Project Page"
                          title="Open Live Project Page"
                        >
                          <FaGlobe className="text-lg sm:text-xl" />
                        </a>
                      )}

                      {(selectedProject.paperLink || selectedProject.services?.includes("PATENT")) && (
                        <a
                          href={selectedProject.paperLink || "/Patents"}
                          target={selectedProject.paperLink ? "_blank" : "_self"}
                          rel="noopener noreferrer"
                          className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-burgundy)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-burgundy)] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                          aria-label="Documentation / Patent"
                          title="View Patent / Research Docs"
                        >
                          <FaBookOpen className="text-base sm:text-lg" />
                        </a>
                      )}

                      <a
                        href={`/projects/${selectedProject.slug || selectedProject.id}`}
                        className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--aac-primary)] border border-[var(--aac-primary)] text-[var(--aac-primary-contrast)] hover:bg-[var(--aac-primary-hover)] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        aria-label="Direct Link"
                        title="Open Full Project Page"
                      >
                        <FaExternalLinkAlt className="text-base" />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleCopyProjectRef(selectedProject)}
                        className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-teal)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-teal)] flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        aria-label="Share / Copy Link"
                        title="Share Project"
                      >
                        {copiedRef ? (
                          <FaCheck className="text-[var(--aac-teal)] text-sm" />
                        ) : (
                          <FaShareAlt className="text-base" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        </div>
      )}
    </section>
  );
}
