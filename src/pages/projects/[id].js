import React, { useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import { useDatabase } from "@/hooks/useDatabase";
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
} from "react-icons/fa";

const FALLBACK_PROJECTS = {
  uav: {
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
  nav: {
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
  pill: {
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
  glove: {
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
  energy: {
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
  gprime: {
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
};

export default function ProjectDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { data: dbProjects, loading } = useDatabase("projects");
  const [copiedRef, setCopiedRef] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  // Look for project in database or fallback
  const rawProject = dbProjects?.find((p) => p.id === id || p._id === id || p.slug === id);
  const fallbackProject = id ? FALLBACK_PROJECTS[id] : null;

  const project = rawProject
    ? {
      id: rawProject.id || rawProject._id || rawProject.slug || id,
      title: rawProject.title || "Engineering Project",
      subtitle: rawProject.subtitle || rawProject.tagline || `${(rawProject.categories || "Autonomous Systems").toUpperCase()} Research Prototype`,
      client: rawProject.client || rawProject.lab || "AAC RESEARCH LAB // GRIET",
      field: rawProject.field || (rawProject.categories || "ENGINEERING").toUpperCase(),
      services: rawProject.techStack || rawProject.services || (rawProject.categories || "HARDWARE, EMBEDDED C++, EDGE AI").toUpperCase(),
      image: rawProject.mainImageUrl || rawProject.image || "/images/pic.webp",
      link: rawProject.website || rawProject.demoLink || rawProject.link || `/projects/${id}`,
      githubRepo: rawProject.githubRepo || rawProject.github || "https://github.com/AAC-GRIET",
      paperLink: rawProject.paperLink || rawProject.docLink || "",
      year: rawProject.publishedAt ? new Date(rawProject.publishedAt).getFullYear().toString() : (rawProject.year || "2025"),
      desc: rawProject.description || rawProject.content || "Autonomous engineering prototype engineered at the Advanced Academic Center.",
      content: rawProject.content || rawProject.description || "",
      team: Array.isArray(rawProject.names) ? rawProject.names.join(", ") : (rawProject.names || rawProject.author || rawProject.team || "AAC Research Cohort"),
    }
    : (fallbackProject || FALLBACK_PROJECTS.uav);

  const handleCopyRef = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(window.location.href);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2000);
    }
  };

  return (
    <>
      <Head>
        <title>{`${project.title} // AAC GRIET`}</title>
        <meta name="description" content={project.desc} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <main
        className="stage projects-page min-h-screen flex flex-col justify-between"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Stage Viewport */}
        <div className="pt-28 sm:pt-32 pb-12 px-3 sm:px-6 lg:px-8 max-w-[1720px] mx-auto w-full flex-1 flex flex-col">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-2 text-xs font-mono font-semibold"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            <Link href="/projects" className="hover:underline transition-colors" style={{ color: "var(--aac-primary)" }}>
              Projects
            </Link>
            <span>/</span>
            <span className="font-bold" style={{ color: "var(--aac-teal)" }}>
              {project.field || "Prototype"}
            </span>
            <span>/</span>
            <span className="font-bold truncate" style={{ color: "var(--aac-text-primary)" }}>
              {project.title}
            </span>
          </nav>
          <div className="w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch min-h-[600px] lg:min-h-[720px]">

            {/* ====================================================================
                LEFT COLUMN: BIG PANEL WITH UPLOADED IMAGE
                ==================================================================== */}
            <div
              className="aac-emboss-card lg:col-span-6 h-[440px] sm:h-[520px] lg:h-auto relative rounded-2xl sm:rounded-3xl overflow-hidden border shadow-xl group flex flex-col justify-between"
              style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
            >
              {/* Uploaded Image */}
              <img
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover absolute inset-0 select-none group-hover:scale-[1.02] transition-transform duration-700 ease-out"
              />

              {/* Ambient Vignette Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/55 pointer-events-none" />

              {/* Top-Left Bar over image: Brand + Back Button */}
              <div className="relative z-10 p-5 sm:p-7 flex items-center justify-between pointer-events-auto">
                <div className="flex flex-col gap-2.5">
                  <span className="aac-on-photo font-mono text-xs uppercase tracking-[0.22em] text-white/95 font-bold drop-shadow">
                    aac // griet
                  </span>
                  <Link
                    href="/projects"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border font-sans text-xs font-bold transition-all cursor-pointer shadow-lg active:scale-95 group/back"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaArrowLeft
                      className="text-xs group-hover/back:-translate-x-0.5 transition-transform"
                      style={{ color: "var(--aac-primary)" }}
                    />
                    <span>Back to Projects</span>
                  </Link>
                </div>

                <span
                  className="px-3.5 py-1 rounded-full text-xs font-mono uppercase tracking-wider font-bold shadow-md"
                  style={{
                    background: "var(--aac-primary)",
                    color: "var(--aac-primary-contrast)",
                  }}
                >
                  {project.services?.split(",")[0] || "PROJECT"}
                </span>
              </div>

              {/* Bottom Over Image */}
              <div className="relative z-10 p-5 sm:p-7 aac-on-photo">
                <p className="font-mono text-xs text-white/95 font-bold truncate">
                  {project.client}
                </p>
              </div>
            </div>

            {/* ====================================================================
                RIGHT COLUMN: TWO STACKED PANELS
                ==================================================================== */}
            <div className="lg:col-span-6 flex flex-col gap-4 lg:gap-6 min-h-0">

              {/* TOP-RIGHT PANEL: BRIEF, SPECS TABLE, AND PROJECT TITLE */}
              <div
                className="aac-emboss-card flex-1 rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-lg relative overflow-y-auto"
                style={{
                  background: "color-mix(in srgb, var(--aac-primary) 10%, var(--aac-surface))",
                  border: "1px solid color-mix(in srgb, var(--aac-primary) 34%, var(--aac-border))",
                  borderTop: "3px solid var(--aac-primary)",
                }}
              >
                <div
                  className="flex items-center justify-between pb-3 mb-4"
                  style={{ borderBottom: "1px solid var(--aac-border)" }}
                >
                  <span
                    className="font-mono text-xs uppercase tracking-widest font-bold"
                    style={{ color: "var(--aac-primary)" }}
                  >
                    Project Overview
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-xs font-bold uppercase flex items-center gap-1.5"
                      style={{ color: "var(--aac-teal)" }}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ background: "var(--aac-teal)" }} />
                      AAC GRIET
                    </span>
                  </div>
                </div>

                {/* Overview paragraph */}
                <div className="space-y-3 mb-4">
                  <p
                    className="font-sans text-sm leading-relaxed font-medium"
                    style={{ color: "var(--aac-text-primary)" }}
                  >
                    {project.desc}
                  </p>
                </div>

                {/* Technical Specifications Grid */}
                <div
                  className="grid grid-cols-2 gap-y-3 gap-x-6 my-2 py-4 font-mono text-xs"
                  style={{
                    borderTop: "1px solid var(--aac-border)",
                    borderBottom: "1px solid var(--aac-border)",
                  }}
                >
                  <div>
                    <span
                      className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      CLIENT
                    </span>
                    <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                      {project.client}
                    </span>
                  </div>
                  <div>
                    <span
                      className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      FIELD
                    </span>
                    <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                      {project.field}
                    </span>
                  </div>
                  <div>
                    <span
                      className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      SERVICES
                    </span>
                    <span
                      className="font-bold uppercase truncate block"
                      style={{ color: "var(--aac-text-primary)" }}
                      title={project.services}
                    >
                      {project.services}
                    </span>
                  </div>
                  <div>
                    <span
                      className="uppercase tracking-wider block text-xs font-bold mb-0.5"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      YEAR
                    </span>
                    <span className="font-bold uppercase" style={{ color: "var(--aac-burgundy)" }}>
                      {project.year}
                    </span>
                  </div>
                </div>

                {/* Project Title and Subtitle */}
                <div className="pt-3">
                  <h1
                    className="font-sans font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-tight leading-tight"
                    style={{ color: "var(--aac-text-primary)" }}
                  >
                    {project.title}
                  </h1>
                  <p
                    className="font-sans text-sm mt-1.5 font-medium"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {project.subtitle}
                  </p>
                </div>
              </div>

              {/* BOTTOM-RIGHT PANEL: CONTENT & ICON BUTTONS */}
              <div
                className="aac-emboss-card flex-1 rounded-2xl sm:rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-lg relative overflow-y-auto"
                style={{
                  background: "color-mix(in srgb, var(--aac-teal) 10%, var(--aac-surface))",
                  border: "1px solid color-mix(in srgb, var(--aac-teal) 34%, var(--aac-border))",
                  borderTop: "3px solid var(--aac-teal)",
                }}
              >
                <div className="space-y-4">
                  <div
                    className="flex items-center justify-between pb-3 font-mono text-xs font-bold uppercase tracking-wider"
                    style={{
                      borderBottom: "1px solid var(--aac-border)",
                      color: "var(--aac-text-secondary)",
                    }}
                  >
                    <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--aac-teal)" }}>
                      <span className="w-2 h-2 rounded-full" style={{ background: "var(--aac-teal)" }} />
                      Implementation Details
                    </span>
                    <span>AAC REPOSITORY</span>
                  </div>

                  {/* Detailed Body Paragraphs / Team */}
                  <div className="font-sans text-sm font-medium leading-relaxed max-h-36 overflow-y-auto pr-2 custom-scroll">
                    <p style={{ color: "var(--aac-text-primary)" }}>
                      {project.content && project.content !== project.desc
                        ? project.content
                        : project.desc}
                    </p>

                    {project.team && (
                      <div
                        className="mt-3 pt-3 flex items-center gap-2 font-mono text-xs"
                        style={{ borderTop: "1px solid var(--aac-border)" }}
                      >
                        <span className="uppercase font-bold" style={{ color: "var(--aac-burgundy)" }}>
                          Contributors:
                        </span>
                        <span className="font-semibold" style={{ color: "var(--aac-text-primary)" }}>
                          {project.team}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tactile Icon Buttons for Opening Project Links */}
                <div
                  className="pt-4 flex flex-wrap items-center justify-between gap-4"
                  style={{ borderTop: "1px solid var(--aac-border)" }}
                >
                  <div
                    className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    <span>Project Links</span>
                  </div>

                  <div className="flex items-center gap-3">
                    {project.githubRepo && (
                      <a
                        href={project.githubRepo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-text-primary)",
                        }}
                        aria-label="GitHub Repository"
                        title="Open GitHub Repository"
                      >
                        <FaGithub className="text-lg sm:text-xl" />
                      </a>
                    )}

                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-teal)",
                        }}
                        aria-label="Live Project Page"
                        title="Open Live Project Page"
                      >
                        <FaGlobe className="text-lg sm:text-xl" />
                      </a>
                    )}

                    {(project.paperLink || project.services?.includes("PATENT")) && (
                      <a
                        href={project.paperLink || "/Patents"}
                        target={project.paperLink ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-burgundy)",
                        }}
                        aria-label="Documentation / Patent"
                        title="View Patent / Research Docs"
                      >
                        <FaBookOpen className="text-base sm:text-lg" />
                      </a>
                    )}

                    <a
                      href={project.link || "/projects"}
                      className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                      style={{
                        background: "var(--aac-primary)",
                        color: "var(--aac-primary-contrast)",
                      }}
                      aria-label="Direct Link"
                      title="Open Project Direct Link"
                    >
                      <FaExternalLinkAlt className="text-base" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyRef}
                      className="relative group w-11 h-11 sm:w-12 sm:h-12 rounded-xl border flex items-center justify-center transition-all duration-200 shadow-sm active:scale-95 cursor-pointer"
                      style={{
                        background: "var(--aac-bg-elevated)",
                        borderColor: "var(--aac-border)",
                        color: copiedRef ? "var(--aac-teal)" : "var(--aac-text-secondary)",
                      }}
                      aria-label="Share Link"
                      title="Share Project"
                    >
                      {copiedRef ? (
                        <FaCheck className="text-sm" />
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

        {/* Global Footer */}
        <GarcyFooter />

        {/* Command Palette */}
        <GarcyCommandPalette
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
        />

        {/* Case Studies */}
        <GarcyCaseStudies
          isOpen={caseStudiesOpen}
          onClose={() => setCaseStudiesOpen(false)}
        />
      </main>
    </>
  );
}
