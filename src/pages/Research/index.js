import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyResearchObservatory from "@/components/garcy/GarcyResearchObservatory";
import { useDatabase } from "@/hooks/useDatabase";
import {
  FaLightbulb,
  FaFileAlt,
  FaRocket,
  FaBook,
  FaEnvelope,
  FaArrowRight,
} from "react-icons/fa";

const defaultResearch = [
  {
    id: "uav-swarm-nav",
    title: "Autonomous Aerial Drone Swarm Navigation",
    category: "Autonomous Systems",
    date: "2024",
    image: "/images/pic.webp",
    venue: "AAC Autonomous Systems Lab",
    description:
      "Distributed collision-avoidance algorithms and multi-agent coordination for autonomous quadcopter fleets operating reliably in GPS-denied environments.",
    path: "/projects",
    ctaText: "Inspect Lab Builds",
    participants: "8 Fellows & Dr. J. Praveen",
  },
  {
    id: "smart-glove-translation",
    title: "Smart Assistive Glove for Real-Time Sign Language Synthesis",
    category: "Assistive Tech",
    date: "2023",
    image: "/images/AAC3.png",
    venue: "Indian Patent Office & AAC IP Cell",
    description:
      "Wearable flex sensor glove translating continuous Indian Sign Language gestures into synthesized speech and text with sub-25ms response latency.",
    path: "/Patents",
    ctaText: "View Patent Filing",
    participants: "Inventors Jashwanth Kranthi & Team",
  },
  {
    id: "neuromorphic-edge-ai",
    title: "Edge-AI Neuromorphic Computing for Biomedical Monitoring",
    category: "Biomedical IoT",
    date: "2024",
    image: "/images/AAC1.png",
    venue: "Advanced Computing Lab",
    description:
      "Ultra-low power on-chip spiking neural network architecture executing real-time arrhythmia detection on micro-watt battery budgets.",
    path: "/Publications",
    ctaText: "Read IEEE Abstract",
    participants: "Edge Compute Group",
  },
  {
    id: "nrsc-satellite-sensing",
    title: "Dual-Band Satellite Remote Sensing with NRSC ISRO",
    category: "Aerospace Sensing",
    date: "2023",
    image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
    venue: "NRSC (ISRO) Hyderabad",
    description:
      "Institutional collaborative R&D pipeline analyzing multi-spectral geospatial satellite data for precision agricultural yield classification and canopy density modeling.",
    path: "/Achievements",
    ctaText: "Explore MoU Scope",
    participants: "NRSC Senior Scientists & AAC",
  },
  {
    id: "electronic-pill-reminder",
    title: "Automated Electronic Pill Reminder Device (Patent 201941002559)",
    category: "Biomedical IoT",
    date: "2020",
    image: "/images/AAC2.png",
    venue: "National IP Registry & AAC Lab",
    description:
      "Two-way verified pharmaceutical dispenser with customizable modular compartments ensuring geriatric patient compliance and remote caregiver notification.",
    path: "/Patents",
    ctaText: "Inspect Patent Claims",
    participants: "Yelma Chethan Reddy & Co-Inventors",
  },
  {
    id: "ensemble-wine-quality",
    title: "Ensemble Machine Learning for Predictive Material Analysis",
    category: "Cognitive AI",
    date: "2024",
    image: "/images/8.webp",
    venue: "IJERT Scopus Journal",
    description:
      "Hybrid ensemble classification framework combining gradient boosting and deep random forest models to predict chemical composition quality with 98.4% accuracy.",
    path: "/Publications",
    ctaText: "Read Journal Paper",
    participants: "Dodda Abhiram & AAC Researchers",
  },
  {
    id: "soil-moisture-radar",
    title: "Sub-surface Precision Agricultural Soil Moisture Radar Array",
    category: "Aerospace Sensing",
    date: "2022",
    image: "/images/pic.webp",
    venue: "AAC Embedded Sensing Lab",
    description:
      "FMCW high-frequency radar ground-penetrating array calibrated for real-time root-zone moisture telemetry without physical soil disruption.",
    path: "/projects",
    ctaText: "Review Hardware Setup",
    participants: "IoT & Sensor Lab",
  },
  {
    id: "decentralized-microgrid",
    title: "Decentralized Microgrid Peer-to-Peer Energy Routing Protocol",
    category: "Autonomous Systems",
    date: "2023",
    image: "/images/AAC1.png",
    venue: "GRIET Campus Microgrid",
    description:
      "Consensus-driven smart inverter load-balancing network optimizing rooftop solar storage and distribution across university campus blocks.",
    path: "/projects",
    ctaText: "Inspect Microgrid Topology",
    participants: "Smart Grid Fellows",
  },
];

const subpagePortals = [
  {
    title: "Patents & Intellectual Property",
    tag: "OFFICIALLY PUBLISHED",
    path: "/Patents",
    icon: FaLightbulb,
    description: "Automated pill reminder device, smart glove for sign language translation, and new utility patents.",
  },
  {
    title: "Peer-Reviewed Publications",
    tag: "SCOPUS / IEEE",
    path: "/Publications",
    icon: FaFileAlt,
    description: "Scholarly journal papers, machine learning treatises, and conference proceedings authored by AAC fellows.",
  },
  {
    title: "Startups & Commercial Spinoffs",
    tag: "INCUBATED VENTURES",
    path: "/Startups",
    icon: FaRocket,
    description: "Commercial student enterprises, deep-tech hardware spinouts, and seed-funded initiatives originating from AAC.",
  },
  {
    title: "Authored Books & Manuals",
    tag: "ENGINEERING TEXTS",
    path: "/Books",
    icon: FaBook,
    description: "Technical volumes, game engineering handbooks, and open-source computing guides written by AAC faculty.",
  },
];

