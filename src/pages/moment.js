import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";

import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyTornado from "@/components/garcy/GarcyTornado";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import GarcyEventsCarousel from "@/components/garcy/GarcyEventsCarousel";
import GarcyContactFooterBar from "@/components/garcy/GarcyContactFooterBar";

export default function MomentPage() {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);
  const eventsRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const xPercent = (e.clientX / window.innerWidth) * 100;
      const yPercent = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty("--light-x", `${xPercent}%`);
      document.documentElement.style.setProperty("--light-y", `${yPercent}%`);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const scrollToEvents = () => {
    if (eventsRef.current) {
      eventsRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <Head>
        <title>AAC GRIET // Home</title>
        <meta
          name="description"
          content="Interactive 3D Spiral Helix exploration at Advanced Academic Center GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Floating Navbar */}
      <GarcyNavbar
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCaseStudies={() => setCaseStudiesOpen(true)}
      />

      {/* Section 1: 3D Helix — full viewport pure black */}
      <div
        style={{
          height: "100vh",
          position: "relative",
          background: "#000000",
          overflow: "hidden",
        }}
      >
        <GarcyTornado
          onNavigateHome={() => router.push("/")}
          onScrollDown={scrollToEvents}
        />
      </div>

      {/* Section 2: Events Carousel */}
      <div ref={eventsRef}>
        <GarcyEventsCarousel />
      </div>

      {/* Section 3: Contact Footer Bar */}
      <GarcyContactFooterBar />

      {/* Overlays */}
      <GarcyCommandPalette
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
      <GarcyCaseStudies
        isOpen={caseStudiesOpen}
        onClose={() => setCaseStudiesOpen(false)}
      />
    </>
  );
}
