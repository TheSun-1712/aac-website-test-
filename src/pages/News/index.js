import { useState } from "react";
import Head from "next/head";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyNewsSignalRoom from "@/components/garcy/GarcyNewsSignalRoom";
import { useDatabase } from "@/hooks/useDatabase";

const fallbackNews = [
  {
    id: "national-hackathon-win",
    title: "AAC Students Win National Hackathon with Innovative IoT Health System",
    slug: "aac-students-win-national-hackathon",
    content:
      "The Advanced Academic Center team has achieved remarkable success at the National Hackathon. Our students presented an innovative healthcare monitoring system that uses IoT sensors and machine learning algorithms to predict health issues before they become critical.",
    publishedAt: "2024-03-15T00:00:00.000Z",
    categories: "ACHIEVEMENT",
    image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
  },
  {
    id: "microsoft-partnership",
    title: "New AI Research Collaboration with Industry Leaders",
    slug: "new-research-partnership-industry",
    content:
      "AAC announces an expanded research initiative focusing on applied artificial intelligence in engineering education and low-latency computer vision pipelines.",
    publishedAt: "2024-02-20T00:00:00.000Z",
    categories: "RESEARCH",
    image: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
  },
  {
    id: "nrsc-mou-announcement",
    title: "Official R&D Strategic Alliance with NRSC (ISRO)",
    slug: "nrsc-mou-announcement",
    content:
      "GRIET Advanced Academic Center solidifies long-term scientific partnership with the National Remote Sensing Centre for student research into satellite data and geospatial analytics.",
    publishedAt: "2024-01-10T00:00:00.000Z",
    categories: "PARTNERSHIP",
    image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
  },
  {
    id: "gprime-2024-results",
    title: "G-Prime 2024 Results: Record Participant Turnout",
    slug: "gprime-2024-results",
    content:
      "AAC's annual G-Prime inter-college competition saw its highest ever participation this year, with over 200 student teams competing across robotics, hackathon, and design challenge tracks.",
    publishedAt: "2024-04-08T00:00:00.000Z",
    categories: "EVENT",
    image: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
  },
  {
    id: "aicte-award-2018",
    title: "AAC Receives AICTE Vishwakarma National Award",
    slug: "aicte-vishwakarma-award",
    content:
      "The Advanced Academic Center was honoured with the prestigious AICTE Vishwakarma Award for outstanding contribution to technical education and student innovation.",
    publishedAt: "2018-11-25T00:00:00.000Z",
    categories: "ACHIEVEMENT",
    image: "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
  },
];

export default function NewsPage() {
  const { data: dbNews } = useDatabase("news");
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const newsList = dbNews && dbNews.length > 0 ? dbNews : fallbackNews;

  return (
    <>
      <Head>
        <title>NEWS & ANNOUNCEMENTS // AAC GRIET</title>
        <meta
          name="description"
          content="Latest news, events, achievements, and research announcements from the Advanced Academic Center at GRIET Hyderabad."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage news-page relative overflow-x-clip min-h-screen"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Edge-to-Edge Full-Viewport 2.5D Road Stage */}
        <div className="w-full" style={{ paddingTop: "calc(var(--aac-header-height, 138px) + 8px)" }}>
          <GarcyNewsSignalRoom items={newsList} />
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
