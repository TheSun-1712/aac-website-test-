import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import Garcy3DZoomGallery from "@/components/garcy/Garcy3DZoomGallery";
import { useDatabase } from "@/hooks/useDatabase";
import {
  FaLightbulb,
  FaSearch,
  FaTimes,
  FaCalendarAlt,
  FaCheckCircle,
  FaExternalLinkAlt,
  FaFileContract,
} from "react-icons/fa";

export default function PatentsPage() {
  const { data: patentsData } = useDatabase("patents");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedPatent, setSelectedPatent] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const defaultPatents = [
    {
      id: "automated-pill-reminder",
      title: "Automated Electronic Pill Reminder Device (Patent 201941002559)",
      shortTitle: "Automated Electronic Pill Reminder Device",
      category: "Biomedical Devices",
      status: "OFFICIALLY PUBLISHED",
      patentOffice: "Indian Patent Office",
      applicationNumber: "201941002559",
      date: "2019",
      image: "/images/AAC1.png",
      registry: "Indian Patent Office & AAC IP Cell",
      inventors: [
        "Yelma Chethan Reddy",
        "Alence Abhinay",
        "B.S.V.S Anoop",
        "M Srikanth",
        "D. Naga pavan",
        "G Pradeep Reddy",
      ],
      description:
        "An innovative automated electronic device reminding consumption of pills scheduled and missed schedules with two-way confirmation and modular replaceable compartment layers.",
    },
    {
      id: "smart-glove-sign-language",
      title: "Smart Glove for Sign Language Translation (Patent 202041038106)",
      shortTitle: "Smart Glove for Sign Language Translation",
      category: "Assistive Technology",
      status: "OFFICIALLY PUBLISHED",
      patentOffice: "Indian Patent Office",
      applicationNumber: "202041038106",
      date: "2020",
      image: "/images/AAC3.png",
      registry: "Indian Patent Office & AAC IP Cell",
      inventors: [
        "Jashwanth Kranthi Bopanna",
        "Santosh Sanjeev",
        "Bharath Varma Kantheti",
        "Gowtham Sai Ponnekanti",
        "Suhas Gangireddy",
        "G Pradeep Reddy",
      ],
      description:
        "Wearable sensor glove mapping 5-finger flex angles and inertial telemetry to synthesize sign language into real-time spoken audio and on-screen text.",
    },
    {
      id: "uav-collision-avoidance",
      title: "Autonomous Collision-Avoidance Aerial Quadcopter Array",
      shortTitle: "Autonomous Collision-Avoidance Drone Array",
      category: "Robotics & Drones",
      status: "PUBLICATION PENDING",
      patentOffice: "Indian Patent Office",
      applicationNumber: "202341018942",
      date: "2023",
      image: "/images/pic.webp",
      registry: "AAC Autonomous Systems Cell",
      inventors: ["AAC UAV Team", "Faculty Advisory", "Student Fellows"],
      description:
        "Distributed multi-sensor proximity mesh and low-latency flight computer for autonomous swarm collision avoidance in tight indoor corridors without GPS telemetry.",
    },
    {
      id: "solar-micro-inverter",
      title: "Solar Micro-Inverter with Peer-to-Peer Load Balancing",
      shortTitle: "Solar Micro-Inverter with P2P Balancing",
      category: "Clean Energy & IoT",
      status: "PROVISIONAL FILED",
      patentOffice: "Indian Patent Office",
      applicationNumber: "202241045120",
      date: "2022",
      image: "/images/8.webp",
      registry: "Renewable Energy Lab",
      inventors: ["AAC Energy Fellows", "Dr. J Praveen"],
      description:
        "High-efficiency bidirectional inverter unit coordinating decentralized microgrid energy routing across neighboring educational laboratory blocks.",
    },
    {
      id: "wearable-ecg-patch",
      title: "Low-Cost Wearable ECG Telemetry Patch with Edge Neural Filter",
      shortTitle: "Wearable ECG Telemetry Patch",
      category: "Biomedical Devices",
      status: "APPLICATION FILED",
      patentOffice: "Indian Patent Office",
      applicationNumber: "202441029810",
      date: "2024",
      image: "/images/AAC2.png",
      registry: "Biomedical Engineering Unit",
      inventors: ["Wearables Group", "AAC Fellows"],
      description:
        "Skin-adherent dual-electrode physiological sensor patch featuring on-device neuromorphic noise suppression for continuous clinical arrhythmia telemetry.",
    },
    {
      id: "optical-fruit-scanner",
      title: "Contactless Optical Fruit Freshness & Ripeness Scanner",
      shortTitle: "Contactless Optical Ripeness Scanner",
      category: "AgriTech & Sensing",
      status: "APPLICATION FILED",
      patentOffice: "Indian Patent Office",
      applicationNumber: "202341067219",
      date: "2023",
      image: "/images/pic.webp",
      registry: "AgriTech Sensing Lab",
      inventors: ["Precision Agri Team", "Student Fellows"],
      description:
        "Multi-wavelength spectrophotometric handheld device computing Brix sugar levels and shelf-life indices without puncturing or damaging organic produce.",
    },
  ];

  const formatPatentDate = (val) => {
    if (!val) return "";
    const str = String(val);
    if (/^\d{4}-\d{2}-\d{2}T/.test(str)) {
      const d = new Date(str);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      }
    }
    return str;
  };

  const displayPatents =
    patentsData && patentsData.length > 0 ? patentsData : defaultPatents;

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(displayPatents.map((p) => p.category).filter(Boolean))
    );
    return [{ id: "all", label: "All Patents" }, ...cats.map((c) => ({ id: c, label: c }))];
  }, [displayPatents]);

  const availableYears = useMemo(() => {
    const years = new Set();
    displayPatents.forEach((item) => {
      const match = String(item.date || item.year || "").match(/\b(20\d\d)\b/);
      if (match) years.add(match[1]);
      else if (item.publishedAt) years.add(new Date(item.publishedAt).getFullYear().toString());
    });
    return ["all", ...Array.from(years).sort((a, b) => b.localeCompare(a))];
  }, [displayPatents]);

  const filtered = useMemo(() => {
    return displayPatents.filter((item) => {
      const title = (item.title || item.shortTitle || "").toLowerCase();
      const desc = (item.description || "").toLowerCase();
      const appNo = (item.applicationNumber || "").toLowerCase();
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch = !q || title.includes(q) || desc.includes(q) || appNo.includes(q);

      const matchesCat =
        selectedCategory === "all" || item.category === selectedCategory;

      let itemYear = "";
      const match = (item.date || "").match(/\b(20\d\d)\b/);
      if (match) itemYear = match[1];
      else if (item.publishedAt) itemYear = new Date(item.publishedAt).getFullYear().toString();

      const matchesYear = selectedYear === "all" || itemYear === selectedYear;

      return matchesSearch && matchesCat && matchesYear;
    });
  }, [displayPatents, searchTerm, selectedCategory, selectedYear]);

  return (
    <>
      <Head>
        <title>PATENTS &amp; IP PORTFOLIO // AAC GRIET</title>
        <meta
          name="description"
          content="Official Indian Patent Office application filings and intellectual property disclosures created by AAC GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage home-page relative overflow-hidden min-h-screen pb-20"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Hero Section */}
        <section className="pt-28 sm:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold tracking-wide uppercase mb-4 shadow-sm"
              style={{
                background: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              <FaLightbulb className="text-xs" />
              <span>Intellectual Property Cell &bull; Published Patents</span>
            </div>

            <h1
              className="font-extrabold text-4xl sm:text-6xl tracking-tighter leading-tight mb-4 uppercase font-sans"
              style={{ color: "var(--aac-text-primary)" }}
            >
              Patents &amp; Intellectual <br />
              <span
                className="italic font-serif font-normal lowercase tracking-normal text-3xl sm:text-5xl"
                style={{ color: "var(--aac-teal)" }}
              >
                property
              </span>{" "}
              Portfolio.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed font-sans font-medium mb-8"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Official Indian Patent Office filings spanning automated pharmaceutical dispensers, sign language translating wearables, autonomous drone arrays, and optical scanners.
            </p>

            {/* Interactive Search Bar */}
            <div className="relative max-w-lg mx-auto mb-6">
              <FaSearch
                className="absolute left-4 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
                style={{ color: "var(--aac-text-secondary)" }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by patent title, application number, or keyword..."
                className="w-full pl-10 pr-10 py-3 rounded-2xl border text-xs sm:text-sm font-sans font-medium focus:outline-none transition-colors shadow-lg"
                style={{
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-primary)",
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs p-1 cursor-pointer"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  <FaTimes />
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-none pb-2 mb-3 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="px-4 py-2 rounded-xl text-xs font-sans font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border"
                  style={
                    selectedCategory === cat.id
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
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Dynamic Year Filter Pills */}
            {availableYears.length > 2 && (
              <div className="flex items-center justify-center gap-1.5 overflow-x-auto scrollbar-none pb-2 mb-3 flex-wrap">
                <span
                  className="text-xs font-mono uppercase tracking-wider font-bold mr-1 flex items-center gap-1"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  <FaCalendarAlt className="text-xs" style={{ color: "var(--aac-teal)" }} />
                  Year:
                </span>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className="px-3 py-1 rounded-lg text-xs font-mono font-bold tracking-wider transition-all cursor-pointer whitespace-nowrap border"
                    style={
                      selectedYear === yr
                        ? {
                            background: "var(--aac-teal)",
                            borderColor: "var(--aac-teal)",
                            color: "var(--aac-primary-contrast)",
                          }
                        : {
                            background: "var(--aac-surface)",
                            borderColor: "var(--aac-border)",
                            color: "var(--aac-text-secondary)",
                          }
                    }
                  >
                    {yr === "all" ? "All Years" : yr}
                  </button>
                ))}
              </div>
            )}

            {/* Result Counter & Active Filter Badge */}
            <div className="text-xs font-mono font-semibold mt-2" style={{ color: "var(--aac-text-secondary)" }}>
              Showing <span className="font-bold" style={{ color: "var(--aac-primary)" }}>{filtered.length}</span> of {displayPatents.length} patents
              {(searchTerm || selectedCategory !== "all" || selectedYear !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCategory("all");
                    setSelectedYear("all");
                  }}
                  className="ml-3 text-xs font-bold hover:underline cursor-pointer"
                  style={{ color: "var(--aac-teal)" }}
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* 3D Zoom Fly-Through Gallery (Matching Events & Achievements) */}
          <div className="mb-14">
            <Garcy3DZoomGallery items={filtered} category="patents" />
          </div>

          {/* Detailed Patent Cards Grid */}
          <div className="pt-8" style={{ borderTop: "1px solid var(--aac-border)" }}>
            <h2
              className="text-xl sm:text-2xl font-extrabold uppercase font-sans tracking-tight mb-6 text-center sm:text-left"
              style={{ color: "var(--aac-text-primary)" }}
            >
              Patent Registry Dossiers
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((patent, idx) => {
                const triadTones = [
                  "var(--aac-primary)",
                  "var(--aac-teal)",
                  "var(--aac-burgundy)",
                ];
                const tone = triadTones[idx % triadTones.length];
                return (
                  <div
                    key={patent.id}
                    onClick={() => setSelectedPatent(patent)}
                    className="aac-emboss-card rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1.5 cursor-pointer"
                    style={{
                      background: `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                      border: `1px solid color-mix(in srgb, ${tone} 36%, var(--aac-border))`,
                      borderTop: `3px solid ${tone}`,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase mb-4">
                        <span
                          className="font-bold truncate max-w-[170px] px-2.5 py-1 rounded-full"
                          style={{
                            background: `color-mix(in srgb, ${tone} 18%, var(--aac-bg-elevated))`,
                            color: tone,
                          }}
                        >
                          {patent.category}
                        </span>
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-bold shrink-0"
                          style={{
                            background: tone,
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          {patent.status}
                        </span>
                      </div>

                      <h3
                        className="text-base sm:text-lg font-extrabold mb-3 font-sans leading-snug"
                        style={{ color: "var(--aac-text-primary)" }}
                      >
                        {patent.shortTitle || patent.title}
                      </h3>

                      <div
                        className="p-3 rounded-xl text-xs font-mono mb-4 space-y-1 border"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: `color-mix(in srgb, ${tone} 28%, var(--aac-border))`,
                          color: "var(--aac-text-secondary)",
                        }}
                      >
                        <div className="font-bold" style={{ color: "var(--aac-text-primary)" }}>
                          App No. {patent.applicationNumber}
                        </div>
                        <div className="font-bold" style={{ color: tone }}>
                          {patent.patentOffice} &bull; {formatPatentDate(patent.date)}
                        </div>
                        {Array.isArray(patent.inventors) && patent.inventors.length > 0 && (
                          <div className="truncate font-medium" title={patent.inventors.join(", ")}>
                            Inventors: {patent.inventors.join(", ")}
                          </div>
                        )}
                      </div>

                      <p
                        className="text-sm font-medium leading-relaxed font-sans line-clamp-3 mb-6"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        {patent.description}
                      </p>
                    </div>

                    <div
                      className="pt-3.5 flex items-center justify-between text-xs font-mono"
                      style={{ borderTop: `1px solid color-mix(in srgb, ${tone} 26%, var(--aac-border))` }}
                    >
                      <span
                        className="px-3 py-1.5 rounded-full flex items-center gap-1.5 uppercase font-bold transition-transform group-hover:translate-x-0.5"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        <span>Inspect Claims</span>
                        <span>&rarr;</span>
                      </span>
                      <span className="text-xs font-mono font-bold" style={{ color: "var(--aac-teal)" }}>
                        VERIFIED IP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Patent Modal Dossier */}
        {selectedPatent && (
          <div
            className="fixed inset-0 z-50 backdrop-blur-xl flex items-center justify-center p-4"
            style={{ background: "var(--aac-overlay)" }}
            onClick={() => setSelectedPatent(null)}
          >
            <div
              className="aac-emboss-card rounded-2xl max-w-2xl w-full p-6 sm:p-8 text-left relative"
              style={{
                background: "var(--aac-surface)",
                border: "1px solid color-mix(in srgb, var(--aac-primary) 50%, var(--aac-border))",
                boxShadow: "0 0 50px color-mix(in srgb, var(--aac-primary) 28%, transparent)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <span
                  className="text-xs font-mono uppercase px-3 py-1 rounded-full font-bold"
                  style={{
                    background: "var(--aac-primary)",
                    color: "var(--aac-primary-contrast)",
                  }}
                >
                  {selectedPatent.category}
                </span>
                <span
                  className="text-xs font-mono font-semibold"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {selectedPatent.patentOffice} &bull; {formatPatentDate(selectedPatent.date)}
                </span>
              </div>

              <h2
                className="text-xl sm:text-2xl font-extrabold mb-4 font-sans leading-snug"
                style={{ color: "var(--aac-text-primary)" }}
              >
                {selectedPatent.title}
              </h2>

              <div
                className="p-3.5 rounded-xl border font-mono text-xs mb-5"
                style={{
                  background: "var(--aac-bg-elevated)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-secondary)",
                }}
              >
                <span className="font-bold block mb-1" style={{ color: "var(--aac-text-primary)" }}>
                  Application Number: {selectedPatent.applicationNumber}
                </span>
                <span>
                  Status: <strong style={{ color: "var(--aac-teal)" }}>{selectedPatent.status}</strong>
                </span>
              </div>

              <div className="mb-5">
                <h4
                  className="text-xs font-mono uppercase tracking-wider font-bold mb-2"
                  style={{ color: "var(--aac-primary)" }}
                >
                  Technical Abstract &amp; Specifications
                </h4>
                <p
                  className="text-sm font-medium leading-relaxed font-sans"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {selectedPatent.description}
                </p>
              </div>

              {selectedPatent.inventors && (
                <div className="mb-6">
                  <h4
                    className="text-xs font-mono uppercase tracking-wider font-bold mb-2"
                    style={{ color: "var(--aac-teal)" }}
                  >
                    Inventor Registry
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPatent.inventors.map((inv) => (
                      <span
                        key={inv}
                        className="px-3 py-1 rounded-lg border font-mono text-xs font-semibold"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-text-primary)",
                        }}
                      >
                        {inv}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div
                className="pt-4 flex items-center justify-between"
                style={{ borderTop: "1px solid var(--aac-border)" }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedPatent(null)}
                  className="px-4 py-2 rounded-lg text-xs font-mono font-bold uppercase transition-colors cursor-pointer"
                  style={{
                    background: "var(--aac-primary)",
                    color: "var(--aac-primary-contrast)",
                  }}
                >
                  Close Dossier
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPatent(null)}
                className="absolute top-4 right-4 text-base p-1 cursor-pointer"
                style={{ color: "var(--aac-text-secondary)" }}
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>
          </div>
        )}

        {/* Global Footer */}
        <GarcyFooter />

        {/* Command Palette */}
        <GarcyCommandPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
        />

        {/* Case Studies Drawer */}
        <GarcyCaseStudies
          isOpen={caseStudiesOpen}
          onClose={() => setCaseStudiesOpen(false)}
        />
      </main>
    </>
  );
}
