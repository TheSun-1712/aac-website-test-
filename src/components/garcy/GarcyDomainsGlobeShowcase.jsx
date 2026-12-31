import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaExternalLinkAlt,
} from "react-icons/fa";
import GarcyDomainModel3D from "./GarcyDomainModel3D";

// 5 Official AAC Technology Domains
const AAC_DOMAINS = [
  {
    code: "01",
    shortName: "WEB",
    projectFilter: "Web Development",
    title: "Web Development",
    accent: "var(--aac-primary)",
    threeColor: "#C8A2FF",
    badgeText: "var(--aac-primary-contrast)",
    description:
      "Full-stack development using modern frameworks like React, Next.js, Node.js, and cloud technologies.",
    focusAreas: [
      "E-commerce platforms",
      "Portfolio websites",
      "Web applications",
    ],
  },
  {
    code: "02",
    shortName: "APP",
    projectFilter: "App Development",
    title: "App Development",
    accent: "var(--aac-teal)",
    threeColor: "#A78BFA",
    badgeText: "#FFFFFF",
    description:
      "Mobile application development for Android and iOS using React Native, Flutter, and native technologies.",
    focusAreas: [
      "Mobile apps",
      "Cross-platform solutions",
      "UI/UX design",
    ],
  },
  {
    code: "03",
    shortName: "ML&DL",
    projectFilter: "Machine Learning & Deep Learning",
    title: "Machine Learning and Deep Learning",
    accent: "var(--aac-primary)",
    threeColor: "#DDD6FE",
    badgeText: "var(--aac-primary-contrast)",
    description:
      "Artificial Intelligence and Machine Learning solutions using Python, TensorFlow, and advanced algorithms.",
    focusAreas: [
      "Predictive models",
      "Data analysis",
      "AI automation",
    ],
  },
  {
    code: "04",
    shortName: "IOT",
    projectFilter: "IoT",
    title: "Internet of Things",
    accent: "var(--aac-burgundy)",
    threeColor: "#8B5CF6",
    badgeText: "#FFFFFF",
    description:
      "Smart device connectivity and automation using Arduino, Raspberry Pi, and sensor integration.",
    focusAreas: [
      "Smart home systems",
      "Industrial automation",
      "Sensor networks",
    ],
  },
  {
    code: "05",
    shortName: "LVM",
    projectFilter: "Computer Vision",
    title: "Language and Vision Models",
    accent: "var(--aac-teal)",
    threeColor: "#C4B5FD",
    badgeText: "#FFFFFF",
    description:
      "Image processing and computer vision applications using OpenCV, deep learning, and neural networks.",
    focusAreas: [
      "Object detection",
      "Image recognition",
      "Video analysis",
    ],
  },
];

export default function GarcyDomainsGlobeShowcase() {
  const [activeDomain, setActiveDomain] = useState(0);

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
    <section
      className="relative w-full py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto overflow-hidden"
      style={{ borderBottom: "1px solid var(--aac-border)" }}
    >
      {/* Subtle radial glow tinted by active domain */}
      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-700 opacity-15"
        style={{
          background: `radial-gradient(circle 520px at 35% 58%, ${current.accent} 0%, transparent 72%)`,
        }}
      />

      {/* Section Header */}
      <div className="relative z-10 text-center max-w-2xl mx-auto mb-10 lg:mb-12">
        <span
          className="inline-block px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider mb-3"
          style={{
            backgroundColor: "var(--aac-teal)",
            color: "#FFFFFF",
          }}
        >
          Our Expertise
        </span>
        <h2 className="font-sans font-extrabold text-3xl sm:text-5xl text-[var(--aac-text-primary)] tracking-tight leading-tight mb-3">
          Technology Domains
        </h2>
        <p className="font-sans text-sm sm:text-base font-medium text-[var(--aac-text-secondary)]">
          Explore the diverse technological domains where our members excel and innovate
        </p>
      </div>

      {/* Centered 2-Column Stage: Floating 3D Model (Left/Center) + Domain Info & Switcher (Right) */}
      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center justify-items-center">
        {/* 3D Domain Model (No pedestal box, no concentric rings behind it) */}
        <div className="lg:col-span-6 w-full flex items-center justify-center">
          <div className="relative w-full max-w-[440px] h-[340px] sm:h-[420px] flex items-center justify-center">
            <GarcyDomainModel3D
              domainIndex={activeDomain}
              accentColor={current.threeColor}
            />
          </div>
        </div>

        {/* Right Side: Domain Title, Description, Key Focus Areas, Actions & Switcher */}
        <div className="lg:col-span-6 w-full max-w-xl flex flex-col justify-center space-y-5 text-left">
          <div className="space-y-3">
            <span
              className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider shadow-sm"
              style={{
                backgroundColor: current.accent,
                color: current.badgeText,
              }}
            >
              {current.shortName}
            </span>

            <h3 className="font-sans font-extrabold text-3xl sm:text-4xl text-[var(--aac-text-primary)] tracking-tight leading-tight">
              {current.title}
            </h3>

            <p className="font-sans text-sm sm:text-base font-medium text-[var(--aac-text-secondary)] leading-relaxed">
              {current.description}
            </p>
          </div>

          <div className="space-y-2.5 pt-3 border-t border-[var(--aac-border)]">
            <span className="font-mono text-xs font-bold text-[var(--aac-text-secondary)] uppercase tracking-wider block">
              Key Focus Areas
            </span>
            <motion.div
              key={activeDomain}
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.04 } },
              }}
              className="flex flex-wrap gap-2"
            >
              {current.focusAreas.map((area) => (
                <motion.span
                  key={area}
                  variants={{
                    hidden: { opacity: 0, y: 6, scale: 0.94 },
                    show: { opacity: 1, y: 0, scale: 1 },
                  }}
                  transition={{ duration: 0.2 }}
                  className="px-3 py-1.5 rounded-lg bg-[var(--aac-surface)] border border-[var(--aac-border)] text-xs font-semibold font-sans text-[var(--aac-text-primary)]"
                >
                  {area}
                </motion.span>
              ))}
            </motion.div>
          </div>

          {/* Primary Actions */}
          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href={`/projects?domain=${encodeURIComponent(current.projectFilter)}`}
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

          {/* Domain Switcher positioned under the View Research button */}
          <div className="pt-3 border-t border-[var(--aac-border)] flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="w-8 h-8 rounded-lg bg-[var(--aac-surface)] border border-[var(--aac-border)] hover:border-[var(--aac-primary)] text-[var(--aac-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Previous domain"
            >
              <FaChevronLeft className="text-xs" />
            </button>

            {AAC_DOMAINS.map((dom, idx) => {
              const isSelected = activeDomain === idx;
              return (
                <button
                  key={dom.code}
                  type="button"
                  onClick={() => setActiveDomain(idx)}
                  className="px-3 py-1.5 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border"
                  style={{
                    backgroundColor: isSelected ? dom.accent : "var(--aac-surface)",
                    borderColor: isSelected ? dom.accent : "var(--aac-border)",
                    color: isSelected ? dom.badgeText : "var(--aac-text-secondary)",
                  }}
                >
                  {dom.shortName}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleStep(1)}
              className="w-8 h-8 rounded-lg bg-[var(--aac-surface)] border border-[var(--aac-border)] hover:border-[var(--aac-primary)] text-[var(--aac-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Next domain"
            >
              <FaChevronRight className="text-xs" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
