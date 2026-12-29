import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import Head from "next/head";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyLogoParticleField from "@/components/garcy/GarcyLogoParticleField";
import CoreCommitteeTree from "@/components/garcy/CoreCommitteeTree";
import { useDatabase } from "@/hooks/useDatabase";
import { coreCommitteeData, getAvailableYears } from "@/components/Data/coreCommitteeData";
import { mergeYearCommitteeMembers } from "@/components/Data/coreCommitteeTree";
import {
  FaLinkedin,
  FaEnvelope,
  FaTimes,
  FaGlobe,
  FaArrowLeft,
  FaExternalLinkAlt,
  FaShareAlt,
  FaCheck,
} from "react-icons/fa";

const instigatorData = [
  {
    id: "pandit",
    name: "Dr. S.N.N. Pandit",
    occupation: "FOUNDING MENTOR & INITIATOR",
    about:
      "Dr. S.N.N. Pandit was the founder head of the statistics department in Dibrugarh University, Assam. Dr. Pandit gave the idea of 'Advanced Academic Center' in 2004 as a forum to generate creative ideas involving faculty and students at the time of his visit to GRIET in 2003-04 when he had motivated faculty towards research. Dr. Pandit has also supervised 35 Ph.D scholars in a variety of domains. He was the founder director of Center Of Quantitative Methods at Osmania University.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100148/AAC-web/mentors/pandith_s8bqhh.jpg",
    tier: "FOUNDING MENTOR",
    expertise: ["Quantitative Methods", "Statistical Modeling", "Academic Architecture", "Ph.D. Supervision"],
    email: "aacgriet.org@gmail.com",
  },
  {
    id: "iyengar",
    name: "Dr. Satteluri R.K. Iyengar",
    occupation: "FOUNDING PILLAR & ACADEMIC DEAN",
    about:
      "Dr. S.R.K. Iyengar was professor at IIT Delhi in the department of Mathematics for over 38 years. Dr. Iyengar worked as a post-doctoral fellow at the Oxford University Computing Laboratory, U.K. He is the author of over half a dozen textbooks, which have won industrial acclaim. Dr. Iyengar served GRIET between 2004 to 2012 with distinction. He brought in good academic culture in the institute and was the first Dean of Academic Affairs at GRIET. Dr. Iyengar is one of the foundational pillars of the Advanced Academic Center.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100147/AAC-web/mentors/iyengar_dmrolm.jpg",
    tier: "FOUNDING PILLAR",
    expertise: ["Computational Mathematics", "Numerical Analysis", "Oxford Research", "Curriculum Standards"],
    email: "aacgriet.org@gmail.com",
  },
];

const headAdvisorData = [
  {
    id: "murthy",
    name: "Dr. Jandhyala N Murthy",
    occupation: "DIRECTOR, GRIET",
    about:
      "Dr. Jandhyala N Murthy after voluntarily taking retirement from the IAF as a Wing Commander in 2001, joined as a professor in the Department of Mechanical Engineering at GRIET. Later on taking up the position as the Director of GRIET since 31 January 2018, after a successful tenure as the Principal of GRIET since March 2004. His areas of interest span the Thermal Engineering domain, Gas Turbine Combustion Chambers, simulation, and education.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1752569355/AAC-web/mentors/jandhyala.png",
    tier: "DIRECTORATE",
    expertise: ["Aerospace Engineering", "Thermal Simulation", "Institutional Policy", "Gas Turbine Combustion"],
    email: "director@griet.ac.in",
  },
  {
    id: "praveen",
    name: "Dr. J Praveen",
    occupation: "PRINCIPAL, GRIET",
    about:
      "Dr. J Praveen has contributed to major research areas in Power Electronics and has published more than 80 research papers in reputed International and National Journals and Conferences. He is Registered as a PhD Guide at Department of Electrical and Electronics Engineering, J.N.T University. Along with other achievements, he received International Certification on 'High Impact Teaching Skills' by Dale Carnegie & Associates Inc. Trainers (USA), Mission 10x, Wipro Technologies.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100147/AAC-web/mentors/jpraveen_mzj4fp.jpg",
    tier: "PRINCIPAL",
    expertise: ["Power Electronics", "Renewable Energy", "JNTU PhD Guide", "Institutional Leadership"],
    email: "principal@griet.ac.in",
  },
  {
    id: "kiran",
    name: "Dr. Mamidi Kiran Kumar",
    occupation: "DEAN, AAC",
    about:
      "Dr. Mamidi Kiran Kumar, an Associate Professor in the Department of Artificial Intelligence and Machine Learning Engineering at Gokaraju Rangaraju Institute of Engineering and Technology (GRIET) in Hyderabad, is a Rajeev Gandhi National Fellowship awardee. Specializing in Area-based Localization Techniques for Wireless Sensor Networks with over a decade of academic and research experience.",
    image:
      "https://res.cloudinary.com/dltvvelmx/image/upload/v1694781872/kiran1610_hhgs1v.jpg",
    tier: "DEAN AAC",
    expertise: ["AI & ML Engineering", "Wireless Sensor Networks", "Localization", "Research Incubation"],
    email: "aacgriet.org@gmail.com",
    website: "https://drmamidikirankumar.vercel.app/",
  },
];

