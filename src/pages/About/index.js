import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyDomainsGlobeShowcase from "@/components/garcy/GarcyDomainsGlobeShowcase";
import {
  FaGraduationCap,
  FaCheckCircle,
  FaShieldAlt,
  FaRocket,
  FaMapMarkerAlt,
  FaExternalLinkAlt,
  FaArrowRight,
  FaArrowDown,
} from "react-icons/fa";

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const selectionSteps = [
    {
      step: "01",
      phase: "STAGE 01",
      title: "Registration & Profile Submission",
      subtitle: "Open Application Window",
      description:
        "Candidates register basic academic credentials, highlight technical interests, and nominate their target domain of specialization.",
      criteria: "Open to all enrolled engineering students at GRIET with foundational interest in software, electronics, or AI.",
      deliverable: "Online registration form & brief statement of engineering purpose.",
      status: "ROUND 01",
      tag: "NO PRIOR EXPERIENCE REQUIRED",
    },
    {
      step: "02",
      phase: "STAGE 02",
      title: "Online Assessment Test",
      subtitle: "Algorithmic & Domain Diagnostics",
      description:
        "A structured technical assessment evaluating algorithmic logic, quantitative problem-solving, and foundational domain concepts.",
      criteria: "Score-based qualification evaluating analytical problem solving, logical flow, and aptitude.",
      deliverable: "Proctored 60-minute technical evaluation.",
      status: "ROUND 02",
      tag: "MERIT EVALUATION",
    },
    {
      step: "03",
      phase: "STAGE 03",
      title: "Research Paper Writing",
      subtitle: "Scientific Inquiry & Technical Synthesis",
      description:
        "Candidates author an in-depth technical brief or literature review on emerging trends in their selected domain, demonstrating scholarly curiosity.",
      criteria: "Clarity of technical thought, literature citation, analytical depth, and originality.",
      deliverable: "Formal IEEE-style 2-page technical summary on assigned topics.",
      status: "ROUND 03",
      tag: "RESEARCH RIGOR",
    },
    {
      step: "04",
      phase: "STAGE 04",
      title: "Technical Defense & Oral Interview",
      subtitle: "Panel Oral Defense",
      description:
        "Face-to-face panel defense evaluating technical depth, the submitted research paper, problem approach, teamwork, and cultural alignment with AAC.",
      criteria: "Oral communication of engineering principles, passion for research, and problem adaptability.",
      deliverable: "20-minute technical presentation & interview session.",
      status: "ROUND 04",
      tag: "PANEL REVIEW",
    },
    {
      step: "05",
      phase: "STAGE 05",
      title: "Final Induction & Lab Onboarding",
      subtitle: "Official Cohort Onboarding",
      description:
        "Successful candidates officially join the AAC family, gain access to specialized research laboratories, and are paired with senior cohort mentors.",
      criteria: "Top percentile cumulative performance across all previous evaluation stages.",
      deliverable: "AAC Research Fellow Access & Project Cohort Allocation.",
      status: "FINAL INDUCTION",
      tag: "ACTIVE FELLOWSHIP",
    },
  ];

  const currentStep = selectionSteps[activeStep];

  return (
    <>
      <Head>
        <title>ABOUT AAC GRIET // ADVANCED ACADEMIC CENTER</title>
        <meta
          name="description"
          content="Advanced Academic Center (AAC) of GRIET, Hyderabad is an inter-disciplinary research center and elite technology incubator established in 2004."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage about-page relative overflow-hidden min-h-screen pb-20"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >

        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Hero Section */}
        <section
          className="pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
          style={{ borderBottom: "1px solid var(--aac-border)" }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

            {/* Left Column: Mission Narrative */}
            <div className="lg:col-span-7">
              <h1
                className="font-extrabold text-4xl sm:text-6xl lg:text-7xl tracking-tighter leading-none mb-6 font-sans"
                style={{ color: "var(--aac-text-primary)" }}
              >
                About <br />
                <span
                  className="italic font-serif font-normal lowercase tracking-normal text-3xl sm:text-5xl"
                  style={{ color: "var(--aac-teal)" }}
                >
                  the center.
                </span>
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed font-sans mb-6 font-medium"
                style={{ color: "var(--aac-text-secondary)" }}
              >
                The <strong className="font-bold" style={{ color: "var(--aac-text-primary)" }}>Advanced Academic Center (AAC)</strong> of GRIET, Hyderabad is an inter-disciplinary research center and technology incubator. Conceived in 2004 by Dr. S.N.N. Pandit, AAC empowers ambitious student researchers to engineer production systems, file patents, publish peer-reviewed papers, and launch commercial ventures.
              </p>

              <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
                <span
                  className="px-3.5 py-2 rounded-xl border"
                  style={{
                    background: "color-mix(in srgb, var(--aac-primary) 14%, var(--aac-surface))",
                    borderColor: "color-mix(in srgb, var(--aac-primary) 45%, var(--aac-border))",
                    color: "var(--aac-text-primary)",
                  }}
                >
                  Room 3614, Block 3, GRIET
                </span>
              </div>
            </div>

            {/* Right Column: Key Metric Tiles (Multi-Color Triad Blocks) */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { label: "FOUNDING", value: "2004", sub: "20+ YRS HERITAGE", tone: "var(--aac-primary)" },
                { label: "PROJECTS", value: "50+", sub: "PROTOTYPES", tone: "var(--aac-teal)" },
                { label: "PATENTS", value: "2", sub: "PUBLISHED IP", tone: "var(--aac-burgundy)" },
                { label: "COHORT", value: "400+", sub: "RESEARCH FELLOWS", tone: "var(--aac-primary-hover)" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="aac-emboss-card rounded-2xl p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                  style={{
                    background: `color-mix(in srgb, ${m.tone} 14%, var(--aac-surface))`,
                    border: `1px solid color-mix(in srgb, ${m.tone} 38%, var(--aac-border))`,
                    borderTop: `3px solid ${m.tone}`,
                  }}
                >
                  <span
                    className="inline-block self-start px-2.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider mb-2"
                    style={{
                      background: m.tone,
                      color: "var(--aac-primary-contrast)",
                    }}
                  >
                    {m.label}
                  </span>
                  <div
                    className="text-3xl sm:text-4xl font-extrabold my-1.5 font-sans tracking-tight"
                    style={{ color: m.tone }}
                  >
                    {m.value}
                  </div>
                  <span
                    className="font-mono text-xs font-bold uppercase tracking-wide"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {m.sub}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5 Specialized Research Domains & 3D Interactive Globe Showcase */}
        <GarcyDomainsGlobeShowcase />

        {/* 5-Stage Selection & Induction Flowchart */}
        <section
          className="py-20 px-4 sm:px-6 lg:px-8 max-w-[1480px] mx-auto"
          style={{ borderBottom: "1px solid var(--aac-border)" }}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold tracking-wide uppercase mb-3"
                style={{
                  background: "var(--aac-teal)",
                  color: "var(--aac-primary-contrast)",
                }}
              >
                <span>02 // Recruitment &amp; Onboarding Flowchart</span>
              </div>
              <h2
                className="font-extrabold text-3xl sm:text-5xl tracking-tighter uppercase font-sans"
                style={{ color: "var(--aac-text-primary)" }}
              >
                5-Stage Induction.
              </h2>
            </div>
            <p
              className="mt-4 md:mt-0 text-sm max-w-md font-sans font-medium leading-relaxed"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Connected end-to-end selection pipeline evaluating aptitude, research synthesis, and oral defense — all five stages shown together at a glance.
            </p>
          </div>

          {/* Visual Connected Flowchart Pipeline */}
          <div className="relative">
            <div className="flex flex-col lg:flex-row items-stretch gap-3 lg:gap-0">
              {selectionSteps.map((s, idx) => {
                const isSelected = activeStep === idx;
                const isLast = idx === selectionSteps.length - 1;
                const triadTones = [
                  "var(--aac-primary)",
                  "var(--aac-teal)",
                  "var(--aac-burgundy)",
                ];
                const tone = triadTones[idx % triadTones.length];
                return (
                  <div key={s.step} className="flex flex-col lg:flex-row items-stretch flex-1 min-w-0">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveStep(idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveStep(idx);
                        }
                      }}
                      className="aac-emboss-card w-full rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer hover:-translate-y-1"
                      style={{
                        background: isSelected
                          ? `color-mix(in srgb, ${tone} 22%, var(--aac-surface))`
                          : `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                        border: isSelected
                          ? `2px solid ${tone}`
                          : `1px solid color-mix(in srgb, ${tone} 36%, var(--aac-border))`,
                        borderTop: `3px solid ${tone}`,
                      }}
                    >
                      <div>
                        {/* Node Top Row: Number Circle + Status */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="inline-flex items-center gap-2">
                            <span
                              className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-extrabold shadow-sm"
                              style={{
                                background: tone,
                                color: "var(--aac-primary-contrast)",
                              }}
                            >
                              {s.step}
                            </span>
                            <span
                              className="font-mono text-xs font-bold uppercase tracking-wider"
                              style={{ color: tone }}
                            >
                              {s.status}
                            </span>
                          </div>
                          <span
                            className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase"
                            style={{
                              background: "var(--aac-bg-elevated)",
                              border: `1px solid color-mix(in srgb, ${tone} 45%, var(--aac-border))`,
                              color: "var(--aac-text-primary)",
                            }}
                          >
                            {s.tag}
                          </span>
                        </div>

                        <h3
                          className="text-base sm:text-lg font-extrabold font-sans leading-snug"
                          style={{ color: "var(--aac-text-primary)" }}
                        >
                          {s.title}
                        </h3>
                        <p
                          className="text-xs font-mono font-bold uppercase tracking-wider mt-1 mb-2.5"
                          style={{ color: tone }}
                        >
                          {s.subtitle}
                        </p>
                        <p
                          className="text-sm font-medium leading-relaxed font-sans mb-4"
                          style={{ color: "var(--aac-text-secondary)" }}
                        >
                          {s.description}
                        </p>
                      </div>

                      {/* Inline Flowchart Criteria & Deliverable */}
                      <div
                        className="pt-3 space-y-2 text-xs font-mono"
                        style={{
                          borderTop: `1px solid color-mix(in srgb, ${tone} 28%, var(--aac-border))`,
                          color: "var(--aac-text-secondary)",
                        }}
                      >
                        <div>
                          <span className="font-bold uppercase" style={{ color: "var(--aac-text-primary)" }}>
                            Criteria:{" "}
                          </span>
                          <span className="leading-snug font-medium">{s.criteria}</span>
                        </div>
                        <div>
                          <span className="font-bold uppercase" style={{ color: tone }}>
                            Output:{" "}
                          </span>
                          <span className="leading-snug font-medium">{s.deliverable}</span>
                        </div>
                      </div>
                    </div>

                    {/* Flowchart Directional Connector */}
                    {!isLast && (
                      <div
                        className="flex items-center justify-center shrink-0 py-1 lg:py-0 lg:px-1.5"
                        style={{ color: tone }}
                        aria-hidden="true"
                      >
                        <div className="lg:hidden flex flex-col items-center">
                          <div className="w-px h-3 opacity-60" style={{ background: tone }} />
                          <FaArrowDown className="text-xs" />
                        </div>
                        <div className="hidden lg:flex items-center">
                          <div className="w-3 h-px opacity-75" style={{ background: tone }} />
                          <FaArrowRight className="text-xs -ml-0.5" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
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
