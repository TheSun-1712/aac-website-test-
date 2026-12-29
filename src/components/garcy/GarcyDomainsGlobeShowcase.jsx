import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
  FaCheckCircle,
  FaTimes,
  FaLayerGroup,
} from "react-icons/fa";
import GarcyDomainModel3D from "./GarcyDomainModel3D";

// 5 AAC Specialized Domains with Rich Telemetry & Blueprint Specs
const AAC_DOMAINS = [
  {
    code: "01",
    shortName: "WEB",
    title: "Web Development",
    tagline: "High-Performance Cloud & Distributed Web Systems",
    hubCity: "HYDERABAD",
    coordinates: "17.52° N, 78.36° E",
    accent: "var(--aac-teal)",
    threeColor: "#2AD1A3",
    badgeText: "#FFFFFF",
    heroMetric: "50+ REPOS",
    heroMetricLabel: "PRODUCTION REPOSITORIES // 100K+ SESSIONS",
    subMetric1: "EDGE COMPUTE",
    subMetric1Val: "VERCEL & CLOUDFLARE",
    subMetric2: "MICROSERVICES",
    subMetric2Val: "DOCKER & FASTAPI",
    description:
      "Full-stack software engineering using modern component paradigms, distributed cloud infrastructure, microservices, and edge computing for institutional scalability.",
    technologies: ["React", "Next.js", "TypeScript", "Node.js", "PostgreSQL", "Docker", "TailwindCSS"],
    deliverables: ["Enterprise Student Portal", "Distributed Research Archive", "Real-Time Telemetry Dashboard"],
    modelName: "Voxel Web Development Workstation",
  },
  {
    code: "02",
    shortName: "APP",
    title: "App Development",
    tagline: "Native & Cross-Platform Mobile Architectures",
    hubCity: "TOKYO",
    coordinates: "35.67° N, 139.65° E",
    accent: "#38BDF8",
    threeColor: "#38BDF8",
    badgeText: "#0E1211",
    heroMetric: "60 FPS",
    heroMetricLabel: "ZERO FRAME DROPS // <25MB RAM USAGE",
    subMetric1: "STATE ENGINE",
    subMetric1Val: "RIVERPOD & REDUX",
    subMetric2: "OFFLINE FIRST",
    subMetric2Val: "SQLITE & WATERMELON",
    description:
      "Engineered mobile experiences with offline-first synchronization, low memory footprint, and reactive state architectures across iOS & Android devices.",
    technologies: ["Flutter", "React Native", "Swift", "Kotlin", "Firebase", "SQLite", "GraphQL"],
    deliverables: ["AAC Mobile Companion", "Campus Navigation & Events Client", "Offline Assessment App"],
    modelName: "Apple iPhone Duo Hardware Chassis",
  },
  {
    code: "03",
    shortName: "ML & DL",
    title: "Machine Learning & Deep Learning",
    tagline: "Neural Architectures, Predictive Analytics & Deep Networks",
    hubCity: "SAN FRANCISCO",
    coordinates: "37.77° N, -122.41° E",
    accent: "var(--aac-primary)",
    threeColor: "#F05A3C",
    badgeText: "var(--aac-primary-contrast)",
    heroMetric: "1.2B TENSORS",
    heroMetricLabel: "<15MS EDGE INFERENCE // COGNITIVE LAB",
    subMetric1: "VISION CORE",
    subMetric1Val: "YOLOv8 & OPENCV",
    subMetric2: "FOUNDATION AI",
    subMetric2Val: "HUGGINGFACE & CUDA",
    description:
      "Applied machine learning and deep neural network research spanning predictive analytics, pattern recognition, and autonomous decision systems.",
    technologies: ["PyTorch", "TensorFlow", "Scikit-Learn", "CUDA", "OpenCV", "Pandas", "Python"],
    deliverables: ["Vision Object Classifier", "Predictive Diagnostic Engine", "Edge Defect Detection Model"],
    modelName: "Artificial Neural Network Synaptic Core",
  },
  {
    code: "04",
    shortName: "IOT",
    title: "Internet of Things",
    tagline: "Embedded Telemetry & Smart Sensor Networks",
    hubCity: "ZURICH",
    coordinates: "47.37° N, 8.54° E",
    accent: "var(--aac-burgundy)",
    threeColor: "#E06D94",
    badgeText: "#FFFFFF",
    heroMetric: "24/7 NODES",
    heroMetricLabel: "868MHZ LORAWAN // ENCRYPTED MESH",
    subMetric1: "FIRMWARE",
    subMetric1Val: "EMBEDDED C++ / RTOS",
    subMetric2: "RADIO TELEMETRY",
    subMetric2Val: "MQTT & LORAWAN",
    description:
      "Low-latency hardware integration, microcontroller programming, sensor networks, edge machine learning, and environmental automation protocols.",
    technologies: ["ESP32", "Arduino", "Raspberry Pi", "MQTT", "C / C++", "Zigbee", "LoRaWAN"],
    deliverables: ["Smart Campus Energy Grid", "Autonomous Weather Node", "Lab Environmental Telemetry"],
    modelName: "Moon Rover Autonomous Sensory Vehicle",
  },
  {
    code: "05",
    shortName: "LLM & VLM",
    title: "Language & Vision Models",
    tagline: "Multimodal Transformers, LLMs & Visual Reasoning",
    hubCity: "SINGAPORE",
    coordinates: "1.35° N, 103.81° E",
    accent: "#A855F7",
    threeColor: "#A855F7",
    badgeText: "#FFFFFF",
    heroMetric: "MULTIMODAL",
    heroMetricLabel: "TEXT + VISION FOUNDATION MODELS // RAG & CV",
    subMetric1: "LANGUAGE CORE",
    subMetric1Val: "LLMS & TRANSFORMERS",
    subMetric2: "VISION CORE",
    subMetric2Val: "VLMS & IMAGE UNDERSTANDING",
    description:
      "Multimodal foundation models uniting large language understanding, computer vision reasoning, retrieval-augmented generation, and fine-tuned inference.",
    technologies: ["PyTorch", "Transformers", "HuggingFace", "OpenCV", "LangChain", "CUDA", "FastAPI"],
    deliverables: ["Multimodal Visual Assistant", "Domain-Specific LLM Agent", "Vision-Language Classifier"],
    modelName: "Language & Vision Generative Core",
  },
];

