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
    accent: "#10B981", // Emerald
    accentBg: "rgba(16, 185, 129, 0.15)",
    accentBorder: "rgba(16, 185, 129, 0.4)",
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
    accent: "#06B6D4", // Cyan
    accentBg: "rgba(6, 182, 212, 0.15)",
    accentBorder: "rgba(6, 182, 212, 0.4)",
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
    shortName: "DL",
    title: "Deep Learning",
    tagline: "Neural Architectures, Transformers & Cognitive AI",
    shortName: "ML & DL",
    title: "Machine Learning & Deep Learning",
    tagline: "Neural Architectures, Predictive Analytics & Deep Networks",
    hubCity: "SAN FRANCISCO",
    coordinates: "37.77° N, -122.41° E",
    accent: "#B97858", // Oxidised Copper
    accentBg: "rgba(185, 120, 88, 0.16)",
    accentBorder: "rgba(185, 120, 88, 0.45)",
    heroMetric: "1.2B TENSORS",
    heroMetricLabel: "<15MS EDGE INFERENCE // COGNITIVE LAB",
    subMetric1: "VISION CORE",
    subMetric1Val: "YOLOv8 & OPENCV",
    subMetric2: "FOUNDATION AI",
    subMetric2Val: "HUGGINGFACE & CUDA",
    description:
      "Applied artificial intelligence and deep neural network research spanning computer vision, natural language modeling, and autonomous decision systems.",
    technologies: ["PyTorch", "TensorFlow", "Transformers", "CUDA", "OpenCV", "Scikit-Learn", "Python"],
    deliverables: ["Vision Object Classifier", "NLP Academic Synthesizer", "Edge Defect Detection Model"],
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
    accent: "#F97316", // Coral Orange
    accentBg: "rgba(249, 115, 22, 0.15)",
    accentBorder: "rgba(249, 115, 22, 0.4)",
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
    shortName: "MLOPS",
    title: "Machine Learning Operations",
    tagline: "Production Machine Learning Pipelines & Deployments",
    shortName: "LLM & VLM",
    title: "Language & Vision Models",
    tagline: "Multimodal Transformers, LLMs & Visual Reasoning",
    hubCity: "SINGAPORE",
    coordinates: "1.35° N, 103.81° E",
    accent: "#8B5CF6", // Electric Violet
    accentBg: "rgba(139, 92, 246, 0.15)",
    accentBorder: "rgba(139, 92, 246, 0.4)",
    heroMetric: "99.9% UPTIME",
    heroMetricLabel: "AUTOMATED CI/CD // ZERO DOWNTIME",
    subMetric1: "REGISTRY",
    subMetric1Val: "MLFLOW & KUBEFLOW",
    subMetric2: "DEPLOYMENT",
    subMetric2Val: "KUBERNETES & GITOPS",
    heroMetric: "MULTIMODAL",
    heroMetricLabel: "TEXT + VISION FOUNDATION MODELS // RAG & CV",
    subMetric1: "LANGUAGE CORE",
    subMetric1Val: "LLMS & TRANSFORMERS",
    subMetric2: "VISION CORE",
    subMetric2Val: "VLMS & IMAGE UNDERSTANDING",
    description:
      "Automated continuous training pipelines, model monitoring, containerization, scalable inference microservices, and reproducibility frameworks.",
    technologies: ["Kubeflow", "MLflow", "Docker", "Kubernetes", "FastAPI", "Prometheus", "GitOps"],
    deliverables: ["Automated Model Registry", "Live Inference Microservice", "Drift Detection Pipeline"],
    modelName: "ChatGPT Generative Operations Engine",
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
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl lg:text-5xl text-[#F0EDE3] tracking-tight leading-none mb-3">
              Every domain <br />
              <span
                className="transition-colors duration-500 font-serif italic font-normal"
                style={{ color: current.accent }}
              >
                folds into
              </span>{" "}
              excellence.
            </h2>

            <p className="font-sans text-xs sm:text-sm text-[#C0BBAE] leading-relaxed font-normal">
              Conceived in 2004, AAC operates five specialized technical labs preparing student fellows across computational, embedded, and cognitive disciplines.
            </p>
          </div>
        </div>

        {/* CENTER STAGE: TILTED 3D PEDESTAL + CENTERED 3D HARDWARE MODEL */}
        <div className="lg:col-span-5 relative flex flex-col items-center justify-center min-h-[480px] sm:min-h-[540px]">
          
          <div
            className="relative w-full aspect-square max-w-[480px] rounded-full border border-[#535448] bg-gradient-to-b from-[#36372F] via-[#2D2E28] to-[#20211D] shadow-[0_28px_70px_rgba(12,12,10,0.65)] flex flex-col items-center justify-center overflow-visible"
            style={{
              transform: "perspective(1200px) rotateX(18deg)",
            }}
          >
            {/* Subtle Pedestal Concentric Ring Insets */}
            <div className="absolute inset-4 rounded-full border border-[#F0EDE3]/10 pointer-events-none" />
            <div className="absolute inset-12 rounded-full border border-[#F0EDE3]/10 pointer-events-none" />

            {/* Central Stage: Hero 3D Domain Model */}
            <div className="relative w-full h-[300px] sm:h-[350px] flex items-center justify-center z-10">
              <GarcyDomainModel3D
                domainIndex={activeDomain}
                accentColor={current.accent}
              />
            </div>

            {/* Lower Stage: Spec Plate */}
            <div className="relative z-20 w-[92%] -mt-4 mb-2">
              <div
                className="relative rounded-2xl p-5 border shadow-xl transition-all duration-500 backdrop-blur-md"
                style={{
                  backgroundColor: "rgba(54, 55, 47, 0.96)",
                  borderColor: current.accentBorder,
                  boxShadow: `0 14px 34px -10px ${current.accent}33`,
                }}
              >
                <div
                  className="absolute inset-0 rounded-2xl opacity-15 pointer-events-none"
                  style={{
                    backgroundImage: `radial-gradient(circle at 50% 50%, ${current.accent} 1px, transparent 1px)`,
                    backgroundSize: "16px 16px",
                  }}
                />

                <div className="relative flex items-center justify-between font-mono text-[9.5px] uppercase tracking-wider mb-2">
                  <span
                    className="font-bold px-2 py-0.5 rounded-full"
                    style={{
                      color: current.accent,
                      backgroundColor: current.accentBg,
                      border: `1px solid ${current.accentBorder}`,
                    }}
                  >
                    DOMAIN NO. {current.code}
                  </span>
                  <span className="text-[#C0BBAE]">{current.modelName}</span>
                </div>

                <h3 className="relative font-sans font-extrabold text-xl sm:text-2xl text-[#F0EDE3] tracking-tight">
                  {current.title}
                </h3>
                <p className="relative font-sans text-[11px] text-[#C0BBAE] truncate mt-0.5">
                  {current.tagline}
                </p>

                <div className="relative mt-4 pt-3 border-t border-[#535448] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    className="w-8 h-8 rounded-full bg-[#2D2E28] border border-[#535448] hover:border-[#B97858] text-[#F0EDE3] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                    aria-label="Previous Domain"
                  >
                    <FaChevronLeft className="text-[10px]" />
                  </button>

                  <span className="font-mono text-[9.5px] text-[#DDAF8D] font-semibold uppercase tracking-wider">
                    SPECIMEN: {current.shortName}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    className="w-8 h-8 rounded-full bg-[#2D2E28] border border-[#535448] hover:border-[#B97858] text-[#F0EDE3] flex items-center justify-center transition-all cursor-pointer shadow-sm active:scale-95"
                    aria-label="Next Domain"
                  >
                    <FaChevronRight className="text-[10px]" />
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
                className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border"
                style={{
                  color: current.accent,
                  backgroundColor: current.accentBg,
                  borderColor: current.accentBorder,
                }}
              >
                SPECIALIZATION &bull; DOMAIN {current.code}
              </span>
            </div>

            <div className="font-mono text-[10.5px] text-[#C0BBAE] uppercase tracking-wider">
              <span>{current.shortName}</span> &bull; <span>DOMAIN {current.code}</span> &bull; <span>{current.technologies.length} TECHNOLOGIES</span>
            </div>

            <div>
              <h3 className="font-sans font-extrabold text-3xl sm:text-4xl text-[#F0EDE3] tracking-tight leading-tight">
                {current.title}
              </h3>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#535448]">
              <span className="font-mono text-[9.5px] text-[#C0BBAE] uppercase tracking-wider block">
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
                    className="px-2.5 py-1 rounded-lg bg-[#36372F] border border-[#535448] text-[10.5px] font-mono text-[#F0EDE3]"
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
              href={`/projects?domain=${encodeURIComponent(current.shortName === "APP" ? "App Dev" : current.shortName === "IOT" ? "Embedded" : current.shortName)}`}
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-xs font-bold uppercase tracking-wider text-[#F0EDE3] transition-all shadow-md active:scale-95 cursor-pointer hover:brightness-110"
              style={{
                backgroundColor: "var(--aac-primary, #B97858)",
              }}
            >
              <span>Explore {current.shortName} Projects</span>
              <FaExternalLinkAlt className="text-[10px]" />
            </Link>

            <Link
              href="/Research"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-sans text-xs font-semibold uppercase tracking-wider border transition-all cursor-pointer hover:border-[#B97858]"
              style={{
                borderColor: "var(--aac-border, #535448)",
                color: "var(--aac-text-primary, #F0EDE3)",
                backgroundColor: "var(--aac-surface, #36372F)",
              }}
            >
              <span>View Research</span>
            </Link>
          </div>
        </div>

      </div>

      {/* BOTTOM CASSETTE SELECTOR */}
      <div className="relative mt-12 pt-6 border-t border-[#535448] flex flex-wrap items-center justify-between gap-6">
        
        <div className="font-mono text-xs text-[#C0BBAE] flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full animate-ping"
            style={{ backgroundColor: current.accent }}
          />
          <span className="text-[#F0EDE3] font-semibold">3D SPECIMEN:</span>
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
                  className={`w-4 sm:w-5 rounded-t-md transition-all duration-300 cursor-pointer flex flex-col items-center justify-end pb-1 ${
                    isSelected
                      ? "h-10 shadow-md"
                      : "h-6 bg-[#2D2E28] hover:bg-[#414238] border border-[#535448]"
                  }`}
                  style={{
                    backgroundColor: isSelected ? dom.accent : undefined,
                  }}
                  title={dom.title}
                  aria-label={`Select ${dom.title}`}
                >
                  <span
                    className={`font-mono text-[8.5px] font-bold ${
                      isSelected ? "text-[#242521]" : "text-[#C0BBAE]"
                    }`}
                  >
                    {dom.code}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="font-mono text-xs font-bold text-[#F0EDE3] tracking-wider pl-2 border-l border-[#535448]">
            <span style={{ color: current.accent }}>{current.code}</span>
            <span className="text-[#C0BBAE]"> / 05</span>
          </div>
        </div>

      </div>

      {/* DEEP-DIVE MODAL */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl rounded-3xl bg-[#36372F] border border-[#535448] p-6 sm:p-8 shadow-2xl text-left overflow-y-auto max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#535448] pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span
                  className="px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                  style={{
                    color: current.accent,
                    backgroundColor: current.accentBg,
                  }}
                >
                  DOMAIN {current.code} SPECIFICATION
                </span>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#2D2E28] border border-[#535448] text-[#C0BBAE] hover:text-[#F0EDE3] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>

            <h3 className="font-sans font-extrabold text-2xl sm:text-3xl text-[#F0EDE3] mb-1">
              {current.title}
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#C0BBAE] mb-6">
              {current.tagline}
            </p>

            <div className="p-4 rounded-2xl bg-[#2D2E28] border border-[#535448] mb-6 flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: current.accentBg, color: current.accent }}
              >
                <FaLayerGroup />
              </div>
              <div>
                <span className="font-mono text-[9.5px] text-[#C0BBAE] uppercase tracking-wider block">
                  3D HARDWARE SPECIMEN
                </span>
                <span className="font-sans text-sm text-[#F0EDE3] font-bold block">
                  {current.modelName}
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#F0EDE3] font-bold block">
                FLAGSHIP LAB DELIVERABLES &amp; PROTOTYPES
              </span>
              <div className="space-y-2">
                {current.deliverables.map((del) => (
                  <div
                    key={del}
                    className="p-3 rounded-xl bg-[#2D2E28] border border-[#535448] flex items-center gap-3 text-xs text-[#F0EDE3]"
                  >
                    <FaCheckCircle className="text-[#82977A] flex-shrink-0" />
                    <span>{del}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#F0EDE3] font-bold block">
                CURRICULAR TECHNOLOGIES
              </span>
              <div className="flex flex-wrap gap-2">
                {current.technologies.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 rounded-lg bg-[#2D2E28] border border-[#535448] text-xs font-mono text-[#F0EDE3]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#535448] flex justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-[#B97858] hover:bg-[#D0926F] text-[#F0EDE3] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer"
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

