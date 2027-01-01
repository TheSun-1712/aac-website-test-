import { useState, useMemo } from "react";
import Head from "next/head";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyResearchObservatory from "@/components/garcy/GarcyResearchObservatory";
import { useDatabase } from "@/hooks/useDatabase";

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
        publication: pub.publication || pub.journal || "",
        venue: pub.publication || pub.journal || pub.category || "AAC Research",
        citation: pub.citation || "",
        description: pub.abstract || pub.description || "",
        abstract: pub.abstract || pub.description || "",
        date: pub.year
          ? String(pub.year)
          : pub.publishedAt
            ? new Date(pub.publishedAt).getFullYear().toString()
            : pub.date || "",
        authors: pub.authors || pub.participants || [],
        participants: Array.isArray(pub.authors)
          ? pub.authors.join(", ")
          : pub.authors || "",
        category: pub.category || pub.type || "Research",
        type: pub.type || "",
        keywords: pub.keywords || null,
        image: pub.image || pub.cover || "",
        downloadUrl: pub.downloadUrl || "",
        pdfUrl: pub.downloadUrl || pub.pdfUrl || "",
        paperLink: pub.paperLink || pub.link || "",
      }));
    }
    return loadingPublications ? [] : defaultResearch;
  }, [dbPublications, loadingPublications]);

  return (
    <>
      <Head>
        <title>Research Papers // AAC GRIET</title>
        <meta
          name="description"
          content="Explore peer-reviewed publications, patents, and deep-tech research papers at the Advanced Academic Center, GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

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

        {/* Full-Viewport Liquid Glass Research Papers Stage */}
        <div className="w-full" style={{ paddingTop: "var(--aac-header-height, 0px)" }}>
          <GarcyResearchObservatory items={displayResearch} />
        </div>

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
