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
        badgeColor: "var(--aac-primary)",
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
        badgeColor: "var(--aac-teal)",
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
        badgeColor: "var(--aac-burgundy)",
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
        badgeColor: "var(--aac-primary)",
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
        badgeColor: "var(--aac-teal)",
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
        badgeColor: "var(--aac-burgundy)",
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
        badgeColor: "var(--aac-primary)",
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
        badgeColor: "var(--aac-teal)",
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

    const MONTH_INDEX = {
      jan: 0, january: 0,
      feb: 1, february: 1,
      mar: 2, march: 2,
      apr: 3, april: 3,
      may: 4,
      jun: 5, june: 5,
      jul: 6, july: 6,
      aug: 7, august: 7,
      sep: 8, sept: 8, september: 8,
      oct: 9, october: 9,
      nov: 10, november: 10,
      dec: 11, december: 11,
    };

    const KNOWN_EVENT_HINTS = {
      labstart: { year: 2020, month: 5, displayDate: "JUNE 2020" },
      conclave: { year: 2022, month: 3, displayDate: "APRIL 2022" },
      awards: { year: 2022, month: 4, displayDate: "MAY 2022" },
      "cyber-security": { year: 2022, month: 7, displayDate: "AUGUST 2022" },
      expo2022: { year: 2022, month: 11, displayDate: "DECEMBER 2022" },
      expo2023: { year: 2023, month: 11, displayDate: "DECEMBER 2023" },
      opulence: { year: 2024, month: 5, displayDate: "JUNE 2024" },
      gprime: { year: 2026, month: 1, displayDate: "ANNUAL EDITION • 2026" },
    };

    const resolveMonth = (dateStr) => {
      const lower = String(dateStr || "").toLowerCase();
      for (const [token, idx] of Object.entries(MONTH_INDEX)) {
        if (new RegExp(`\\b${token}\\b`).test(lower)) return idx;
      }
      return null;
    };

    const rawList = eventsData && eventsData.length > 0 ? eventsData : defaultEvents;
    const normalized = rawList.map((e) => {
      let imgs = e.galleryImages || e.images || [];
      if (typeof imgs === "string" && imgs.trim().startsWith("[")) {
        try {
          imgs = JSON.parse(imgs);
        } catch (err) {
          imgs = [];
        }
      }
      const galleryRaw = Array.isArray(imgs)
        ? imgs.filter((u) => typeof u === "string" && u.trim())
        : [];
      const fallbackSingle =
        typeof e.mainImageUrl === "string" && e.mainImageUrl.trim() ? [e.mainImageUrl] : [];
      const rawPhotos = galleryRaw.length > 0 ? galleryRaw : fallbackSingle;
      const realPhotos = rawPhotos.filter(
        (u) => !/coming[-_\s]?soon|placeholder|no[-_\s]?image/i.test(u)
      );

      const titleStr = String(e.title || e.event || "AAC Event");
      let dateStr = String(e.date || "").trim();
      const idKey = String(e.id || e._id || "").toLowerCase();
      const hint = KNOWN_EVENT_HINTS[idKey];

      // Normalize mismatched Expo title/date years (e.g. "AAC EXPO 2025" dated "OCT 2026")
      const titleYearMatch = titleStr.match(/\b(20\d\d)\b/);
      const dateYearMatch = dateStr.match(/\b(20\d\d)\b/);
      if (
        titleYearMatch &&
        dateYearMatch &&
        /expo/i.test(titleStr) &&
        titleYearMatch[1] !== dateYearMatch[1]
      ) {
        dateStr = dateStr.replace(dateYearMatch[1], titleYearMatch[1]);
      } else if (!dateYearMatch && hint?.displayDate) {
        dateStr = hint.displayDate;
      }

      const explicitYearMatch = dateStr.match(/\b(20\d\d)\b/) || titleStr.match(/\b(20\d\d)\b/);
      let sortYear = explicitYearMatch ? Number(explicitYearMatch[1]) : null;
      let sortMonth = resolveMonth(dateStr);

      if (!sortYear && hint) {
        sortYear = hint.year;
        if (sortMonth === null) sortMonth = hint.month;
      }
      if (!sortYear && (e.actualDate || e.publishedAt)) {
        const d = new Date(e.actualDate || e.publishedAt);
        if (!Number.isNaN(d.getTime())) {
          sortYear = d.getFullYear();
          if (sortMonth === null) sortMonth = d.getMonth();
        }
      }
      if (!sortYear) sortYear = 2024;
      if (sortMonth === null) sortMonth = 5;

      const sortTs = Date.UTC(sortYear, sortMonth, 15);
      const finalPhotos = realPhotos.length > 0 ? realPhotos : ["/images/pic.webp"];

      return {
        ...e,
        event: e.event || e.title || titleStr,
        title: e.title || e.event || titleStr,
        date: dateStr || `${sortYear}`,
        category: inferEventCategory(e),
        venue: e.venue || e.location || "GRIET Campus, Hyderabad",
        galleryImages: finalPhotos,
        mainImageUrl: finalPhotos[0],
        _sortYear: String(sortYear),
        _sortTs: sortTs,
      };
    });

    return normalized.sort((a, b) => {
      if (a._sortTs !== b._sortTs) return b._sortTs - a._sortTs;
      return String(a.title || "").localeCompare(String(b.title || ""));
    });
  }, [eventsData]);

  const categories = [
    { id: "all", label: "All Events" },
    { id: "hackathon", label: "Hackathons" },
    { id: "symposium", label: "Symposiums" },
    { id: "bootcamp", label: "Bootcamps" },
  ];

  // Extract distinct reverse-chronological years dynamically from events (newest first)
  const availableYears = useMemo(() => {
    const years = new Set();
    displayEvents.forEach((item) => {
      if (item._sortYear) years.add(item._sortYear);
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

      const matchesYear = selectedYear === "all" || item._sortYear === selectedYear;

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
      <main
        className="stage events-page relative overflow-x-hidden min-h-screen"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {viewMode === "magazine" ? (
          <section className="w-full min-h-screen relative">
            <GarcyMagazineBook
              items={filteredEvents}
              category="events"
              filterKey={`${searchTerm}|${categoryFilter}|${selectedYear}`}
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              categories={categories}
              selectedYear={selectedYear}
              onYearChange={setSelectedYear}
              availableYears={availableYears}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              totalCount={displayEvents.length}
            />
          </section>
        ) : (
          <section className="pt-10 sm:pt-14 pb-16 px-3 sm:px-6 lg:px-8 max-w-[1740px] mx-auto">
            <div className="max-w-5xl mx-auto mb-5 space-y-3.5">
              <div className="relative max-w-2xl mx-auto">
                <FaSearch
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-sm pointer-events-none"
                  style={{ color: "var(--aac-text-secondary)" }}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search events by title, keyword, or venue..."
                  className="w-full pl-12 pr-11 py-3.5 rounded-2xl border text-sm sm:text-base font-sans font-medium focus:outline-none transition-colors shadow-lg"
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
                    className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors p-1 cursor-pointer"
                    style={{ color: "var(--aac-text-secondary)" }}
                    aria-label="Clear search"
                  >
                    <FaTimes className="text-sm" />
                  </button>
                )}
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-center gap-2.5 overflow-x-auto scrollbar-none pb-1 flex-wrap">
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(cat.id)}
                      className="px-4 py-2 rounded-xl text-xs sm:text-sm font-sans font-bold uppercase tracking-wider transition-all cursor-pointer border shadow-sm"
                      style={
                        categoryFilter === cat.id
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

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="text-xs sm:text-sm font-mono font-semibold" style={{ color: "var(--aac-text-secondary)" }}>
                    Showing <span className="font-bold" style={{ color: "var(--aac-primary)" }}>{filteredEvents.length}</span> of {displayEvents.length} events
                  </div>

                  {availableYears.length > 2 && (
                    <div className="flex items-center justify-center gap-2 overflow-x-auto scrollbar-none flex-wrap font-mono text-xs">
                      <span
                        className="text-xs uppercase font-bold mr-1 flex items-center gap-1"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        <FaFilter className="text-xs" style={{ color: "var(--aac-teal)" }} />
                        YEAR:
                      </span>
                      {availableYears.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setSelectedYear(yr)}
                          className="px-3 py-1.5 rounded-lg border font-bold transition-all cursor-pointer"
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

                  <div
                    className="inline-flex items-center p-1 rounded-xl border shadow-sm"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                    }}
                    role="tablist"
                    aria-label="Events layout mode"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "magazine"}
                      onClick={() => setViewMode("magazine")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
                      style={
                        viewMode === "magazine"
                          ? { background: "var(--aac-burgundy)", color: "var(--aac-primary-contrast)" }
                          : { color: "var(--aac-text-secondary)" }
                      }
                    >
                      <FaBookOpen className="text-xs" />
                      <span>3D Magazine</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "timeline"}
                      onClick={() => setViewMode("timeline")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all cursor-pointer"
                      style={
                        viewMode === "timeline"
                          ? { background: "var(--aac-burgundy)", color: "var(--aac-primary-contrast)" }
                          : { color: "var(--aac-text-secondary)" }
                      }
                    >
                      <FaStream className="text-xs" />
                      <span>Timeline</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <GarcyTimelineSpine items={filteredEvents} category="events" />
          </section>
        )}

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
