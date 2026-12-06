import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyMagazineBook from "@/components/garcy/GarcyMagazineBook";
import GarcyTimelineSpine from "@/components/garcy/GarcyTimelineSpine";
import { useDatabase } from "@/hooks/useDatabase";
import {
  FaCalendarAlt,
  FaSearch,
  FaTimes,
  FaFilter,
  FaBookOpen,
  FaStream,
} from "react-icons/fa";

export default function EventsPage() {
  const { data: eventsData } = useDatabase("events");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const [viewMode, setViewMode] = useState("magazine"); // "magazine" | "timeline"

  const displayEvents = useMemo(() => {
    const defaultEvents = [
    {
      id: "opulence",
      title: "Opulence — Flagship Technical Symposium",
      date: "JUNE 2024",
      category: "symposium",
      status: "ANNUAL FLAGSHIP",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825550/AAC-web/news_events/opulence2023/xewna19isjw3rzcdmf5f.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/elfucxyscblhhnazhxcu.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825380/AAC-web/news_events/opulence2023/gor2ysygdbqylqjgqybv.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/zdcnmfzelmh4u20wyr1x.jpg",
      ],
      description: "AAC's flagship symposium with 400+ participants and distinguished speakers: Pranali Bose (ML Engineer), Raunak Bagga (Koolgen CEO), Srikanth Reddy (Great Honey Co). Included Ideathon (21 teams), G-Prime (42 teams), and LLM workshops.",
      path: "/Events/Opulence2023",
      venue: "GRIET Campus, Hyderabad",
      participants: "400+ Students & 5 Faculty",
    },
    {
      id: "gprime",
      title: "G-Prime Competitive Coding Contest",
      date: "ANNUAL EDITION",
      category: "hackathon",
      status: "RESULTS LIVE",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730825550/AAC-web/news_events/opulence2023/xewna19isjw3rzcdmf5f.jpg",
      ],
      description: "Premier competitive programming contest featuring Rapidfire speed testing, Cascade problem sets, and Data Structures challenges with sub-second judging.",
      path: "/gprime2026-results",
      venue: "AAC Labs & Distributed Engine",
      participants: "42+ Teams",
    },
    {
      id: "expo2023",
      title: "AAC Expo 2023 — Technology Exhibition",
      date: "DECEMBER 2023",
      category: "symposium",
      status: "COMPLETED",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/hii5cxqnnt9ekjikleyq.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/lvkx4w5x2uxolt150lmh.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/fnrbjznpwfwttmdv3ufi.jpg",
      ],
      description: "Annual project expo showcasing revolutionary student prototypes in IoT, deep learning, biomedical sensing, and autonomous hardware.",
      path: "/Events/Expo2023",
      venue: "GRIET Campus, Hyderabad",
      participants: "Institute-Wide Cohort",
    },
    {
      id: "conclave",
      title: "Data Analytics Conclave",
      date: "GUEST KEYNOTE",
      category: "symposium",
      status: "KEYNOTE SESSIONS",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave2_z2ywmk.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave2_z2ywmk.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave5_c7y3bg.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085801/AAC-web/news_events/conclave%20data%20analytics/dataconclave4_kmen6q.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave3_v0oibd.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/conclave%20data%20analytics/dataconclave1_vauoxi.jpg",
      ],
      description: "Impactful data science platform led by Mr. Satish Yellanki (20+ years IT exposure, Oracle database optimization and business intelligence expert).",
      path: "/Events/Conclave",
      venue: "GRIET Campus, Hyderabad",
      participants: "250+ Engineers",
    },
    {
      id: "awards",
      title: "AAC Awards Ceremony & Project Road Show",
      date: "ANNUAL AWARDS",
      category: "hackathon",
      status: "PROJECT CERTIFICATION",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1666085804/AAC-web/news_events/aac%20award/award4_sdipga.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085804/AAC-web/news_events/aac%20award/award4_sdipga.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award2_f2nfyb.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award3_z3pyxp.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award1_rpypyb.jpg",
      ],
      description: "First-ever road show of completed student projects inaugurated by Chief Guest A.V.V. Prasad (NRSC), Guest of Honor M.G. Sekharam, and Dean Dr. Ramamurthy Suri.",
      path: "/Events/Awards",
      venue: "GRIET Campus Auditorium",
      participants: "All Project Teams",
    },
    {
      id: "cyber-security",
      title: "Cyber Security Seminar & Workshop",
      date: "WORKSHOP",
      category: "symposium",
      status: "EDUCATIONAL",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar5_dqqcl6.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar5_dqqcl6.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar4_dwaux4.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar2_fmf5un.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/Cyber/seminar3_i9q4eu.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/Cyber/seminar1_lz6zzy.jpg",
      ],
      description: "Cyber security symposium covering enterprise attack vectors, vulnerability scanning, and secure firmware development with guest expert Mr. M. Prasanna.",
      path: "/Events/CyberSecuritySeminar",
      venue: "GRIET Campus, Hyderabad",
      participants: "200+ Students",
    },
    {
      id: "labstart",
      title: "AAC Research Lab Inauguration",
      date: "FACILITY LAUNCH",
      category: "bootcamp",
      status: "ACTIVE 24/7 LAB",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration7_gw5x8k.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration7_gw5x8k.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration1_b2oyum.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration8_rmwzso.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration3_ndi6na.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1666085801/AAC-web/news_events/aac%20lab%20inaugural/inauguration2_qgnkgz.jpg",
      ],
      description: "Official opening of AAC's dedicated laboratory space in Block 3, Room 3614, boosted by Dr. M.G. Sekharam, Dr. J. Praveen, and Dr. S. Ramamurthy.",
      path: "/Events/Labstart",
      venue: "Block 3, Room 3614, GRIET",
      participants: "Faculty & Fellows",
    },
    {
      id: "expo2022",
      title: "AAC Expo 2022 — Annual Showcase",
      date: "DECEMBER 2022",
      category: "symposium",
      status: "COMPLETED",
      badgeColor: "#C4A878",
      mainImageUrl: "https://res.cloudinary.com/aacgriet/image/upload/v1667145729/AAC-web/news_events/expo2022/DSC_0020_r9zqem.jpg",
      galleryImages: [
        "https://res.cloudinary.com/aacgriet/image/upload/v1667145729/AAC-web/news_events/expo2022/DSC_0020_r9zqem.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0008_rrbc8y.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0462_kfsrq6.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1667145730/AAC-web/news_events/expo2022/DSC_0569_d1dg8n.jpg",
        "https://res.cloudinary.com/aacgriet/image/upload/v1667145733/AAC-web/news_events/expo2022/DSC_0383_cqn39u.jpg",
      ],
      description: "Exposition of undergraduate technical projects, hardware models, and research prototypes developed under faculty guidance.",
      path: "/Events/Expo2022",
      venue: "GRIET Campus, Hyderabad",
      participants: "AAC Members & Mentors",
    },
  ];

    const inferEventCategory = (e) => {
      if (e.category) return e.category;
      const raw = `${e.title || e.event || ""} ${e.description || ""}`.toLowerCase();
      if (raw.includes("hackathon") || raw.includes("aacathon") || raw.includes("competition")) return "hackathon";
      if (raw.includes("bootcamp") || raw.includes("workshop") || raw.includes("opulence")) return "bootcamp";
      return "symposium";
    };

    const rawList = eventsData && eventsData.length > 0 ? eventsData : defaultEvents;
    return rawList.map((e) => {
      let imgs = e.galleryImages || e.images || [];
      if (typeof imgs === "string" && imgs.trim().startsWith("[")) {
        try {
          imgs = JSON.parse(imgs);
        } catch (err) {
          imgs = [];
        }
      }
      const gallery = Array.isArray(imgs)
        ? imgs.filter((u) => typeof u === "string" && u.trim())
        : [];
      return {
        ...e,
        event: e.event || e.title,
        title: e.title || e.event,
        category: inferEventCategory(e),
        venue: e.venue || e.location || "GRIET Campus, Hyderabad",
        galleryImages: gallery.length > 0 ? gallery : (e.mainImageUrl ? [e.mainImageUrl] : []),
      };
    });
  }, [eventsData]);

  const categories = [
    { id: "all", label: "All Events" },
    { id: "hackathon", label: "Hackathons" },
    { id: "symposium", label: "Symposiums" },
    { id: "bootcamp", label: "Bootcamps" },
  ];

  // Extract distinct years dynamically from events
  const availableYears = useMemo(() => {
    const years = new Set();
    displayEvents.forEach((item) => {
      const match = (item.date || "").match(/\b(20\d\d)\b/);
      if (match) years.add(match[1]);
      else if (item.publishedAt) years.add(new Date(item.publishedAt).getFullYear().toString());
      else if (item.actualDate) years.add(new Date(item.actualDate).getFullYear().toString());
    });
    return ["all", ...Array.from(years).sort((a, b) => b.localeCompare(a))];
  }, [displayEvents]);

  const filteredEvents = useMemo(() => {
    return displayEvents.filter((item) => {
      const title = (item.title || item.event || "").toLowerCase();
      const desc = (item.description || item.content || "").toLowerCase();
      const venue = (item.venue || item.location || "").toLowerCase();
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch = !q || title.includes(q) || desc.includes(q) || venue.includes(q);

      const matchesCat = categoryFilter === "all" || item.category === categoryFilter;

      let itemYear = "";
      const match = (item.date || "").match(/\b(20\d\d)\b/);
      if (match) itemYear = match[1];
      else if (item.publishedAt) itemYear = new Date(item.publishedAt).getFullYear().toString();
      else if (item.actualDate) itemYear = new Date(item.actualDate).getFullYear().toString();

      const matchesYear = selectedYear === "all" || itemYear === selectedYear;

      return matchesSearch && matchesCat && matchesYear;
    });
  }, [displayEvents, searchTerm, categoryFilter, selectedYear]);

  return (
    <>
      <Head>
        <title>EVENTS &amp; CONCLAVES // AAC GRIET</title>
        <meta
          name="description"
          content="Explore hackathons, technical symposiums, and project expos organized by AAC GRIET"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main className="stage events-page relative overflow-hidden bg-[var(--bg)] text-[var(--cloud-white)] min-h-screen pb-20">

        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Hero Section */}
        <section className="pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-mono text-[10.5px] font-semibold tracking-wide uppercase mb-4 border backdrop-blur-md bg-[#C4A878]/15 border-[#C4A878]/40 text-[#C4A878]">
              <FaCalendarAlt className="text-[10px]" />
              <span>Events &bull; Conclaves &bull; Hackathons</span>
            </div>

            <h1 className="font-extrabold text-4xl sm:text-6xl tracking-tighter leading-tight mb-4 text-[#F0EDE3] uppercase font-sans">
              Events &amp; Technical <br />
              <span className="italic font-serif font-normal text-[#C4A878] lowercase tracking-normal text-3xl sm:text-5xl">
                gathering
              </span>{" "}
              Chronicle.
            </h1>

            <p className="text-sm sm:text-base text-[#C0BBAE] leading-relaxed font-sans font-normal mb-8">
              Flagship competitive programming championships, annual hardware expos, and technical training bootcamps hosted at AAC GRIET.
            </p>

            {/* Interactive Search Bar */}
            <div className="relative max-w-lg mx-auto mb-6">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#C0BBAE] text-xs pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search events by title, keyword, or venue..."
                className="w-full pl-10 pr-10 py-3 rounded-2xl bg-[#36372F] border border-[#535448] text-[#F0EDE3] placeholder-[#C0BBAE]/60 text-xs font-sans focus:outline-none focus:border-[#C4A878] transition-colors shadow-lg"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#C0BBAE] hover:text-[#F0EDE3] transition-colors p-1"
                  aria-label="Clear search"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>

            {/* Filter Rows: Categories & Years */}
            <div className="space-y-3">
              {/* Category Filter Pills */}
              <div className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-none pb-1 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-sans font-semibold uppercase tracking-wider transition-all cursor-pointer ${categoryFilter === cat.id
                      ? "bg-[#C4A878] text-[#242521] font-bold shadow-md"
                      : "bg-[#36372F] text-[#C0BBAE] hover:text-[#F0EDE3] border border-[#535448]"
                      }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Year-Wise / Date Filter Pills */}
              {availableYears.length > 2 && (
                <div className="flex items-center justify-center gap-1.5 overflow-x-auto scrollbar-none pb-1 flex-wrap font-mono text-[11px]">
                  <span className="text-[#C0BBAE] text-[10px] uppercase font-bold mr-1 flex items-center gap-1">
                    <FaFilter className="text-[9px] text-[#C4A878]" />
                    YEAR:
                  </span>
                  {availableYears.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setSelectedYear(yr)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${selectedYear === yr
                        ? "bg-[#C4A878]/20 border border-[#C4A878] text-[#C4A878] font-bold"
                        : "bg-[#36372F] text-[#C0BBAE] hover:text-[#F0EDE3] border border-[#535448]"
                        }`}
                    >
                      {yr === "all" ? "All Years" : yr}
                    </button>
                  ))}
                </div>
              )}

              {/* Results count & Small View Toggle (3D Magazine vs Option C Timeline) */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-[11px] font-mono text-[#C0BBAE]">
                  Showing <span className="text-[#C4A878] font-bold">{filteredEvents.length}</span> of {displayEvents.length} events
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-xl border shadow-sm"
                  style={{
                    background: "var(--surface)",
                    borderColor: "var(--garcy-border)",
                  }}
                  role="tablist"
                  aria-label="Events layout mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "magazine"}
                    onClick={() => setViewMode("magazine")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
                    style={
                      viewMode === "magazine"
                        ? { background: "var(--page-accent, #C4A878)", color: "#242521" }
                        : { color: "var(--garcy-hud)" }
                    }
                  >
                    <FaBookOpen className="text-[9px]" />
                    <span>3D Magazine</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === "timeline"}
                    onClick={() => setViewMode("timeline")}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
                    style={
                      viewMode === "timeline"
                        ? { background: "var(--page-accent, #C4A878)", color: "#242521" }
                        : { color: "var(--garcy-hud)" }
                    }
                  >
                    <FaStream className="text-[9px]" />
                    <span>Timeline</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Magazine Book (Primary) or Option C Timeline */}
          <div className="mb-14">
            {viewMode === "magazine" ? (
              <GarcyMagazineBook items={filteredEvents} category="events" />
            ) : (
              <GarcyTimelineSpine items={filteredEvents} category="events" />
            )}
          </div>
        </section>

        {/* Footer */}
        <GarcyFooter />

        {/* Command Palette (⌘K) */}
        <GarcyCommandPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
        />

        {/* Case Study Drawer */}
        <GarcyCaseStudies
          isOpen={caseStudiesOpen}
          onClose={() => setCaseStudiesOpen(false)}
        />
      </main>
    </>
  );
}
