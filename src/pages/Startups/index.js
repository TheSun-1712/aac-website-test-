import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import { useDatabase } from "@/hooks/useDatabase";
import {
  FaRocket,
  FaSearch,
  FaBuilding,
  FaExternalLinkAlt,
  FaLightbulb,
  FaCheckCircle,
  FaHandshake,
} from "react-icons/fa";

export default function StartupsPage() {
  const { data: dbStartups } = useDatabase("startups");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const defaultStartups = [
    {
      id: "koolgen",
      name: "Koolgen Interactives",
      founder: "Raunak Bagga (AAC Alumnus)",
      category: "Interactive Tech & Gaming",
      status: "Active Enterprise",
      color: "blue",
      description: "Pioneering interactive 3D virtual environments, interactive digital twins, and immersive game engine architectures. Keynote speaker at Opulence 2024.",
      metric: "Opulence Keynote",
      link: "https://koolgen.com",
    },
    {
      id: "great-honey",
      name: "The Great Honey Company",
      founder: "Srikanth Reddy Tenneti (AAC Alumnus)",
      category: "Food & Sustainability",
      status: "Commercial Scale",
      color: "orange",
      description: "Sustainable agricultural venture connecting ethically harvested natural produce directly to consumers through digital traceability and testing.",
      metric: "Opulence Speaker",
      link: "#",
    },
    {
      id: "meditech-systems",
      name: "AAC MediTech Inventions",
      founder: "Chethan Reddy & AAC IP Fellows",
      category: "HealthTech & Patents",
      status: "Patent Commercialization",
      color: "purple",
      description: "Commercializing the patented Automated Electronic Pill Reminder Device (Application No. 201941002559) with customizable compartments and verified two-way adherence.",
      metric: "Patent 201941002559",
      link: "/Patents",
    },
    {
      id: "assistive-wearables",
      name: "GestureVoice Assistive Technologies",
      founder: "Jashwanth Bopanna & AAC Fellows",
      category: "Assistive Wearables",
      status: "Patent Commercialization",
      color: "green",
      description: "Engineering wearable sensory gloves translating sign language hand gestures into real-time synthesized speech and text (Patent Application No. 202041038106).",
      metric: "Patent 202041038106",
      link: "/Patents",
    },
    {
      id: "campus-nav",
      name: "CampusNav Spatial Systems",
      founder: "Abhiram Pedamallu & Dinesh Chandra",
      category: "AR & Spatial AI",
      status: "Campus Deployment",
      color: "indigo",
      description: "Augmented reality indoor orientation and positioning platform mapping institutional campuses and large-scale complex facilities without GPS dependency.",
      metric: "100% GRIET Mapped",
      link: "/projects",
    },
  ];

  const displayStartups = dbStartups && dbStartups.length > 0 ? dbStartups : defaultStartups;

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(displayStartups.map((s) => s.category).filter(Boolean))
    );
    return [{ id: "all", label: "All Ventures" }, ...cats.map((c) => ({ id: c, label: c }))];
  }, [displayStartups]);

  const filteredStartups = displayStartups.filter((item) => {
    const foundersStr = Array.isArray(item.founders)
      ? item.founders.join(", ")
      : item.founder || item.founders || "";
    const nameMatch = (item.name || item.title || "").toLowerCase().includes(searchTerm.toLowerCase());
    const founderMatch = foundersStr.toLowerCase().includes(searchTerm.toLowerCase());
    const categoryMatch = selectedCategory === "all" || item.category === selectedCategory;
    return (nameMatch || founderMatch) && categoryMatch;
  });

  return (
    <>
      <Head>
        <title>INCUBATED STARTUPS // AAC GRIET</title>
        <meta
          name="description"
          content="Student technology ventures, deep-tech commercial spinoffs, and alumni startups founded at Advanced Academic Center, GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage relative overflow-hidden min-h-screen pb-20"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Hero Section */}
        <section className="pt-28 sm:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold tracking-wide uppercase mb-4 shadow-sm"
              style={{
                background: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              <FaRocket className="text-xs" />
              <span>Incubation Cell &bull; Commercial Spinoffs</span>
            </div>

            <h1
              className="font-extrabold text-4xl sm:text-6xl tracking-tighter leading-tight mb-4 uppercase font-sans"
              style={{ color: "var(--aac-text-primary)" }}
            >
              Student <br />
              <span
                className="italic font-serif font-normal lowercase tracking-normal text-3xl sm:text-5xl"
                style={{ color: "var(--aac-teal)" }}
              >
                startups
              </span>{" "}
              &amp; Spinoffs.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed font-sans font-medium"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              From collegiate engineering prototypes to commercial enterprises. Mentorship, intellectual property protection, and alumni ventures founded at GRIET.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 garcy-glass-header p-3">
            <div className="relative w-full sm:w-80">
              <FaSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: "var(--aac-text-secondary)" }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search startups or founders..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border text-xs sm:text-sm font-mono font-medium focus:outline-none"
                style={{
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-primary)",
                }}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all whitespace-nowrap cursor-pointer border"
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
          </div>

          {/* Startups Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStartups.map((startup, idx) => {
              const triadTones = [
                "var(--aac-primary)",
                "var(--aac-teal)",
                "var(--aac-burgundy)",
              ];
              const tone = triadTones[idx % triadTones.length];
              return (
                <div
                  key={startup.id || idx}
                  className="aac-emboss-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1.5"
                  style={{
                    background: `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                    border: `1px solid color-mix(in srgb, ${tone} 36%, var(--aac-border))`,
                    borderTop: `3px solid ${tone}`,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase mb-4">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: `color-mix(in srgb, ${tone} 18%, var(--aac-bg-elevated))`,
                          color: tone,
                        }}
                      >
                        {startup.category}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shrink-0"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        <FaCheckCircle className="text-xs" />
                        <span>{startup.status}</span>
                      </span>
                    </div>

                    <h2
                      className="text-xl font-extrabold mb-1.5 font-sans leading-snug"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {startup.name || startup.title}
                    </h2>

                    <div
                      className="text-xs font-mono font-semibold mb-4"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      Founded by:{" "}
                      <strong className="font-bold" style={{ color: "var(--aac-text-primary)" }}>
                        {startup.founder ||
                          (Array.isArray(startup.founders)
                            ? startup.founders.join(", ")
                            : startup.founders || "AAC Team")}
                      </strong>
                    </div>

                    <p
                      className="text-sm font-medium leading-relaxed font-sans mb-6"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {startup.description}
                    </p>
                  </div>

                  <div
                    className="pt-4 flex items-center justify-between gap-2 text-xs font-mono"
                    style={{ borderTop: `1px solid color-mix(in srgb, ${tone} 26%, var(--aac-border))` }}
                  >
                    <span className="text-xs font-bold uppercase" style={{ color: tone }}>
                      {startup.metric ||
                        (startup.establishedDate
                          ? `EST. ${new Date(startup.establishedDate).getFullYear()}`
                          : "AAC INCUBATED")}
                    </span>

                    {(startup.website || (startup.link && startup.link !== "#")) ? (
                      <a
                        href={startup.website || startup.link}
                        target={startup.website ? "_blank" : undefined}
                        rel={startup.website ? "noopener noreferrer" : undefined}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs uppercase font-bold transition-transform hover:translate-x-0.5"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        <span>Explore</span>
                        <FaExternalLinkAlt className="text-xs" />
                      </a>
                    ) : (
                      <span className="text-xs font-mono font-bold" style={{ color: "var(--aac-text-secondary)" }}>
                        GRIET ECOSYSTEM
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredStartups.length === 0 && (
            <div className="text-center py-16 font-mono text-sm font-semibold" style={{ color: "var(--aac-text-secondary)" }}>
              No startups found matching your filter criteria.
            </div>
          )}
        </section>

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
