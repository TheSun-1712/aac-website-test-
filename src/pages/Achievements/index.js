import { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyAchievementsGallery from "@/components/garcy/GarcyAchievementsGallery";
import { useDatabase } from "@/hooks/useDatabase";
import {
  FaTrophy,
  FaSearch,
  FaTimes,
  FaFilter,
  FaCalendarAlt,
  FaAward,
  FaListUl,
} from "react-icons/fa";

export default function AchievementsPage() {
  const { data: dbAchievements } = useDatabase("achievements");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const [viewMode, setViewMode] = useState("honors"); // "honors" | "index"

  const defaultAchievements = [
    {
      id: "vishwakarma-award",
      title: "AICTE Vishwakarma Award 2018",
      category: "National Honor",
      type: "award",
      date: "2018",
      tag: "GOVT OF INDIA",
      image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
      registry: "All India Council for Technical Education (AICTE)",
      desc: "Prestigious national recognition honoring AAC student engineering innovation, practical problem-solving ethics, and community-driven technology solutions.",
    },
    {
      id: "nrsc-mou",
      title: "Signing of Official R&D MOU with NRSC (ISRO)",
      category: "Strategic Alliance",
      type: "mou",
      date: "MOU Signed",
      tag: "SPACE & SENSING",
      image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
      registry: "National Remote Sensing Centre (NRSC) / ISRO",
      desc: "Institutional memorandum of understanding signed between GRIET AAC and NRSC, fostering collaborative student research, remote sensing data analytics, and aerospace workshops.",
    },
    {
      id: "hackathons-champions",
      title: "Several Hackathons Champions & Road Show",
      category: "Competitive Rigs",
      type: "hackathon",
      date: "Continuous",
      tag: "MULTIPLE PODIUMS",
      image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
      registry: "National & Regional Competitions",
      desc: "AAC contingent teams consistently claim 1st place victories across national hackathons, culminating in the annual AAC Road Show witnessed by NRSC senior scientists.",
    },
    {
      id: "patent-pill-reminder",
      title: "Automated Electronic Pill Reminder Device (Patent 201941002559)",
      category: "Intellectual Property",
      type: "patent",
      date: "Published 2019",
      tag: "INDIAN PATENT",
      registry: "Indian Patent Office",
      image: "/images/AAC1.png",
      desc: "Official patent publication for a medication reminder device with two-way confirmation and customizable replaceable compartments. Invented by 6 AAC fellows.",
      link: "/Patents",
    },
    {
      id: "patent-smart-glove",
      title: "Smart Glove for Sign Language Translation (Patent 202041038106)",
      category: "Intellectual Property",
      type: "patent",
      date: "Published 2020",
      tag: "INDIAN PATENT",
      registry: "Indian Patent Office",
      image: "/images/AAC3.png",
      desc: "Official patent publication for a wearable flex sensor glove translating sign language gestures into instant synthesized speech and text in real-time.",
      link: "/Patents",
    },
    {
      id: "pub-wine-quality",
      title: "Peer-Reviewed Scopus Publication in IJERT Journal",
      category: "Research Scholarship",
      type: "publication",
      date: "August 2024",
      tag: "SCOPUS / IJERT",
      registry: "IJERT (ISSN: 2278-0181, Vol. 13)",
      image: "/images/AAC2.png",
      desc: "Scholarly research paper on ensemble-based machine learning for predictive quality classification authored by Dodda Abhiram and fellow AAC researchers.",
      link: "/Publications",
    },
  ];

  const displayAchievements =
    dbAchievements && dbAchievements.length > 0 ? dbAchievements : defaultAchievements;

  const filters = [
    { id: "all", label: "All Milestones" },
    { id: "award", label: "National Honors" },
    { id: "mou", label: "Strategic MOUs" },
    { id: "hackathon", label: "Hackathons" },
    { id: "patent", label: "Patents" },
  ];

  // Dynamically extract distinct years from achievements
  const availableYears = useMemo(() => {
    const years = new Set();
    displayAchievements.forEach((item) => {
      const match = (item.date || "").match(/\b(20\d\d)\b/);
      if (match) {
        years.add(match[1]);
      } else if (item.year) {
        years.add(String(item.year));
      } else if (item.publishedAt) {
        years.add(new Date(item.publishedAt).getFullYear().toString());
      } else if (item.createdAt) {
        years.add(new Date(item.createdAt).getFullYear().toString());
      }
    });
    return ["all", ...Array.from(years).sort((a, b) => b.localeCompare(a))];
  }, [displayAchievements]);

  const filtered = useMemo(() => {
    return displayAchievements.filter((item) => {
      const title = (item.title || "").toLowerCase();
      const desc = (item.desc || item.description || "").toLowerCase();
      const category = (item.category || "").toLowerCase();
      const registry = (item.registry || "").toLowerCase();
      const q = searchTerm.toLowerCase().trim();
      const matchesSearch =
        !q ||
        title.includes(q) ||
        desc.includes(q) ||
        category.includes(q) ||
        registry.includes(q);

      const matchesFilter = selectedFilter === "all" || item.type === selectedFilter;

      let itemYear = "";
      const match = (item.date || "").match(/\b(20\d\d)\b/);
      if (match) itemYear = match[1];
      else if (item.year) itemYear = String(item.year);
      else if (item.publishedAt) itemYear = new Date(item.publishedAt).getFullYear().toString();
      else if (item.createdAt) itemYear = new Date(item.createdAt).getFullYear().toString();

      const matchesYear = selectedYear === "all" || itemYear === selectedYear;

      return matchesSearch && matchesFilter && matchesYear;
    });
  }, [displayAchievements, searchTerm, selectedFilter, selectedYear]);

  return (
    <>
      <Head>
        <title>ACHIEVEMENTS &amp; AWARDS // AAC GRIET</title>
        <meta
          name="description"
          content="National awards, AICTE Vishwakarma honors, NRSC MOU partnerships, and hackathon championships achieved by AAC GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage achievements-page relative overflow-x-clip min-h-screen"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Edge-to-Edge Full-Viewport 2.5D Trophy Promenade */}
        <div className="w-full" style={{ paddingTop: "calc(var(--aac-header-height, 138px) + 8px)" }}>
          <GarcyAchievementsGallery items={displayAchievements} />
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
