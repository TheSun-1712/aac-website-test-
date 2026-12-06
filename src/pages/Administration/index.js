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
import { FaLinkedin, FaEnvelope, FaTimes } from "react-icons/fa";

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
 * Editorial portrait tile matching the screencast:
 * Square portrait with gold backing; Name + Role appear cleanly on hover.
 */
function PortraitTile({ person, index, totalCount, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={() => onClick(person)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative",
        width: totalCount <= 3 ? 195 : 168,
        height: totalCount <= 3 ? 205 : 176,
        borderRadius: 12,
        overflow: "hidden",
        cursor: "pointer",
        background: "var(--aac-surface, #36372F)",
        border: `2px solid ${hovered ? "var(--page-accent, #B9B4A3)" : "var(--aac-border, #535448)"}`,
        boxShadow: hovered
          ? "0 24px 48px rgba(185, 180, 163, 0.22)"
          : "0 14px 32px rgba(14, 14, 12, 0.34)",
        transform: hovered ? "scale(1.1) translateY(-6px)" : "scale(1)",
        zIndex: hovered ? 30 : 10,
        transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease, border-color 0.25s ease",
        animation: `adminCardIn 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(index * 0.06, 0.5)}s both`,
      }}
    >
      <img
        src={getMemberImage(person.image)}
        alt={person.name}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          transition: "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), filter 0.3s ease",
          transform: hovered ? "scale(1.06)" : "scale(1)",
          filter: hovered ? "contrast(1.05)" : "contrast(1)",
        }}
        onError={(e) => {
          e.target.src = "/images/AAC3.png";
        }}
      />

      {/* Hover Name + Role Overlay (matches screencast 00:08–00:19) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(8,9,12,0.92) 0%, rgba(8,9,12,0.35) 48%, transparent 100%)",
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.28s ease",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "14px 12px",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "Space Grotesk, sans-serif",
            fontWeight: 700,
            fontSize: 13.5,
            color: "#FAF6ED",
            lineHeight: 1.2,
            marginBottom: 3,
          }}
        >
          {person.name}
        </div>
        <div
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 9,
            color: "#A9C8F5",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            lineHeight: 1.3,
          }}
        >
          {person.occupation || person.designation || person.role || person.tier || "Member"}
        </div>
      </div>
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
        style={{
          minHeight: "100vh",
          background: "var(--bg)",
          color: "var(--cloud-white)",
          display: "flex",
          paddingTop: 84,
          scrollBehavior: "smooth",
        }}
      >
        {/* ATTACHED LEFT SIDEBAR */}
        <aside
          style={{
            width: 230,
            flexShrink: 0,
            position: "sticky",
            top: 84,
            height: "calc(100vh - 84px)",
            borderRight: "1px solid var(--garcy-border)",
            background: "var(--surface)",
            display: "flex",
            flexDirection: "column",
            padding: "28px 0",
            overflowY: "auto",
          }}
        >
          <div style={{ padding: "0 20px 16px", borderBottom: "1px solid var(--garcy-border)" }}>
            <div
              style={{
                fontFamily: "IBM Plex Mono, monospace",
                fontSize: 9,
                color: "var(--garcy-accent)",
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Administration
            </div>
            <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--cloud-white)" }}>
              Our People
            </div>
          </div>

          <nav style={{ padding: "16px 12px", flex: 1 }}>
            {CATEGORIES.map((cat) => (
              <div key={cat.id}>
                <button
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "none",
                    background: activeCategory === cat.id ? "rgba(49, 95, 155, 0.14)" : "transparent",
                    color: activeCategory === cat.id ? "var(--garcy-accent)" : "var(--garcy-hud)",
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                    borderLeft: activeCategory === cat.id ? "2px solid var(--garcy-accent)" : "2px solid transparent",
                    transition: "all 0.2s",
                    marginBottom: 2,
                  }}
                >
                  {cat.label}
                </button>

                {cat.id === "core" && activeCategory === "core" && (
                  <div style={{ padding: "6px 0 8px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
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
                          background: selectedYear === year ? "rgba(49, 95, 155, 0.12)" : "transparent",
                          color: selectedYear === year ? "var(--garcy-accent)" : "var(--garcy-hud)",
                          fontFamily: "IBM Plex Mono, monospace",
                          fontSize: 10,
                          fontWeight: selectedYear === year ? 700 : 400,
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
            ))}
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
              style={{
                fontFamily: "IBM Plex Mono, monospace",
                fontSize: 10,
                color: "var(--garcy-accent)",
                letterSpacing: "0.22em",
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
                      color: isLit ? "var(--garcy-accent)" : "var(--cloud-white)",
                      opacity: isLit ? 0.92 : 0.14,
                      textShadow: isLit ? "0 0 42px rgba(49, 95, 155, 0.3)" : "none",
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
                          stroke="var(--garcy-accent)"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeDasharray={segLen}
                          strokeDashoffset={segLen * (1 - prog)}
                          style={{
                            opacity: prog <= 0.01 ? 0 : 1,
                            filter: "drop-shadow(0 0 6px rgba(197, 155, 39, 0.45))",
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

      {/* Person Detail Modal */}
      {selectedPerson && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0,0,0,0.82)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
          onClick={() => setSelectedPerson(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--garcy-accent)",
              borderRadius: 20,
              width: "100%",
              maxWidth: 480,
              padding: 32,
              position: "relative",
              color: "var(--cloud-white)",
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedPerson(null)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                width: 32,
                height: 32,
                borderRadius: 8,
                background: "var(--bg)",
                border: "1px solid var(--garcy-border)",
                color: "var(--garcy-hud)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              aria-label="Close modal"
            >
              <FaTimes />
            </button>

            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", marginBottom: 20 }}>
              <div style={{ width: 72, height: 72, borderRadius: 12, overflow: "hidden", border: "2px solid var(--garcy-accent)", flexShrink: 0 }}>
                <img
                  src={getMemberImage(selectedPerson.image)}
                  alt={selectedPerson.name}
                  referrerPolicy="no-referrer"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={(e) => {
                    const imgEl = e.currentTarget;
                    if (
                      selectedPerson.image &&
                      !selectedPerson.image.startsWith("http") &&
                      !imgEl.dataset.triedThumb
                    ) {
                      imgEl.dataset.triedThumb = "1";
                      imgEl.src = `https://drive.google.com/thumbnail?id=${selectedPerson.image}&sz=w600`;
                      return;
                    }
                    imgEl.src = "/images/AAC3.png";
                  }}
                />
              </div>
              <div>
                <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 700, fontSize: 20, color: "var(--cloud-white)", marginBottom: 4 }}>
                  {selectedPerson.name}
                </div>
                <div style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 10, color: "var(--garcy-accent)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  {selectedPerson.occupation || selectedPerson.designation || selectedPerson.role || selectedPerson.tier || "Member"}
                </div>
                {selectedPerson.domain && (
                  <div style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 9, color: "var(--garcy-hud)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 2 }}>
                    {selectedPerson.domain}
                  </div>
                )}
              </div>
            </div>

            {selectedPerson.about && (
              <p style={{ color: "var(--garcy-hud)", fontFamily: "Inter, sans-serif", fontSize: 13, lineHeight: 1.7, marginBottom: 20 }}>
                {selectedPerson.about}
              </p>
            )}

            {selectedPerson.expertise && selectedPerson.expertise.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 9, color: "var(--garcy-accent)", textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 8 }}>
                  Expertise
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {selectedPerson.expertise.map((ex) => (
                    <span
                      key={ex}
                      style={{
                        padding: "3px 10px",
                        borderRadius: 6,
                        background: "rgba(49, 95, 155, 0.12)",
                        border: "1px solid rgba(49, 95, 155, 0.32)",
                        color: "var(--garcy-accent)",
                        fontFamily: "IBM Plex Mono, monospace",
                        fontSize: 10,
                      }}
                    >
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: "flex", gap: 10 }}>
              {selectedPerson.email && (
                <a
                  href={`mailto:${selectedPerson.email}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 8,
                    background: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.3)",
                    color: "#10B981",
                    textDecoration: "none",
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                >
                  <FaEnvelope /> Email
                </a>
              )}
              {selectedPerson.linkedin && (
                <a
                  href={selectedPerson.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 14px",
                    borderRadius: 8,
                    background: "rgba(10,102,194,0.1)",
                    border: "1px solid rgba(10,102,194,0.3)",
                    color: "#0A66C2",
                    textDecoration: "none",
                    fontFamily: "IBM Plex Mono, monospace",
                    fontSize: 10,
                    fontWeight: 600,
                  }}
                >
                  <FaLinkedin /> LinkedIn
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <GarcyFooter />
      <GarcyCommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <GarcyCaseStudies isOpen={caseStudiesOpen} onClose={() => setCaseStudiesOpen(false)} />
    </>
  );
}