export default function GarcyDomainsGlobeShowcase() {
  const [activeDomain, setActiveDomain] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const total = AAC_DOMAINS.length;
  const current = AAC_DOMAINS[activeDomain];

  const handleStep = useCallback(
    (direction) => {
      setActiveDomain((prev) => (prev + direction + total) % total);
    },
    [total]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight") handleStep(1);
      if (e.key === "ArrowLeft") handleStep(-1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleStep]);

  return (
    <section className="relative w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      
      {/* Background radial atmosphere tinted by active domain (radial gradient avoids expensive blur FBO) */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-1000 opacity-20"
        style={{
          background: `radial-gradient(circle 600px at 50% 50%, ${current.accent} 0%, transparent 70%)`,
        }}
      />

      {/* ======================================================================
          TOP LEVEL 3-COLUMN MASTER STAGE (Matching Fold Line Architecture)
          ====================================================================== */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* --------------------------------------------------------------------
            LEFT COLUMN: MISSION HEADLINE & GLOWING 3D RED BEACON ORB
            -------------------------------------------------------------------- */}
        <div className="lg:col-span-3 flex flex-col justify-between space-y-8 text-left">
          <div>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[var(--aac-text-primary)] tracking-tight leading-none mb-3">
              Every domain <br />
              <span
                className="transition-colors duration-500 font-serif italic font-normal"
                style={{ color: current.accent }}
              >
                folds into
              </span>{" "}
              excellence.
            </h2>

            <p className="font-sans text-sm font-medium text-[var(--aac-text-secondary)] leading-relaxed">
              Conceived in 2004, AAC operates five specialized technical labs preparing student fellows across computational, embedded, and cognitive disciplines.
            </p>
          </div>
        </div>

        {/* CENTER STAGE: TILTED 3D PEDESTAL + CENTERED 3D HARDWARE MODEL */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-h-[480px] sm:min-h-[540px]">
          
          <div
            className="relative w-full aspect-square max-w-[480px] rounded-full border border-[var(--aac-border)] shadow-2xl flex flex-col items-center justify-center overflow-visible"
            style={{
              background: "linear-gradient(180deg, var(--aac-surface) 0%, var(--aac-bg-elevated) 100%)",
              transform: "perspective(1200px) rotateX(18deg)",
            }}
          >
            {/* Subtle Pedestal Concentric Ring Insets */}
            <div className="absolute inset-4 rounded-full border border-[var(--aac-border)]/70 pointer-events-none" />
            <div className="absolute inset-12 rounded-full border border-[var(--aac-border)]/50 pointer-events-none" />

            {/* Central Stage: Hero 3D Domain Model */}
            <div className="relative w-full h-[300px] sm:h-[350px] flex items-center justify-center z-10">
              <GarcyDomainModel3D
                domainIndex={activeDomain}
                accentColor={current.threeColor}
              />
            </div>

            {/* Lower Stage: Spec Plate */}
            <div className="relative z-20 w-[92%] -mt-4 mb-2">
              <div
                className="relative rounded-2xl p-5 border-2 shadow-xl transition-all duration-500 backdrop-blur-md"
                style={{
                  backgroundColor: "var(--aac-surface)",
                  borderColor: current.accent,
                  boxShadow: `0 14px 34px -10px color-mix(in srgb, ${current.accent} 30%, transparent)`,
                }}
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-15 pointer-events-none"
                  style={{
                    backgroundImage: `radial-gradient(circle at 50% 50%, ${current.accent} 1px, transparent 1px)`,
                    backgroundSize: "16px 16px",
                  }}
                />

                <div className="relative flex items-center justify-between font-mono text-xs uppercase tracking-wider mb-2">
                  <span
                    className="font-bold px-2.5 py-0.5 rounded-full shadow-sm"
                    style={{
                      backgroundColor: current.accent,
                      color: current.badgeText,
                    }}
                  >
                    DOMAIN NO. {current.code}
                  </span>
                  <span className="text-[var(--aac-text-secondary)] font-semibold truncate ml-2">{current.modelName}</span>
                </div>

                <h3 className="relative font-sans font-extrabold text-xl sm:text-2xl text-[var(--aac-text-primary)] tracking-tight">
                  {current.title}
                </h3>
                <p className="relative font-sans text-sm font-medium text-[var(--aac-text-secondary)] truncate mt-0.5">
                  {current.tagline}
                </p>

                <div className="relative mt-4 pt-3 border-t border-[var(--aac-border)] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    className="w-8 h-8 rounded-full bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-primary)] text-[var(--aac-text-primary)] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                    aria-label="Previous Domain"
                  >
                    <FaChevronLeft className="text-xs" />
                  </button>

                  <span
                    className="font-mono text-xs font-bold uppercase tracking-wider"
                    style={{ color: current.accent }}
                  >
                    SPECIMEN: {current.shortName}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    className="w-8 h-8 rounded-full bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-primary)] text-[var(--aac-text-primary)] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                    aria-label="Next Domain"
                  >
                    <FaChevronRight className="text-xs" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: TELEMETRY DOSSIER PANEL */}
        <div className="lg:col-span-4 flex flex-col justify-between space-y-6 text-left">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider shadow-sm"
                style={{
                  backgroundColor: current.accent,
                  color: current.badgeText,
                }}
              >
                SPECIALIZATION &bull; DOMAIN {current.code}
              </span>
            </div>

            <div className="font-mono text-xs font-bold text-[var(--aac-text-secondary)] uppercase tracking-wider">
              <span>{current.shortName}</span> &bull; <span>DOMAIN {current.code}</span> &bull; <span>{current.technologies.length} TECHNOLOGIES</span>
            </div>

            <div>
              <h3 className="font-sans font-extrabold text-3xl sm:text-4xl text-[var(--aac-text-primary)] tracking-tight leading-tight">
                {current.title}
              </h3>
            </div>

            <div className="space-y-2 pt-2 border-t border-[var(--aac-border)]">
              <span className="font-mono text-xs font-bold text-[var(--aac-text-secondary)] uppercase tracking-wider block">
                LANGUAGES &amp; CORE STACK:
              </span>
              <motion.div
                key={activeDomain}
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.04 } },
                }}
                className="flex flex-wrap gap-1.5"
              >
                {current.technologies.map((tech) => (
                  <motion.span
                    key={tech}
                    variants={{
                      hidden: { opacity: 0, y: 8, scale: 0.92 },
                      show: { opacity: 1, y: 0, scale: 1 },
                    }}
                    transition={{ duration: 0.25 }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--aac-surface)] border border-[var(--aac-border)] text-xs font-bold font-mono text-[var(--aac-text-primary)]"
                  >
                    {tech}
                  </motion.span>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Direct Navigation to Projects & Research */}
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href={`/projects?domain=${encodeURIComponent(
                current.shortName === "WEB"
                  ? "Web Development"
                  : current.shortName === "APP"
                    ? "App Development"
                    : current.shortName === "IOT"
                      ? "IoT"
                      : current.shortName === "LLM & VLM"
                        ? "Computer Vision"
                        : "Machine Learning & Deep Learning"
              )}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-xs font-bold uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer hover:brightness-110"
              style={{
                backgroundColor: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              <span>Explore {current.shortName} Projects</span>
              <FaExternalLinkAlt className="text-xs" />
            </Link>

            <Link
              href="/Research"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer"
              style={{
                borderColor: "var(--aac-teal)",
                color: "var(--aac-text-primary)",
                backgroundColor: "color-mix(in srgb, var(--aac-teal) 18%, var(--aac-surface))",
              }}
            >
              <span>View Research</span>
            </Link>
          </div>
        </div>

      </div>

      {/* BOTTOM CASSETTE SELECTOR */}
      <div className="relative mt-12 pt-6 border-t border-[var(--aac-border)] flex flex-wrap items-center justify-between gap-6">
        
        <div className="font-mono text-xs font-semibold text-[var(--aac-text-secondary)] flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full animate-ping"
            style={{ backgroundColor: current.accent }}
          />
          <span className="text-[var(--aac-text-primary)] font-bold">3D SPECIMEN:</span>
          <span>{current.modelName}</span>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <div className="flex items-end gap-1.5 h-10">
            {AAC_DOMAINS.map((dom, idx) => {
              const isSelected = activeDomain === idx;
              return (
                <button
                  key={dom.code}
                  type="button"
                  onClick={() => setActiveDomain(idx)}
                  className={`w-6 sm:w-7 rounded-t-md transition-all duration-300 cursor-pointer flex flex-col items-center justify-end pb-1 ${
                    isSelected
                      ? "h-10 shadow-md"
                      : "h-7 bg-[var(--aac-bg-elevated)] hover:bg-[var(--aac-surface)] border border-[var(--aac-border)]"
                  }`}
                  style={{
                    backgroundColor: isSelected ? dom.accent : undefined,
                  }}
                  title={dom.title}
                  aria-label={`Select ${dom.title}`}
                >
                  <span
                    className="font-mono text-xs font-bold"
                    style={{
                      color: isSelected ? dom.badgeText : "var(--aac-text-secondary)",
                    }}
                  >
                    {dom.code}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="font-mono text-xs font-bold text-[var(--aac-text-primary)] tracking-wider pl-2 border-l border-[var(--aac-border)]">
            <span style={{ color: current.accent }}>{current.code}</span>
            <span className="text-[var(--aac-text-secondary)]"> / 05</span>
          </div>
        </div>

      </div>

      {/* DEEP-DIVE MODAL */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[130] bg-[var(--aac-overlay)] backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-[var(--aac-surface)] border border-[var(--aac-border)] p-6 sm:p-8 shadow-2xl text-left overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--aac-border)] pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span
                  className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: current.accent,
                    color: current.badgeText,
                  }}
                >
                  DOMAIN {current.code} SPECIFICATION
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] text-[var(--aac-text-secondary)] hover:text-[var(--aac-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>

            <h3 className="font-sans font-extrabold text-2xl sm:text-3xl text-[var(--aac-text-primary)] mb-1">
              {current.title}
            </h3>
            <p className="font-sans text-sm font-medium text-[var(--aac-text-secondary)] mb-6">
              {current.tagline}
            </p>

            <div className="p-4 rounded-2xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] mb-6 flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: current.accent, color: current.badgeText }}
              >
                <FaLayerGroup />
              </div>
              <div>
                <span className="font-mono text-xs font-bold text-[var(--aac-text-secondary)] uppercase tracking-wider block">
                  3D HARDWARE SPECIMEN
                </span>
                <span className="font-sans text-sm text-[var(--aac-text-primary)] font-bold block">
                  {current.modelName}
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--aac-text-primary)] font-bold block">
                FLAGSHIP LAB DELIVERABLES &amp; PROTOTYPES
              </span>
              <div className="space-y-2">
                {current.deliverables.map((del) => (
                  <div
                    key={del}
                    className="p-3 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] flex items-center gap-3 text-sm font-medium text-[var(--aac-text-primary)]"
                  >
                    <FaCheckCircle className="text-[var(--aac-teal)] flex-shrink-0" />
                    <span>{del}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--aac-text-primary)] font-bold block">
                CURRICULAR TECHNOLOGIES
              </span>
              <div className="flex flex-wrap gap-2">
                {current.technologies.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-lg bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] text-xs font-bold font-mono text-[var(--aac-text-primary)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--aac-border)] flex justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-[var(--aac-primary)] hover:bg-[var(--aac-primary-hover)] text-[var(--aac-primary-contrast)] font-bold font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Close Spec
              </button>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}

