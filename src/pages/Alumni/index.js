import { useState, useMemo } from "react";
import Head from "next/head";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import { useDatabase } from "@/hooks/useDatabase";
import alumniData from "@/components/Data/Alumniaac";
import {
  FaGraduationCap,
  FaSearch,
  FaLinkedin,
  FaEnvelope,
  FaTimes,
  FaArrowLeft,
  FaBuilding,
  FaMapMarkerAlt,
  FaShareAlt,
} from "react-icons/fa";

function normalizeAlumnus(raw, idx) {
  const name = raw.Name || raw.name || "AAC Alumnus";
  return {
    id: raw.id || raw.Id || raw.legacyId || `alumnus-${idx}`,
    name,
    image: raw.Image || raw.image || "",
    designation: raw.Designation || raw.designation || "AAC Alumni Researcher",
    company: raw.Company || raw.company || "",
    graduationYear: raw.graduationYear || raw.GraduationYear || "",
    department: raw.department || raw.Department || "",
    location: raw.currentLocation || raw.location || "",
    email: raw.email || raw.Email || "",
    linkedin: raw.linkedin || raw.LinkedIn || "",
    achievements: raw.achievements || raw.Achievements || "",
    bio: raw.bio || raw.Bio || "",
  };
}

export default function AlumniPage() {
  const { data: dbAlumni } = useDatabase("alumni");
  const [searchTerm, setSearchTerm] = useState("");
  const [yearFilter, setYearFilter] = useState("all");
  const [selectedAlumnus, setSelectedAlumnus] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const normalizedAlumni = useMemo(() => {
    const rawList = dbAlumni && dbAlumni.length > 0 ? dbAlumni : alumniData;
    return rawList.map(normalizeAlumnus);
  }, [dbAlumni]);

  const availableYears = useMemo(() => {
    const yrs = new Set();
    normalizedAlumni.forEach((a) => {
      if (a.graduationYear) yrs.add(String(a.graduationYear));
    });
    return ["all", ...Array.from(yrs).sort((a, b) => b.localeCompare(a))];
  }, [normalizedAlumni]);

  const filteredAlumni = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return normalizedAlumni.filter((alumnus) => {
      const matchesSearch =
        !q ||
        alumnus.name.toLowerCase().includes(q) ||
        alumnus.designation.toLowerCase().includes(q) ||
        alumnus.company.toLowerCase().includes(q) ||
        alumnus.department.toLowerCase().includes(q);
      const matchesYear =
        yearFilter === "all" || String(alumnus.graduationYear) === yearFilter;
      return matchesSearch && matchesYear;
    });
  }, [normalizedAlumni, searchTerm, yearFilter]);

  return (
    <>
      <Head>
        <title>ALUMNI DIRECTORY // AAC GRIET</title>
        <meta
          name="description"
          content="AAC GRIET Alumni Network: Connecting generations of student researchers, engineers, inventors, and entrepreneurs."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      <main
        className="stage home-page relative overflow-hidden min-h-screen pb-20"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        <section className="pt-28 sm:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
          {/* Editorial Header */}
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold tracking-wide uppercase mb-4 shadow-sm"
              style={{
                background: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              <FaGraduationCap className="text-xs" />
              <span>Global Network &bull; Former AAC Fellows</span>
            </div>

            <h1
              className="font-extrabold text-4xl sm:text-6xl tracking-tighter leading-tight mb-4 uppercase font-sans"
              style={{ color: "var(--aac-text-primary)" }}
            >
              AAC Alumni{" "}
              <span
                className="italic font-serif font-normal lowercase tracking-normal text-3xl sm:text-5xl"
                style={{ color: "var(--aac-teal)" }}
              >
                directory
              </span>
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed font-sans font-medium"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Engineers, researchers, inventors, and founders who built their foundation at the Advanced Academic Center, GRIET.
            </p>
          </div>

          {/* Search & Batch Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <div className="w-full max-w-lg garcy-glass-header p-2">
              <div className="relative w-full">
                <FaSearch
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs"
                  style={{ color: "var(--aac-text-secondary)" }}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search alumni by name, company, role, or branch..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-xs sm:text-sm font-mono font-medium focus:outline-none"
                  style={{
                    background: "var(--aac-surface)",
                    borderColor: "var(--aac-border)",
                    color: "var(--aac-text-primary)",
                  }}
                />
              </div>
            </div>

            {availableYears.length > 2 && (
              <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs">
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setYearFilter(yr)}
                    className="px-3.5 py-2 rounded-xl border transition-all cursor-pointer font-bold"
                    style={
                      yearFilter === yr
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
                    {yr === "all" ? "All Batches" : `Class of ${yr}`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Synchronized Full-Bleed Portrait Directory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredAlumni.map((alumnus, idx) => {
              const triadTones = [
                "var(--aac-primary)",
                "var(--aac-teal)",
                "var(--aac-burgundy)",
              ];
              const tone = triadTones[idx % triadTones.length];
              return (
                <button
                  key={alumnus.id}
                  type="button"
                  onClick={() => setSelectedAlumnus(alumnus)}
                  className="aac-emboss-card text-left rounded-2xl overflow-hidden transition-all duration-300 group hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between"
                  style={{
                    background: `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                    border: `1px solid color-mix(in srgb, ${tone} 36%, var(--aac-border))`,
                    borderTop: `3px solid ${tone}`,
                  }}
                >
                  <div
                    className="relative h-60 w-full overflow-hidden border-b"
                    style={{ background: "var(--aac-bg-elevated)", borderColor: "var(--aac-border)" }}
                  >
                    {alumnus.image ? (
                      <img
                        src={alumnus.image}
                        alt={alumnus.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.src = "/images/AAC3.png";
                        }}
                      />
                    ) : (
                      <div
                        className="w-full h-full flex items-center justify-center font-serif italic font-bold text-4xl"
                        style={{ color: tone }}
                      >
                        {alumnus.name?.charAt(0)}
                      </div>
                    )}

                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(16, 17, 14, 0.90) 0%, rgba(16, 17, 14, 0.22) 48%, transparent 100%)",
                      }}
                    />

                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      {alumnus.graduationYear && (
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase whitespace-nowrap shrink-0 shadow-sm"
                          style={{
                            background: tone,
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          Batch {alumnus.graduationYear}
                        </span>
                      )}
                      {alumnus.department && (
                        <span
                          className="px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase ml-auto truncate max-w-[165px]"
                          style={{
                            background: "rgba(17, 19, 23, 0.88)",
                            color: "#F7F5F0",
                            border: `1px solid color-mix(in srgb, ${tone} 55%, transparent)`,
                          }}
                          title={alumnus.department}
                        >
                          {alumnus.department}
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-3 left-3.5 right-3.5 aac-on-photo">
                      <h2 className="text-lg font-extrabold font-sans text-white leading-snug">
                        {alumnus.name}
                      </h2>
                      <div className="text-xs font-mono font-bold uppercase tracking-wide truncate mt-0.5 opacity-90">
                        {alumnus.designation}
                      </div>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-2.5 w-full">
                    <div className="space-y-1.5 text-sm font-sans" style={{ color: "var(--aac-text-secondary)" }}>
                      {alumnus.company && (
                        <div
                          className="flex items-center gap-2 font-mono text-xs font-bold"
                          style={{ color: "var(--aac-text-primary)" }}
                        >
                          <FaBuilding className="shrink-0 text-xs" style={{ color: tone }} />
                          <span className="truncate">{alumnus.company}</span>
                        </div>
                      )}
                      {alumnus.location && (
                        <div className="flex items-center gap-2 font-mono text-xs font-semibold">
                          <FaMapMarkerAlt className="shrink-0 text-xs" style={{ color: "var(--aac-teal)" }} />
                          <span className="truncate">{alumnus.location}</span>
                        </div>
                      )}
                      {(alumnus.bio || alumnus.achievements) && (
                        <p className="text-sm font-medium line-clamp-2 leading-relaxed pt-0.5">
                          {alumnus.bio || alumnus.achievements}
                        </p>
                      )}
                    </div>

                    <div
                      className="pt-3 mt-1 flex items-center justify-between gap-2 text-xs font-mono font-bold"
                      style={{
                        borderTop: `1px solid color-mix(in srgb, ${tone} 26%, var(--aac-border))`,
                      }}
                    >
                      <span
                        className="px-2.5 py-1 rounded-full uppercase"
                        style={{
                          background: `color-mix(in srgb, ${tone} 18%, var(--aac-bg-elevated))`,
                          color: tone,
                        }}
                      >
                        AAC Fellow
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-full uppercase"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        {alumnus.linkedin ? "Profile →" : "Dossier →"}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {filteredAlumni.length === 0 && (
            <div className="text-center py-16 font-mono text-sm font-semibold" style={{ color: "var(--aac-text-secondary)" }}>
              No alumni found matching your search.
            </div>
          )}
        </section>

        {/* Projects-Style Split Detailed Alumni Modal */}
        {selectedAlumnus && (
          <div
            className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            onClick={() => setSelectedAlumnus(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[1260px] my-auto grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch min-h-[480px] lg:min-h-[580px]"
            >
              {/* Left Column: Full Portrait */}
              <div
                className="lg:col-span-5 h-[360px] sm:h-[440px] lg:h-auto relative rounded-2xl sm:rounded-3xl overflow-hidden border shadow-2xl flex flex-col justify-between"
                style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
              >
                {selectedAlumnus.image ? (
                  <img
                    src={selectedAlumnus.image}
                    alt={selectedAlumnus.name}
                    className="w-full h-full object-cover object-top absolute inset-0"
                    onError={(e) => {
                      e.currentTarget.src = "/images/AAC3.png";
                    }}
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center font-serif italic font-bold text-6xl"
                    style={{ color: "var(--aac-primary)" }}
                  >
                    {selectedAlumnus.name?.charAt(0)}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/55 pointer-events-none" />
                <div className="relative z-10 p-5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAlumnus(null)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border font-sans text-xs font-bold cursor-pointer transition-all"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaArrowLeft className="text-xs" style={{ color: "var(--aac-primary)" }} />
                    <span>Back to Alumni</span>
                  </button>
                  {selectedAlumnus.graduationYear && (
                    <span
                      className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase"
                      style={{
                        background: "var(--aac-primary)",
                        color: "var(--aac-primary-contrast)",
                      }}
                    >
                      Class of {selectedAlumnus.graduationYear}
                    </span>
                  )}
                </div>
                <div className="relative z-10 p-5 aac-on-photo">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] font-bold">
                    aac // alumni fellow
                  </div>
                  <div className="font-sans font-bold text-xl text-white mt-0.5">
                    {selectedAlumnus.name}
                  </div>
                </div>
              </div>

              {/* Right Column: Info Panels */}
              <div className="lg:col-span-7 flex flex-col gap-4 min-h-0">
                <div
                  className="aac-emboss-card border rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-xl"
                  style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
                >
                  <div
                    className="flex items-center justify-between border-b pb-3 mb-4"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <span
                      className="font-mono text-xs uppercase tracking-widest font-bold"
                      style={{ color: "var(--aac-primary)" }}
                    >
                      Alumnus Overview
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedAlumnus(null)}
                      className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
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

                  <h2
                    className="font-sans font-extrabold text-2xl sm:text-3xl"
                    style={{ color: "var(--aac-text-primary)" }}
                  >
                    {selectedAlumnus.name}
                  </h2>
                  <p
                    className="font-mono text-xs sm:text-sm mt-1 font-bold uppercase"
                    style={{ color: "var(--aac-teal)" }}
                  >
                    {selectedAlumnus.designation}
                  </p>

                  <div
                    className="grid grid-cols-2 gap-y-3 gap-x-6 mt-5 pt-4 border-t font-mono text-xs"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <div>
                      <span className="uppercase block text-xs mb-0.5" style={{ color: "var(--aac-text-secondary)" }}>
                        ORGANIZATION
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {selectedAlumnus.company || "Industry / Research"}
                      </span>
                    </div>
                    <div>
                      <span className="uppercase block text-xs mb-0.5" style={{ color: "var(--aac-text-secondary)" }}>
                        DEPARTMENT
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {selectedAlumnus.department || "GRIET Engineering"}
                      </span>
                    </div>
                    <div>
                      <span className="uppercase block text-xs mb-0.5" style={{ color: "var(--aac-text-secondary)" }}>
                        LOCATION
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                        {selectedAlumnus.location || "Global Network"}
                      </span>
                    </div>
                    <div>
                      <span className="uppercase block text-xs mb-0.5" style={{ color: "var(--aac-text-secondary)" }}>
                        COHORT
                      </span>
                      <span className="font-bold uppercase" style={{ color: "var(--aac-burgundy)" }}>
                        {selectedAlumnus.graduationYear || "AAC Alumni"}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="aac-emboss-card flex-1 border rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl"
                  style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
                >
                  <div className="space-y-3">
                    <div
                      className="font-mono text-xs font-bold uppercase tracking-wider border-b pb-2.5"
                      style={{ color: "var(--aac-teal)", borderColor: "var(--aac-border)" }}
                    >
                      Profile &amp; Achievements
                    </div>
                    <p
                      className="font-sans text-sm font-medium leading-relaxed"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {selectedAlumnus.bio ||
                        selectedAlumnus.achievements ||
                        `${selectedAlumnus.name} completed their research tenure at the Advanced Academic Center, GRIET Hyderabad.`}
                    </p>
                  </div>

                  <div
                    className="pt-5 mt-4 border-t flex flex-wrap items-center justify-between gap-3"
                    style={{ borderColor: "var(--aac-border)" }}
                  >
                    <span
                      className="font-mono text-xs font-bold uppercase tracking-widest"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      Connect
                    </span>
                    <div className="flex items-center gap-2.5">
                      {selectedAlumnus.email && (
                        <a
                          href={`mailto:${selectedAlumnus.email}`}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-bold"
                          style={{
                            background: "var(--aac-teal)",
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          <FaEnvelope />
                          <span>Email</span>
                        </a>
                      )}
                      {selectedAlumnus.linkedin && (
                        <a
                          href={selectedAlumnus.linkedin}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs font-bold"
                          style={{
                            background: "var(--aac-primary)",
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          <FaLinkedin />
                          <span>LinkedIn</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(window.location.href)}
                        className="w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-text-primary)",
                        }}
                        title="Share"
                        aria-label="Share"
                      >
                        <FaShareAlt className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <GarcyFooter />
        <GarcyCommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        <GarcyCaseStudies isOpen={caseStudiesOpen} onClose={() => setCaseStudiesOpen(false)} />
      </main>
    </>
  );
}