const advisorData = [
  {
    id: "arvind",
    name: "Dr. Arvind Vishnubhatla",
    occupation: "PROFESSOR, ECE GRIET",
    about:
      "Dr. Arvind Vishnubhatla is currently working as Professor at GRIET. His areas of research and interests include Signal Processing, Embedded Systems, and System Design. He worked on GSM switch Microlite Development of a Distributed digital control system for the automation of Steel plants.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100146/AAC-web/mentors/aravind_gnf36b.jpg",
    tier: "FACULTY ADVISOR",
    expertise: ["Signal Processing", "Embedded Systems", "System Automation", "Hardware Architectures"],
    email: "arvind@griet.ac.in",
  },
  {
    id: "madhav",
    name: "Dr. G.V.K. Madhav",
    occupation: "SYSTEMS ENGINEER, HPE HPC R&D",
    about:
      "Dr. G.V.K. Madhav works for HPE (Hewlett-Packard Enterprise) in the HPC (High Performance Computing) RnD division. For his Master's thesis he worked using GPUs for improving the performance of LiFE (Linear Fascicle Evaluation) software published at 'OHBM 2018 Conference'.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100147/AAC-web/mentors/madhav1_fuuehs.jpg",
    tier: "INDUSTRY ADVISOR",
    expertise: ["High Performance Computing", "GPU Acceleration", "HPE Systems", "Parallel Processing"],
    email: "aacgriet.org@gmail.com",
  },
  {
    id: "satish",
    name: "Mr. Satish Yellanki",
    occupation: "CORPORATE SPECIALIST & TRAINER",
    about:
      "Mr. Satish is a corporate specialist with an experience of about 22 years in the industry. He has provided solutions to diversified domains in healthcare, insurance, education, and hospitality with specialization in system analysis and solution-based architecture.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_400/v1664100153/AAC-web/mentors/sss_sv2h2p.jpg",
    tier: "CORPORATE SPECIALIST",
    expertise: ["System Analysis", "Solution Architecture", "Enterprise Scaling", "Corporate Training"],
    email: "aacgriet.org@gmail.com",
  },
  {
    id: "pradeep",
    name: "Mr. Pradeep Palelli",
    occupation: "CO-FOUNDER & CEO, THANOS TECH",
    about:
      "Mr. Pradeep brings professional leadership in autonomous aerial technologies and start-ups. Pradeep is responsible for business and operations at Thanos Technologies. He previously handled Operations, Service, and Sales across various technology ventures.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100150/AAC-web/mentors/pradeepp_j0e7p3.jpg",
    tier: "STARTUP MENTOR",
    expertise: ["Autonomous Aerial Vehicles", "Hardware Startup Ops", "UAV Systems", "Venture Building"],
    email: "aacgriet.org@gmail.com",
  },
  {
    id: "naresh",
    name: "Dr. Naresh Kumar Mallenahalli",
    occupation: "SCIENTIST, NRSC (ISRO)",
    about:
      "Dr. Naresh works in the software group of satellite data processing at National Remote Sensing Centre (ISRO), Hyderabad. His research interests include mathematical modeling, simulations, computational intelligence, and statistical machine learning.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100152/AAC-web/mentors/naresh_x933qn.png",
    tier: "ISRO SCIENTIST",
    expertise: ["Satellite Data Processing", "Remote Sensing Analytics", "Mathematical Modeling", "Machine Learning"],
    email: "aacgriet.org@gmail.com",
  },
  {
    id: "seshadri",
    name: "Shri Kidambi Seshadri",
    occupation: "SCIENTIST, NRSC ISRO/DOS",
    about:
      "Shri Kidambi Seshadri was the recipient of the 'ISRO award' for 2007 under the RGNDWM project. He worked as project manager in preparation of state-of-art groundwater prospects maps using Remote Sensing (RS) and GIS techniques, and headed Mineral Exploration Geo-environmental Studies.",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1664100151/AAC-web/mentors/seshadri_kdwupb.jpg",
    tier: "ISRO SCIENTIST",
    expertise: ["GIS & Geospatial Analysis", "Remote Sensing Maps", "Geo-Environmental R&D", "ISRO Research"],
    email: "aacgriet.org@gmail.com",
  },
];

const CATEGORIES = [
  { id: "instigators", label: "Instigators", line1: "Our", line2: "Instigators" },
  { id: "head-advisors", label: "Head Advisors", line1: "Head", line2: "Advisors" },
  { id: "advisors", label: "Advisors", line1: "Our", line2: "Advisors" },
  { id: "core", label: "Core Committee", line1: "The Core", line2: "Committee" },
];

function getMemberImage(image) {
  if (!image) return "/images/AAC3.png";
  if (image.startsWith("http")) return image;
  return `https://lh3.googleusercontent.com/d/${image}=w600`;
}

/**
 * Editorial portrait tile:
 * Square portrait with side floating quick-info card appearing cleanly beside the tile on hover.
 */
