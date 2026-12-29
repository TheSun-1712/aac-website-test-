import { useState } from "react";
import Head from "next/head";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyDomainsGlobeShowcase from "@/components/garcy/GarcyDomainsGlobeShowcase";
import {
  FaArrowRight,
  FaArrowDown,
  FaBuilding,
  FaChalkboardTeacher,
  FaLaptopCode,
  FaUsers,
} from "react-icons/fa";

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const selectionSteps = [
    {
      step: "01",
      title: "Registration",
      description:
        "Students simply need to fill out the registration form with their basic details and preferred domain. No academic evaluation at this stage.",
    },
    {
      step: "02",
      title: "Online Assessment Test",
      description:
        "Candidates take a comprehensive online test to evaluate their technical knowledge and problem-solving abilities. Only those who clear this round proceed to the next stage.",
    },
    {
      step: "03",
      title: "Research Paper Writing",
      description:
        "Selected candidates demonstrate their research capabilities by writing a technical paper on assigned topics relevant to their chosen domain.",
    },
    {
      step: "04",
      title: "Interview",
      description:
        "Personal interview round to assess passion, technical depth, and alignment with AAC's research vision. Questions are asked about the submitted research paper and overall technical understanding.",
    },
    {
      step: "05",
      title: "Final Selection",
      description:
        "Students who successfully pass the interview round receive their final selection and officially join AAC to begin their journey in advanced academic research.",
    },
  ];

  const classroomHighlights = [
    {
      icon: FaBuilding,
      title: "Dedicated Classrooms",
      subtitle: "Modern labs equipped with latest technology",
    },
    {
      icon: FaChalkboardTeacher,
      title: "Interactive Learning",
      subtitle: "Hands-on sessions with whiteboards and projectors",
    },
    {
      icon: FaLaptopCode,
      title: "Practical Sessions",
      subtitle: "Live coding and project development",
    },
  ];

  return (
    <>
      <Head>
        <title>About AAC | Advanced Academic Center - GRIET</title>
        <meta
          name="description"
          content="Discover the Advanced Academic Center - where innovation meets excellence in technological education and research."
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

        {/* Hero / What is AAC */}
        <section
          className="pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto"
          style={{ borderBottom: "1px solid var(--aac-border)" }}
        >
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span
              className="inline-block px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider mb-3"
              style={{
                background: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              Learn About Us
            </span>
            <h1
              className="font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight font-sans mb-4"
              style={{ color: "var(--aac-text-primary)" }}
            >
              About AAC
            </h1>
            <p
              className="text-base sm:text-lg leading-relaxed font-sans font-medium"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Discover the Advanced Academic Center - where innovation meets excellence in technological education and research.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: What is AAC */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span
                  className="font-mono text-xs font-bold uppercase tracking-wider block mb-1.5"
                  style={{ color: "var(--aac-primary)" }}
                >
                  What is AAC?
                </span>
                <h2
                  className="font-extrabold text-2xl sm:text-3xl tracking-tight font-sans"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  Advanced Academic Center
                </h2>
              </div>

              <div
                className="space-y-4 text-sm sm:text-base leading-relaxed font-sans font-medium"
                style={{ color: "var(--aac-text-secondary)" }}
              >
                <p>
                  The Advanced Academic Center (AAC) is GRIET&apos;s premier technology club and research hub, where passionate students dive deep into cutting-edge technologies and innovative project development.
                </p>
                <p>
                  Founded with the vision of bridging the gap between academic learning and industry requirements, AAC serves as a catalyst for technological innovation and research excellence.
                </p>
                <p>
                  We foster a collaborative environment where students work on real-world projects, conduct research, participate in hackathons, and develop solutions that make a meaningful impact on society.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-mono font-bold">
                {["Innovation Hub", "Research Center", "Tech Community"].map((tag) => (
                  <span
                    key={tag}
                    className="px-3.5 py-2 rounded-xl border"
                    style={{
                      background: "color-mix(in srgb, var(--aac-primary) 12%, var(--aac-surface))",
                      borderColor: "color-mix(in srgb, var(--aac-primary) 40%, var(--aac-border))",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Column: Official Stats */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {[
                { value: "500+", label: "Projects Completed", tone: "var(--aac-primary)", valColor: "var(--aac-primary)" },
                { value: "50+", label: "Active Members", tone: "var(--aac-teal)", valColor: "var(--aac-text-primary)" },
                { value: "10+", label: "Publications", tone: "var(--aac-burgundy)", valColor: "var(--aac-text-primary)" },
                { value: "20+", label: "Years Legacy", tone: "var(--aac-primary-hover)", valColor: "var(--aac-primary)" },
              ].map((m) => (
                <div
                  key={m.label}
                  className="aac-emboss-card rounded-2xl p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                  style={{
                    background: `color-mix(in srgb, ${m.tone} 13%, var(--aac-surface))`,
                    border: `1px solid color-mix(in srgb, ${m.tone} 36%, var(--aac-border))`,
                    borderTop: `3px solid ${m.tone}`,
                  }}
                >
                  <div
                    className="text-3xl sm:text-4xl font-extrabold mb-2 font-sans tracking-tight"
                    style={{ color: m.valColor }}
                  >
                    {m.value}
                  </div>
                  <span
                    className="font-mono text-xs font-bold uppercase tracking-wide"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Technology Domains Interactive 3D Showcase */}
        <GarcyDomainsGlobeShowcase />

        {/* 5-Stage Selection Process Flowchart */}
        <section
          className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto"
          style={{ borderBottom: "1px solid var(--aac-border)" }}
        >
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span
              className="inline-block px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider mb-3"
              style={{
                background: "var(--aac-teal)",
                color: "#FFFFFF",
              }}
            >
              Join Us
            </span>
            <h2
              className="font-extrabold text-3xl sm:text-5xl tracking-tight font-sans mb-3"
              style={{ color: "var(--aac-text-primary)" }}
            >
              Selection Process
            </h2>
            <p
              className="text-sm sm:text-base font-sans font-medium leading-relaxed"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Our rigorous selection process ensures we identify the most passionate and talented students
            </p>
          </div>

          {/* Connected Flowchart Pipeline */}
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
                        ? `color-mix(in srgb, ${tone} 20%, var(--aac-surface))`
                        : `color-mix(in srgb, ${tone} 11%, var(--aac-surface))`,
                      border: isSelected
                        ? `2px solid ${tone}`
                        : `1px solid color-mix(in srgb, ${tone} 34%, var(--aac-border))`,
                      borderTop: `3px solid ${tone}`,
                    }}
                  >
                    <div>
                      <span
                        className="w-9 h-9 rounded-full flex items-center justify-center font-mono text-xs font-extrabold shadow-sm mb-4"
                        style={{
                          background: tone,
                          color: idx % triadTones.length === 0 ? "var(--aac-primary-contrast)" : "#FFFFFF",
                        }}
                      >
                        {s.step}
                      </span>

                      <h3
                        className="text-lg font-extrabold font-sans leading-snug mb-2"
                        style={{ color: "var(--aac-text-primary)" }}
                      >
                        {s.title}
                      </h3>

                      <p
                        className="text-sm font-medium leading-relaxed font-sans"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        {s.description}
                      </p>
                    </div>
                  </div>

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
        </section>

        {/* Learning Environment / How Classes Work */}
        <section className="py-16 lg:py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span
              className="inline-block px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase tracking-wider mb-3"
              style={{
                background: "var(--aac-burgundy)",
                color: "#FFFFFF",
              }}
            >
              Learning Environment
            </span>
            <h2
              className="font-extrabold text-3xl sm:text-5xl tracking-tight font-sans"
              style={{ color: "var(--aac-text-primary)" }}
            >
              How Classes Work
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Highlights Stack */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              {classroomHighlights.map((item, idx) => {
                const Icon = item.icon;
                const tones = ["var(--aac-primary)", "var(--aac-teal)", "var(--aac-burgundy)"];
                const tone = tones[idx % tones.length];
                return (
                  <div
                    key={item.title}
                    className="aac-emboss-card rounded-2xl p-5 flex items-start gap-4"
                    style={{
                      background: `color-mix(in srgb, ${tone} 11%, var(--aac-surface))`,
                      border: `1px solid color-mix(in srgb, ${tone} 32%, var(--aac-border))`,
                    }}
                  >
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-lg"
                      style={{
                        background: tone,
                        color: idx === 0 ? "var(--aac-primary-contrast)" : "#FFFFFF",
                      }}
                    >
                      <Icon />
                    </div>
                    <div>
                      <h3
                        className="font-sans font-extrabold text-base sm:text-lg mb-1"
                        style={{ color: "var(--aac-text-primary)" }}
                      >
                        {item.title}
                      </h3>
                      <p
                        className="font-sans text-sm font-medium"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div
                className="rounded-2xl p-5 flex items-center gap-3.5 border"
                style={{
                  background: "color-mix(in srgb, var(--aac-primary) 14%, var(--aac-surface))",
                  borderColor: "color-mix(in srgb, var(--aac-primary) 42%, var(--aac-border))",
                }}
              >
                <FaUsers className="text-xl shrink-0" style={{ color: "var(--aac-primary)" }} />
                <span
                  className="font-mono text-xs sm:text-sm font-bold uppercase tracking-wider"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  30-40 students per domain
                </span>
              </div>
            </div>

            {/* Official Class Environment Narrative */}
            <div
              className="lg:col-span-7 aac-emboss-card rounded-2xl p-6 sm:p-8 space-y-4 text-sm sm:text-base leading-relaxed font-sans font-medium"
              style={{
                background: "var(--aac-surface)",
                border: "1px solid var(--aac-border)",
                color: "var(--aac-text-secondary)",
              }}
            >
              <p>
                Our classes are conducted in dedicated AAC rooms equipped with state-of-the-art technology, creating an immersive learning environment.
              </p>
              <p>
                Each session combines theoretical concepts with hands-on practice. Students work directly on computers, following along with instructors who demonstrate concepts on smart boards and projectors.
              </p>
              <p>
                Our unique approach includes peer learning, where senior students mentor juniors, creating a collaborative atmosphere that accelerates learning and builds strong technical communities.
              </p>
              <p>
                Classes are structured around project-based learning, ensuring students don&apos;t just learn concepts but apply them to build real-world solutions.
              </p>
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