export default function ResearchPage() {
  const { data: dbPublications, loading: loadingPublications } = useDatabase("publications");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const displayResearch = useMemo(() => {
    if (Array.isArray(dbPublications) && dbPublications.length > 0) {
      return dbPublications.map((pub, idx) => ({
        ...pub,
        id: pub.id || `pub-${idx}`,
        title: pub.title || "Untitled Publication",
        venue: pub.publication || pub.journal || pub.category || "AAC Research",
        description: pub.abstract || pub.description || "",
        date: pub.year
          ? String(pub.year)
          : pub.publishedAt
            ? new Date(pub.publishedAt).getFullYear().toString()
            : pub.date || "",
        participants: Array.isArray(pub.authors)
          ? pub.authors.join(", ")
          : pub.authors || "",
        category: pub.category || pub.type || "PUBLICATION",
        image: pub.image || "",
        pdfUrl: pub.downloadUrl || "",
        paperLink: pub.paperLink || "",
      }));
    }
    return loadingPublications ? [] : defaultResearch;
  }, [dbPublications, loadingPublications]);

  return (
    <>
      <Head>
        <title>RESEARCH & INNOVATION // AAC GRIET</title>
        <meta
          name="description"
          content="Explore student research initiatives, patents, peer-reviewed publications, and deep-tech prototypes at the Advanced Academic Center, GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage research-page relative overflow-x-clip min-h-screen"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Full-Viewport Edge-to-Edge 2.5D Monograph Road */}
        <div className="w-full" style={{ paddingTop: "calc(var(--aac-header-height, 138px) + 8px)" }}>
          <GarcyResearchObservatory items={displayResearch} />
        </div>

        {/* Subpage Exploration Portals (below the 100vh observatory fold) */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
          <div
            className="pt-10"
            style={{ borderTop: "1px solid var(--aac-border)" }}
          >
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2
                className="text-2xl sm:text-3xl font-extrabold uppercase font-sans tracking-tight"
                style={{ color: "var(--aac-text-primary)" }}
              >
                Explore Research Portals
              </h2>
              <p
                className="text-xs sm:text-sm mt-2 font-sans"
                style={{ color: "var(--aac-text-secondary)" }}
              >
                Access official patent registrations, IEEE proceedings, incubated ventures, and published books.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {subpagePortals.map((portal, idx) => {
                const Icon = portal.icon;
                const portalTones = [
                  "var(--aac-primary)",
                  "var(--aac-teal)",
                  "var(--aac-burgundy)",
                  "var(--aac-primary-hover)",
                ];
                const tone = portalTones[idx % portalTones.length];
                return (
                  <Link
                    key={portal.path}
                    href={portal.path}
                    className="aac-emboss-card p-6 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1.5"
                    style={{
                      border: `1px solid color-mix(in srgb, ${tone} 38%, var(--aac-border))`,
                      borderTop: `3px solid ${tone}`,
                      background: `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                      borderRadius: "var(--aac-radius-md)",
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className="w-11 h-11 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-md"
                          style={{
                            background: tone,
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          <Icon size={18} />
                        </span>
                        <span
                          className="text-xs font-mono px-2.5 py-1 rounded-full font-bold uppercase tracking-wide"
                          style={{
                            background: tone,
                            color: "var(--aac-primary-contrast)",
                          }}
                        >
                          {portal.tag}
                        </span>
                      </div>

                      <h3
                        className="text-base sm:text-lg font-extrabold uppercase tracking-tight group-hover:opacity-85 transition-colors mb-2 font-sans"
                        style={{ color: "var(--aac-text-primary)" }}
                      >
                        {portal.title}
                      </h3>

                      <p
                        className="text-sm font-medium leading-relaxed font-sans line-clamp-3"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        {portal.description}
                      </p>
                    </div>

                    <div
                      className="mt-5 pt-3.5 flex items-center justify-between"
                      style={{
                        borderTop: `1px solid color-mix(in srgb, ${tone} 28%, var(--aac-border))`,
                      }}
                    >
                      <span
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-transform group-hover:translate-x-0.5"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        <span>Open Section</span>
                        <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Proposal Submission Callout */}
            <div
              className="aac-emboss-card mt-8 p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md"
              style={{
                border: "1px solid color-mix(in srgb, var(--aac-teal) 42%, var(--aac-border))",
                borderLeft: "4px solid var(--aac-teal)",
                background: "color-mix(in srgb, var(--aac-teal) 10%, var(--aac-surface))",
              }}
            >
              <div className="space-y-1.5 text-center sm:text-left">
                <span
                  className="text-xs font-mono font-bold uppercase tracking-wider block"
                  style={{ color: "var(--aac-teal)" }}
                >
                  Collaborative R&amp;D Pipeline
                </span>
                <h3
                  className="text-xl sm:text-2xl font-extrabold font-sans uppercase"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  Have an R&amp;D Proposal or Innovation?
                </h3>
                <p
                  className="text-sm font-medium max-w-xl font-sans"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  AAC welcomes student and faculty project proposals in autonomous robotics, biomedical wearables, and embedded AI.
                </p>
              </div>

              <a
                href="mailto:aacgriet.org@gmail.com"
                className="px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-md flex-shrink-0 hover:opacity-90"
                style={{
                  background: "var(--aac-primary)",
                  color: "var(--aac-primary-contrast)",
                }}
              >
                <FaEnvelope className="text-xs" />
                <span>Submit R&amp;D Proposal</span>
              </a>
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