function PortraitTile({ person, index, totalCount, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [cardSide, setCardSide] = useState("right");
  const tileWrapRef = useRef(null);

  const handleMouseEnter = () => {
    if (tileWrapRef.current && typeof window !== "undefined") {
      const rect = tileWrapRef.current.getBoundingClientRect();
      setCardSide(rect.right + 285 > window.innerWidth ? "left" : "right");
    }
    setHovered(true);
  };

  const roleText = person.occupation || person.designation || person.role || person.tier || "Member";
  const shortAbout = person.about
    ? person.about.length > 130
      ? `${person.about.slice(0, 127).trim()}...`
      : person.about
    : "Leadership & Mentor at Advanced Academic Center, GRIET.";

  return (
    <div
      ref={tileWrapRef}
      onClick={() => onClick(person)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: totalCount <= 3 ? 195 : 168,
        height: totalCount <= 3 ? 205 : 176,
        borderRadius: 12,
        overflow: "visible",
        cursor: "pointer",
        zIndex: hovered ? 50 : 10,
        animation: `adminCardIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(index * 0.06, 0.5)}s both`,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 12,
          overflow: "hidden",
          background: "var(--aac-surface)",
          border: `2px solid ${hovered ? "var(--aac-primary)" : "var(--aac-border)"}`,
          boxShadow: hovered
            ? "0 24px 48px rgba(0, 0, 0, 0.45)"
            : "0 14px 32px rgba(14, 14, 12, 0.34)",
          transform: hovered ? "scale(1.06) translateY(-4px)" : "scale(1)",
          transition: "transform 0.32s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.32s ease, border-color 0.25s ease",
        }}
      >
        <img
          src={getMemberImage(person.image)}
          alt={person.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "top center",
            display: "block",
            transition: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
            transform: hovered ? "scale(1.05)" : "scale(1)",
          }}
          onError={(e) => {
            e.target.src = "/images/AAC3.png";
          }}
        />
        <div
          className="aac-on-photo"
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(8,9,12,0.88) 0%, rgba(8,9,12,0.22) 42%, transparent 100%)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "11px 11px",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: "Space Grotesk, sans-serif",
              fontWeight: 700,
              fontSize: 13.5,
              color: "#F7F5F0",
              lineHeight: 1.2,
            }}
          >
            {person.name}
          </div>
          <div
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: 12,
              fontWeight: 600,
              color: "#F7F5F0",
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              marginTop: 2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {roleText}
          </div>
        </div>
      </div>

      {/* Hover Side Quick-Info Card beside Portrait */}
      {hovered && (
        <div
          className={`hidden md:flex flex-col gap-2 w-[264px] p-3.5 rounded-xl border shadow-2xl pointer-events-none ${
            cardSide === "left" ? "right-full mr-3.5" : "left-full ml-3.5"
          }`}
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            background: "var(--aac-surface)",
            backdropFilter: "blur(12px)",
            borderColor: "var(--aac-primary)",
            zIndex: 60,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase tracking-wider font-bold" style={{ color: "var(--aac-primary)" }}>
              {person.tier || "AAC Leadership"}
            </span>
            {person.website && (
              <span
                className="font-mono text-xs font-bold px-2 py-0.5 rounded border"
                style={{
                  background: "color-mix(in srgb, var(--aac-primary) 16%, var(--aac-bg-elevated))",
                  color: "var(--aac-primary)",
                  borderColor: "color-mix(in srgb, var(--aac-primary) 40%, transparent)",
                }}
              >
                Web Profile
              </span>
            )}
          </div>
          <div className="font-sans font-bold text-sm leading-snug" style={{ color: "var(--aac-text-primary)" }}>
            {person.name}
          </div>
          <div className="font-mono text-xs uppercase font-bold" style={{ color: "var(--aac-teal)" }}>
            {roleText}
          </div>
          <p className="font-sans text-sm font-medium leading-relaxed" style={{ color: "var(--aac-text-secondary)" }}>
            {shortAbout}
          </p>
          {Array.isArray(person.expertise) && person.expertise.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {person.expertise.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded border font-mono text-xs font-semibold"
                  style={{
                    background: "var(--aac-bg-elevated)",
                    borderColor: "var(--aac-border)",
                    color: "var(--aac-burgundy)",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <div
            className="pt-1.5 border-t font-mono text-xs font-bold uppercase tracking-wider"
            style={{ borderColor: "var(--aac-border)", color: "var(--aac-primary)" }}
          >
            Click portrait for full profile &rarr;
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdministrationPage() {
  const { data: dbCommittee } = useDatabase("corecommittee");
  const [activeCategory, setActiveCategory] = useState("instigators");
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const [hoveredLine, setHoveredLine] = useState(null);
  const stageRef = useRef(null);
  const tileRefs = useRef([]);
  const segPathRefs = useRef([]);
  const [connectorData, setConnectorData] = useState({ segments: [], width: 0, height: 0 });
  const [segLengths, setSegLengths] = useState([]);
  const [segProgresses, setSegProgresses] = useState([]);

  const availableYears = useMemo(() => {
    const staticYears = getAvailableYears();
    const dbYears = (dbCommittee || []).map((m) => String(m.year)).filter(Boolean);
    const set = new Set([...dbYears, ...staticYears]);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [dbCommittee]);

  const [selectedYear, setSelectedYear] = useState(availableYears[0] || "2025");

  useEffect(() => {
    if (availableYears.length > 0 && !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  const currentMembers = useMemo(() => {
    if (activeCategory === "instigators") return instigatorData;
    if (activeCategory === "head-advisors") return headAdvisorData;
    if (activeCategory === "advisors") return advisorData;
    if (activeCategory === "core") {
      const staticMembers = coreCommitteeData[selectedYear] || [];
      const dynamicMembers = (dbCommittee || []).filter(
        (m) => String(m.year) === String(selectedYear)
      );
      return mergeYearCommitteeMembers(dynamicMembers, staticMembers);
    }
    return [];
  }, [activeCategory, selectedYear, dbCommittee]);

  const currentCategory = CATEGORIES.find((c) => c.id === activeCategory);

  // Compute individual border-to-border curved SVG segments connecting portraits in sequence
  const computeConnectorPath = useCallback(() => {
    const stageEl = stageRef.current;
    if (activeCategory === "core" || !stageEl || currentMembers.length < 2) {
      setConnectorData({ segments: [], width: 0, height: 0 });
      setSegLengths([]);
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const rects = [];

    for (let i = 0; i < currentMembers.length; i++) {
      const el = tileRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      rects.push({
        left: r.left - stageRect.left,
        top: r.top - stageRect.top,
        width: r.width,
        height: r.height,
        cx: r.left - stageRect.left + r.width / 2,
        cy: r.top - stageRect.top + r.height / 2,
      });
    }

    if (rects.length < 2) {
      setConnectorData({ segments: [], width: stageRect.width, height: stageRect.height });
      setSegLengths([]);
      return;
    }

    const borderPoint = (rect, tx, ty) => {
      const dx = tx - rect.cx;
      const dy = ty - rect.cy;
      if (dx === 0 && dy === 0) return { x: rect.cx, y: rect.cy };
      const hw = rect.width / 2;
      const hh = rect.height / 2;
      const scale = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
      return { x: rect.cx + dx * scale, y: rect.cy + dy * scale };
    };

    const segments = [];
    for (let i = 0; i < rects.length - 1; i++) {
      const a = rects[i];
      const b = rects[i + 1];
      const start = borderPoint(a, b.cx, b.cy);
      const end = borderPoint(b, a.cx, a.cy);
      const midY = (start.y + end.y) / 2;
      const curveDx = (end.x - start.x) * 0.25;
      const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${(start.x + curveDx).toFixed(1)} ${midY.toFixed(1)}, ${(end.x - curveDx).toFixed(1)} ${midY.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      segments.push({ d });
    }

    setConnectorData({
      segments,
      width: stageRect.width,
      height: stageRect.height,
    });
  }, [activeCategory, currentMembers]);

  // Measure each segment's path length individually
  useEffect(() => {
    if (connectorData.segments.length === 0) {
      setSegLengths([]);
      return;
    }
    const lengths = connectorData.segments.map((_, idx) => {
      const el = segPathRefs.current[idx];
      if (!el) return 0;
      try {
        return el.getTotalLength();
      } catch {
        return 0;
      }
    });
    setSegLengths(lengths);
  }, [connectorData.segments]);

  // Recompute path on category/year change and resize
  useEffect(() => {
    tileRefs.current = tileRefs.current.slice(0, currentMembers.length);
    segPathRefs.current = segPathRefs.current.slice(0, Math.max(0, currentMembers.length - 1));
    const raf = requestAnimationFrame(() => computeConnectorPath());
    const timer = setTimeout(computeConnectorPath, 150);

    const observer = typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => computeConnectorPath())
      : null;
    if (observer && stageRef.current) observer.observe(stageRef.current);
    window.addEventListener("resize", computeConnectorPath);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", computeConnectorPath);
    };
  }, [computeConnectorPath, activeCategory, selectedYear, currentMembers.length]);

  // Reset scroll to top on section switch so connector path starts hidden
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setSegProgresses([]);
  }, [activeCategory, selectedYear]);

  // Drive each segment (i -> i+1) systematically as scroll reaches image i+1
  useEffect(() => {
    const count = connectorData.segments.length;
    if (count === 0) {
      setSegProgresses([]);
      return;
    }

    const updateScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (y <= 6) {
        setSegProgresses(new Array(count).fill(0));
        return;
      }

      const maxScroll = Math.max(
        220,
        document.documentElement.scrollHeight - window.innerHeight - 160
      );
      const scrollRatio = Math.min(1, Math.max(0, y / maxScroll));
      const sliceStep = 1 / count;
      const vh = window.innerHeight || 800;

      const next = [];
      for (let i = 0; i < count; i++) {
        const targetEl = tileRefs.current[i + 1];
        const scrollSlice = Math.min(1, Math.max(0, (scrollRatio - i * sliceStep) / sliceStep));

        let viewportProgress = scrollSlice;
        if (targetEl) {
          const r = targetEl.getBoundingClientRect();
          const cy = r.top + r.height / 2;
          // Draw only as target portrait enters/ascends through the viewport focal zone
          const vp = Math.min(1, Math.max(0, (vh * 0.9 - cy) / (vh * 0.38)));
          viewportProgress = Math.min(vp, scrollSlice);
        }

        // Strict sequential gating: segment i stays 0 until segment i-1 is >= 85% drawn
        if (i > 0 && (next[i - 1] || 0) < 0.85) {
          next.push(0);
        } else {
          next.push(viewportProgress);
        }
      }

      setSegProgresses(next);
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("resize", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("resize", updateScroll);
    };
  }, [connectorData.segments.length, activeCategory, selectedYear]);

  // Wide asymmetric slot placement so portraits never sit side-by-side and background text shines between them
  const getScatterSlotClass = (idx, count) => {
    if (count === 2) {
      return idx === 0 ? "scatter-2-a" : "scatter-2-b";
    }
    if (count === 3) {
      if (idx === 0) return "scatter-3-a";
      if (idx === 1) return "scatter-3-b";
      return "scatter-3-c";
    }
    // Alternating left / right / staggered vertical offsets for 4+ members
    const pattern = ["scatter-n-0", "scatter-n-1", "scatter-n-2", "scatter-n-3"];
    return pattern[idx % pattern.length];
  };

  return (
    <>
      <Head>
        <title>Administration // AAC GRIET</title>
        <meta name="description" content="Meet the minds behind Advanced Academic Center GRIET." />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <GarcyNavbar
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCaseStudies={() => setCaseStudiesOpen(true)}
      />

      <div
        className="stage admin-page"
        style={{
          minHeight: "100vh",
          background: "var(--aac-bg)",
          color: "var(--aac-text-primary)",
          display: "flex",
          paddingTop: "var(--aac-header-height, 96px)",
          scrollBehavior: "smooth",
        }}
      >
        {/* ATTACHED LEFT SIDEBAR */}
        <aside
          style={{
            width: 240,
            flexShrink: 0,
            position: "sticky",
            top: "var(--aac-header-height, 96px)",
            height: "calc(100vh - var(--aac-header-height, 96px))",
            borderRight: "1px solid var(--aac-border)",
            background: "var(--aac-surface)",
            display: "flex",
            flexDirection: "column",
            padding: "28px 0",
            overflowY: "auto",
          }}
        >
          <div style={{ padding: "0 20px 16px", borderBottom: "1px solid var(--aac-border)" }}>
            <div
              style={{
                fontFamily: "IBM Plex Mono, monospace",
                fontSize: 12,
                color: "var(--aac-teal)",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Administration
            </div>
            <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 800, fontSize: 16, color: "var(--aac-text-primary)" }}>
              Our People
            </div>
          </div>

          <nav style={{ padding: "16px 12px", flex: 1 }}>
            {CATEGORIES.map((cat, catIdx) => {
              const triadTones = [
                "var(--aac-primary)",
                "var(--aac-teal)",
                "var(--aac-burgundy)",
                "var(--aac-primary-hover)",
              ];
              const tone = triadTones[catIdx % triadTones.length];
              const isActive = activeCategory === cat.id;
              return (
                <div key={cat.id}>
                  <button
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      borderRadius: 10,
                      border: isActive ? `1px solid ${tone}` : "1px solid transparent",
                      background: isActive ? tone : "transparent",
                      color: isActive ? "var(--aac-primary-contrast)" : "var(--aac-text-secondary)",
                      fontFamily: "IBM Plex Mono, monospace",
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                      transition: "all 0.2s",
                      marginBottom: 4,
                    }}
                  >
                    {cat.label}
                  </button>

                  {cat.id === "core" && activeCategory === "core" && (
                    <div style={{ padding: "6px 0 8px 14px", display: "flex", flexDirection: "column", gap: 3 }}>
                      {availableYears.map((year) => (
                        <button
                          key={year}
                          type="button"
                          onClick={() => setSelectedYear(year)}
                          style={{
                            textAlign: "left",
                            padding: "6px 10px",
                            borderRadius: 7,
                            border: "none",
                            background: selectedYear === year ? "color-mix(in srgb, var(--aac-teal) 18%, var(--aac-bg-elevated))" : "transparent",
                            color: selectedYear === year ? "var(--aac-teal)" : "var(--aac-text-secondary)",
                            fontFamily: "IBM Plex Mono, monospace",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            transition: "all 0.15s",
                          }}
                        >
                          {year}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* CENTERED EDITORIAL STAGE */}
        <main
          style={{
            flex: 1,
            padding: "40px 32px 180px",
            position: "relative",
            scrollBehavior: "smooth",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            minHeight: "135vh",
          }}
        >
          {/* Open Upper-Right Whitespace: Interactive 3D Particle Disintegration AAC Letters */}
          <div
            className="hidden md:block"
            style={{
              position: "absolute",
              top: 24,
              right: 28,
              width: 240,
              height: 120,
              zIndex: 15,
              pointerEvents: "auto",
            }}
          >
            <GarcyLogoParticleField logoSrc="/images/aac-letters.jpg" reactToScroll />
          </div>
          {/* Subtitle tag */}
          <div
            style={{
              position: "relative",
              zIndex: 5,
              textAlign: "center",
              marginBottom: 24,
            }}
          >
            <span
              className="px-3.5 py-1.5 rounded-full"
              style={{
                fontFamily: "IBM Plex Mono, monospace",
                fontSize: 12,
                background: "color-mix(in srgb, var(--aac-burgundy) 16%, var(--aac-surface))",
                border: "1px solid color-mix(in srgb, var(--aac-burgundy) 45%, var(--aac-border))",
                color: "var(--aac-burgundy)",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              AAC // {activeCategory === "core" ? `Core Committee ${selectedYear}` : currentCategory?.label}
            </span>
          </div>

          {/* CENTER STAGE: Giant 2-Line Interactive Serif Text + Portraits / Core Org Tree */}
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: activeCategory === "core" ? 1240 : 1060,
              minHeight: currentMembers.length <= 3 ? 460 : 540,
              display: "flex",
              alignItems: activeCategory === "core" ? "flex-start" : "center",
              justifyContent: "center",
            }}
          >
            {/* Giant 2-Line Interactive Background Serif Typography (Hover highlights, click stays on page) */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: activeCategory === "core" ? "flex-start" : "center",
                paddingTop: activeCategory === "core" ? 42 : 0,
                textAlign: "center",
                zIndex: 1,
                userSelect: "none",
                pointerEvents: "auto",
              }}
            >
              {[currentCategory?.line1, currentCategory?.line2].map((line, lineIdx) => {
                const isLit = hoveredLine === lineIdx;
                const lineTone = lineIdx === 0 ? "var(--aac-primary)" : "var(--aac-teal)";
                return (
                  <div
                    key={lineIdx}
                    onMouseEnter={() => setHoveredLine(lineIdx)}
                    onMouseLeave={() => setHoveredLine(null)}
                    style={{
                      fontFamily: "Playfair Display, Georgia, serif",
                      fontStyle: "italic",
                      fontWeight: 700,
                      fontSize: "clamp(64px, 12.5vw, 172px)",
                      lineHeight: 0.92,
                      letterSpacing: isLit ? "0.01em" : "-0.025em",
                      color: isLit ? lineTone : "var(--aac-text-primary)",
                      opacity: isLit ? 0.92 : 0.16,
                      textShadow: isLit ? `0 0 42px color-mix(in srgb, ${lineTone} 35%, transparent)` : "none",
                      transform: isLit ? "scale(1.03)" : "scale(1)",
                      transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                  >
                    {line}
                  </div>
                );
              })}
            </div>

            {activeCategory === "core" ? (
              <div style={{ position: "relative", zIndex: 10, width: "100%" }}>
                <CoreCommitteeTree
                  key={`tree-${selectedYear}`}
                  members={currentMembers}
                  year={selectedYear}
                  onSelectPerson={setSelectedPerson}
                />
              </div>
            ) : (
              /* Centered Scattered / Staggered Portraits Floating Over Giant Text */
              <div
                ref={stageRef}
                key={`${activeCategory}-${selectedYear}`}
                className={`admin-scatter-stage ${
                  currentMembers.length === 2
                    ? "admin-scatter-two"
                    : currentMembers.length === 3
                    ? "admin-scatter-three"
                    : "admin-scatter-many"
                }`}
                style={{
                  position: "relative",
                  zIndex: 10,
                  width: "100%",
                  maxWidth: 960,
                  pointerEvents: "none",
                }}
              >
                {/* Per-Segment Scroll-Driven SVG Connector Path (appears one image at a time) */}
                {connectorData.segments.length > 0 && connectorData.width > 0 && (
                  <svg
                    width={connectorData.width}
                    height={connectorData.height}
                    viewBox={`0 0 ${connectorData.width} ${connectorData.height}`}
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      pointerEvents: "none",
                      zIndex: 5,
                    }}
                  >
                    {connectorData.segments.map((seg, idx) => {
                      const segLen = segLengths[idx] || 1;
                      const prog = segProgresses[idx] || 0;
                      return (
                        <path
                          key={idx}
                          ref={(el) => {
                            segPathRefs.current[idx] = el;
                          }}
                          d={seg.d}
                          fill="none"
                          stroke="var(--aac-primary)"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeDasharray={segLen}
                          strokeDashoffset={segLen * (1 - prog)}
                          style={{
                            opacity: prog <= 0.01 ? 0 : 1,
                            filter: "drop-shadow(0 0 6px color-mix(in srgb, var(--aac-primary) 45%, transparent))",
                            transition: "opacity 0.15s ease",
                          }}
                        />
                      );
                    })}
                  </svg>
                )}

                {currentMembers.map((person, idx) => (
                  <div
                    key={person.id || person.name || idx}
                    ref={(el) => {
                      tileRefs.current[idx] = el;
                    }}
                    className={getScatterSlotClass(idx, currentMembers.length)}
                    style={{ pointerEvents: "auto", position: "relative", zIndex: 10 }}
                  >
                    <PortraitTile
                      person={person}
                      index={idx}
                      totalCount={currentMembers.length}
                      onClick={setSelectedPerson}
                    />
                  </div>
                ))}
                {currentMembers.length === 0 && (
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      textAlign: "center",
                      padding: "80px 0",
                      color: "var(--garcy-hud)",
                      fontFamily: "IBM Plex Mono, monospace",
                      fontSize: 12,
                    }}
                  >
                    No members found for {selectedYear}.
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      <style>{`
        @keyframes adminCardIn {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .admin-scatter-stage {
          display: grid;
          justify-items: center;
          align-items: start;
          padding: 36px 24px 80px;
        }

        .admin-scatter-two {
          grid-template-columns: 1fr 1fr;
          min-height: 460px;
          gap: 48px;
        }
        .scatter-2-a {
          justify-self: start;
          margin-top: 0px;
        }
        .scatter-2-b {
          justify-self: end;
          margin-top: 210px;
        }

        .admin-scatter-three {
          grid-template-columns: repeat(3, 1fr);
          min-height: 500px;
          gap: 40px;
        }
        .scatter-3-a {
          justify-self: start;
          margin-top: 0px;
        }
        .scatter-3-b {
          justify-self: center;
          margin-top: 230px;
        }
        .scatter-3-c {
          justify-self: end;
          margin-top: 32px;
        }

        .admin-scatter-many {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          row-gap: 96px;
          column-gap: 140px;
        }
        .scatter-n-0 {
          justify-self: start;
          margin-top: 0px;
          margin-left: 10%;
        }
        .scatter-n-1 {
          justify-self: end;
          margin-top: 110px;
          margin-right: 10%;
        }
        .scatter-n-2 {
          justify-self: center;
          margin-top: 16px;
          margin-left: 18%;
        }
        .scatter-n-3 {
          justify-self: end;
          margin-top: 90px;
          margin-right: 22%;
        }

        @media (max-width: 768px) {
          .admin-scatter-two,
          .admin-scatter-three,
          .admin-scatter-many {
            grid-template-columns: 1fr;
            gap: 36px;
            min-height: auto;
          }
          .scatter-2-a, .scatter-2-b,
          .scatter-3-a, .scatter-3-b, .scatter-3-c,
          .scatter-n-0, .scatter-n-1, .scatter-n-2, .scatter-n-3 {
            justify-self: center;
            margin: 0;
          }
        }
      `}</style>

      {/* Projects-Style Split Detailed View Modal */}
      {selectedPerson && (() => {
        const isKiranSir =
          selectedPerson.id === "kiran" ||
          String(selectedPerson.name || "").toLowerCase().includes("kiran kumar");
        const websiteUrl =
          selectedPerson.website ||
          (isKiranSir ? "https://drmamidikirankumar.vercel.app/" : "");
        const roleLabel =
          selectedPerson.occupation ||
          selectedPerson.designation ||
          selectedPerson.role ||
          selectedPerson.tier ||
          "AAC Member";
        const tierLabel =
          selectedPerson.tier ||
          (activeCategory === "core" ? `CORE COMMITTEE ${selectedYear}` : currentCategory?.label || "LEADERSHIP");
        const domainLabel =
          selectedPerson.domain || selectedPerson.department || "Advanced Academic Center, GRIET";
        const bioText =
          selectedPerson.about ||
          `${selectedPerson.name} serves as ${roleLabel} at the Advanced Academic Center (AAC), GRIET Hyderabad, guiding interdisciplinary student research and technical cohorts.`;

        return (
          <div
            className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedPerson(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[1340px] my-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch min-h-[520px] lg:min-h-[620px]"
            >
              {/* LEFT COLUMN: LARGE FULL-HEIGHT PORTRAIT */}
              <div
                className="lg:col-span-5 h-[400px] sm:h-[480px] lg:h-auto relative rounded-2xl sm:rounded-3xl overflow-hidden border shadow-2xl flex flex-col justify-between"
                style={{
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                }}
              >
                <img
                  src={getMemberImage(selectedPerson.image)}
                  alt={selectedPerson.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top absolute inset-0 select-none"
                  onError={(e) => {
                    const imgEl = e.currentTarget;
                    if (
                      selectedPerson.image &&
                      !selectedPerson.image.startsWith("http") &&
                      !imgEl.dataset.triedThumb
                    ) {
                      imgEl.dataset.triedThumb = "1";
                      imgEl.src = `https://drive.google.com/thumbnail?id=${selectedPerson.image}&sz=w800`;
                      return;
                    }
                    imgEl.src = "/images/AAC3.png";
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/55 pointer-events-none" />

                {/* Top Bar over Portrait */}
                <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPerson(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border font-sans text-xs font-bold transition-all cursor-pointer shadow-lg"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaArrowLeft className="text-xs" style={{ color: "var(--aac-primary)" }} />
                    <span>Back to Administration</span>
                  </button>

                  <span
                    className="px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider font-bold"
                    style={{
                      background: "var(--aac-primary)",
                      color: "var(--aac-primary-contrast)",
                    }}
                  >
                    {tierLabel}
                  </span>
                </div>

                {/* Bottom Caption over Portrait */}
                <div className="relative z-10 p-5 sm:p-6 aac-on-photo">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] font-bold">
                    aac // griet administration
                  </div>
                  <div className="font-sans font-bold text-xl text-white mt-0.5">
                    {selectedPerson.name}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: STACKED TOP & BOTTOM EDITORIAL PANELS */}
              <div className="lg:col-span-7 flex flex-col gap-4 lg:gap-5 min-h-0">
                {/* TOP-RIGHT PANEL: OVERVIEW, SPEC GRID & TITLE */}
                <div
                  className="aac-emboss-card border rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative"
                  style={{
                    background: "var(--aac-surface)",
                    borderColor: "var(--aac-border)",
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-3 mb-4"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <span
                      className="font-mono text-xs uppercase tracking-widest font-bold"
                      style={{ color: "var(--aac-primary)" }}
                    >
                      Member Dossier
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedPerson(null)}
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors"
                      style={{
                        background: "var(--aac-bg-elevated)",
                        borderColor: "var(--aac-border)",
                        color: "var(--aac-text-secondary)",
                      }}
                      aria-label="Close modal"
                    >
                      <FaTimes className="text-xs" />
                    </button>
                  </div>

                  <div className="pt-1 mb-4">
                    <h2
                      className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {selectedPerson.name}
                    </h2>
                    <p
                      className="font-mono text-xs sm:text-sm mt-1.5 font-bold uppercase tracking-wider"
                      style={{ color: "var(--aac-teal)" }}
                    >
                      {roleLabel}
                    </p>
                  </div>

                  <div
                    className="grid grid-cols-2 gap-y-3 gap-x-6 py-4 border-t font-mono text-xs"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <div>
                      <span
                        className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        DESIGNATION
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {roleLabel}
                      </span>
                    </div>
                    <div>
                      <span
                        className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        CATEGORY / TIER
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {tierLabel}
                      </span>
                    </div>
                    <div>
                      <span
                        className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        DOMAIN / WING
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {domainLabel}
                      </span>
                    </div>
                    <div>
                      <span
                        className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        INSTITUTION
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-burgundy)" }}>
                        AAC // GRIET
                      </span>
                    </div>
                  </div>
                </div>

                {/* BOTTOM-RIGHT PANEL: BIOGRAPHY, EXPERTISE & ACTION LINKS */}
                <div
                  className="aac-emboss-card flex-1 border rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl"
                  style={{
                    background: "var(--aac-surface)",
                    borderColor: "var(--aac-border)",
                  }}
                >
                  <div className="space-y-4">
                    <div
                      className="flex items-center justify-between border-b pb-3 font-mono text-xs uppercase tracking-wider font-bold"
                      style={{
                        borderColor: "var(--aac-border)",
                        color: "var(--aac-text-secondary)",
                      }}
                    >
                      <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--aac-teal)" }}>
                        <span className="w-2 h-2 rounded-full" style={{ background: "var(--aac-teal)" }} />
                        Biography &amp; Contributions
                      </span>
                      <span>AAC RECORD</span>
                    </div>

                    <p
                      className="font-sans text-sm font-medium leading-relaxed max-h-40 overflow-y-auto pr-2"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {bioText}
                    </p>

                    {selectedPerson.expertise && selectedPerson.expertise.length > 0 && (
                      <div className="pt-2">
                        <div
                          className="font-mono text-xs uppercase tracking-wider mb-2 font-bold"
                          style={{ color: "var(--aac-burgundy)" }}
                        >
                          Areas of Expertise
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPerson.expertise.map((ex, eIdx) => {
                            const tagTone = eIdx % 2 === 0 ? "var(--aac-primary)" : "var(--aac-teal)";
                            return (
                              <span
                                key={ex}
                                className="px-2.5 py-1 rounded-lg border font-mono text-xs font-bold"
                                style={{
                                  background: `color-mix(in srgb, ${tagTone} 12%, var(--aac-bg-elevated))`,
                                  borderColor: `color-mix(in srgb, ${tagTone} 35%, var(--aac-border))`,
                                  color: tagTone,
                                }}
                              >
                                {ex}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Tactile Projects-Style Links Bar */}
                  <div
                    className="pt-5 mt-5 border-t flex flex-wrap items-center justify-between gap-3"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <span
                      className="font-mono text-xs font-bold uppercase tracking-widest"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      Connect &amp; Profiles
                    </span>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {websiteUrl && (
                        <a
                          href={websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-mono text-xs font-bold uppercase tracking-wider transition-all shadow-md"
                          style={{
                            background: "var(--aac-primary)",
                            borderColor: "var(--aac-primary)",
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          <FaGlobe className="text-sm" />
                          <span>Faculty Portfolio</span>
                          <FaExternalLinkAlt className="text-xs" />
                        </a>
                      )}

                      {selectedPerson.email && (
                        <a
                          href={`mailto:${selectedPerson.email}`}
                          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-mono text-xs font-semibold transition-all"
                          style={{
                            background: "var(--aac-bg-elevated)",
                            borderColor: "var(--aac-border)",
                            color: "var(--aac-text-primary)",
                          }}
                          title="Send Email"
                        >
                          <FaEnvelope style={{ color: "var(--aac-teal)" }} />
                          <span>Email</span>
                        </a>
                      )}

                      {selectedPerson.linkedin && (
                        <a
                          href={selectedPerson.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border font-mono text-xs font-semibold transition-all"
                          style={{
                            background: "var(--aac-bg-elevated)",
                            borderColor: "var(--aac-border)",
                            color: "var(--aac-text-primary)",
                          }}
                          title="Open LinkedIn Profile"
                        >
                          <FaLinkedin style={{ color: "var(--aac-primary)" }} />
                          <span>LinkedIn</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (typeof window !== "undefined") {
                            navigator.clipboard?.writeText(websiteUrl || window.location.href);
                          }
                        }}
                        className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-text-secondary)",
                        }}
                        title="Copy Profile URL"
                        aria-label="Copy Profile URL"
                      >
                        <FaShareAlt className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      <GarcyFooter />
      <GarcyCommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <GarcyCaseStudies isOpen={caseStudiesOpen} onClose={() => setCaseStudiesOpen(false)} />
    </>
  );
}
