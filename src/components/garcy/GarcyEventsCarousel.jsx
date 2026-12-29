import { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { FaTimes, FaChevronLeft, FaChevronRight, FaExpand } from "react-icons/fa";
import { optimizeImageUrl } from "@/lib/placeholders";

const EVENT_IMAGES = [
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1667145729/AAC-web/news_events/expo2022/DSC_0020_r9zqem.jpg", event: "AAC Expo 2022", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0008_rrbc8y.jpg", event: "AAC Expo 2022", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1667145731/AAC-web/news_events/expo2022/DSC_0462_kfsrq6.jpg", event: "AAC Expo 2022", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1667145730/AAC-web/news_events/expo2022/DSC_0569_d1dg8n.jpg", event: "AAC Expo 2022", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1667145733/AAC-web/news_events/expo2022/DSC_0383_cqn39u.jpg", event: "AAC Expo 2022", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg", event: "AAC Expo 2023", year: "2023" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg", event: "AAC Expo 2023", year: "2023" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/hii5cxqnnt9ekjikleyq.jpg", event: "AAC Expo 2023", year: "2023" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/lvkx4w5x2uxolt150lmh.jpg", event: "AAC Expo 2023", year: "2023" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/fnrbjznpwfwttmdv3ufi.jpg", event: "AAC Expo 2023", year: "2023" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave2_z2ywmk.jpg", event: "Data Analytics Conclave", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave5_c7y3bg.jpg", event: "Data Analytics Conclave", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085801/AAC-web/news_events/conclave%20data%20analytics/dataconclave4_kmen6q.jpg", event: "Data Analytics Conclave", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/conclave%20data%20analytics/dataconclave1_vauoxi.jpg", event: "Data Analytics Conclave", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration7_gw5x8k.jpg", event: "Lab Inauguration", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration1_b2oyum.jpg", event: "Lab Inauguration", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration8_rmwzso.jpg", event: "Lab Inauguration", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085804/AAC-web/news_events/aac%20award/award4_sdipga.jpg", event: "AAC Awards", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award2_f2nfyb.jpg", event: "AAC Awards", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085803/AAC-web/news_events/aac%20award/award1_rpypyb.jpg", event: "AAC Awards", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar5_dqqcl6.jpg", event: "Cybersecurity Seminar", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar4_dwaux4.jpg", event: "Cybersecurity Seminar", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/Cyber/seminar2_fmf5un.jpg", event: "Cybersecurity Seminar", year: "2022" },
  { src: "https://res.cloudinary.com/aacgriet/image/upload/v1666085799/AAC-web/news_events/Cyber/seminar1_lz6zzy.jpg", event: "Cybersecurity Seminar", year: "2022" },
];

export default function GarcyEventsCarousel() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);
  const [lightbox, setLightbox] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isSectionHovered, setIsSectionHovered] = useState(false);
  const dragDistance = useRef(0);

  const scrollByAmount = useCallback((dir) => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: dir * 350, behavior: "smooth" });
    }
  }, []);

  const onMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - trackRef.current.offsetLeft);
    setScrollLeft(trackRef.current.scrollLeft);
    dragDistance.current = 0;
  };

  const onMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - trackRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    dragDistance.current = Math.abs(walk);
    trackRef.current.scrollLeft = scrollLeft - walk;
  };

  const onMouseUp = () => setIsDragging(false);

  const touchStart = useRef(0);
  const touchScrollLeft = useRef(0);

  const onTouchStart = (e) => {
    touchStart.current = e.touches[0].pageX;
    touchScrollLeft.current = trackRef.current.scrollLeft;
    dragDistance.current = 0;
  };

  const onTouchMove = (e) => {
    const walk = (touchStart.current - e.touches[0].pageX) * 1.2;
    dragDistance.current = Math.abs(walk);
    trackRef.current.scrollLeft = touchScrollLeft.current + walk;
  };

  // Keyboard arrow keys for both Lightbox AND Carousel navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      if (lightbox !== null) {
        if (e.key === "Escape") setLightbox(null);
        if (e.key === "ArrowRight") setLightbox((i) => Math.min(i + 1, EVENT_IMAGES.length - 1));
        if (e.key === "ArrowLeft") setLightbox((i) => Math.max(i - 1, 0));
        return;
      }

      const inViewport =
        sectionRef.current &&
        sectionRef.current.getBoundingClientRect().top < window.innerHeight * 0.85 &&
        sectionRef.current.getBoundingClientRect().bottom > 100;

      if (isSectionHovered || inViewport) {
        if (e.key === "ArrowRight") scrollByAmount(1);
        if (e.key === "ArrowLeft") scrollByAmount(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, isSectionHovered, scrollByAmount]);

  return (
    <section
      id="events-gallery"
      ref={sectionRef}
      tabIndex={0}
      onMouseEnter={() => setIsSectionHovered(true)}
      onMouseLeave={() => {
        setIsSectionHovered(false);
        setHoveredIdx(null);
      }}
      style={{
        background: "var(--bg)",
        padding: "80px 0 60px",
        borderTop: "1px solid var(--garcy-border)",
        outline: "none",
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px 16px" }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 12, fontFamily: "IBM Plex Mono, monospace", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--aac-primary)", fontWeight: 700, marginBottom: 8 }}>
              AAC // CAPTURED MOMENTS
            </div>
            <h2 style={{ fontFamily: "Space Grotesk, sans-serif", fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 800, color: "var(--aac-text-primary)", margin: 0, lineHeight: 1.1 }}>
              Our Events
            </h2>
            <p style={{ color: "var(--aac-text-secondary)", fontSize: 14, marginTop: 8, fontFamily: "Inter, sans-serif", fontWeight: 500 }}>
              Drag, use arrow keys, or hover any photo to zoom in
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              style={{ width: 42, height: 42, borderRadius: 10, background: "var(--surface)", border: "1px solid var(--garcy-border)", color: "var(--garcy-hud)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
              aria-label="Scroll left"
            >
              <FaChevronLeft style={{ fontSize: 12 }} />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              style={{ width: 42, height: 42, borderRadius: 10, background: "var(--surface)", border: "1px solid var(--garcy-border)", color: "var(--garcy-hud)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
              aria-label="Scroll right"
            >
              <FaChevronRight style={{ fontSize: 12 }} />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Horizontal Carousel Track with vertical breathing room for hover-zoom */}
      <div
        ref={trackRef}
        data-events-track="true"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          overflowX: "auto",
          padding: "32px 32px",
          cursor: isDragging ? "grabbing" : "grab",
          userSelect: "none",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          scrollBehavior: isDragging ? "auto" : "smooth",
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
      >
        {EVENT_IMAGES.map((img, idx) => {
          const isHovered = hoveredIdx === idx;
          const anyHovered = hoveredIdx !== null;

          return (
            <div
              key={idx}
              onClick={() => { if (dragDistance.current < 10) setLightbox(idx); }}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx((curr) => (curr === idx ? null : curr))}
              style={{
                flexShrink: 0,
                width: 320,
                height: 220,
                borderRadius: 16,
                overflow: "hidden",
                position: "relative",
                border: `1.5px solid ${isHovered ? "var(--garcy-accent)" : "var(--garcy-border)"}`,
                cursor: "pointer",
                zIndex: isHovered ? 20 : 1,
                transform: isHovered
                  ? "scale(1.14)"
                  : anyHovered
                  ? "scale(0.96)"
                  : "scale(1)",
                opacity: anyHovered && !isHovered ? 0.84 : 1,
                boxShadow: isHovered
                  ? "0 20px 42px rgba(49, 95, 155, 0.22), 0 12px 24px rgba(31, 29, 26, 0.14)"
                  : "0 8px 20px rgba(31, 29, 26, 0.08)",
                transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease, box-shadow 0.35s ease, border-color 0.25s ease",
              }}
            >
              <img
                src={optimizeImageUrl(img.src, 600)}
                alt={img.event}
                loading={idx < 4 ? "eager" : "lazy"}
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", pointerEvents: "none" }}
                draggable={false}
              />
              <div
                className="aac-on-photo"
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.88) 0%, transparent 100%)",
                  padding: "24px 14px 12px",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div style={{ color: "#F7F5F0", fontSize: 13.5, fontWeight: 700, fontFamily: "Space Grotesk, sans-serif" }}>
                    {img.event}
                  </div>
                  <div style={{ color: "var(--aac-teal)", fontSize: 12, fontWeight: 700, fontFamily: "IBM Plex Mono, monospace", letterSpacing: "0.08em" }}>
                    {img.year}
                  </div>
                </div>
                <FaExpand style={{ color: "rgba(255,255,255,0.75)", fontSize: 12 }} />
              </div>
            </div>
          );
        })}
        <div style={{ flexShrink: 0, width: 16 }} />
      </div>

      <style>{`
        [data-events-track]::-webkit-scrollbar { display: none; }
      `}</style>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0,0,0,0.95)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setLightbox(null); }}
            style={{ position: "absolute", top: 20, right: 20, width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            aria-label="Close lightbox"
          >
            <FaTimes />
          </button>
          {lightbox > 0 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightbox((i) => i - 1); }}
              style={{ position: "absolute", left: 20, top: "50%", transform: "translateY(-50%)", width: 44, height: 44, borderRadius: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              aria-label="Previous image"
            >
              <FaChevronLeft />
            </button>
          )}
          <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "85vh", position: "relative" }}>
            <img
              src={EVENT_IMAGES[lightbox].src}
              alt={EVENT_IMAGES[lightbox].event}
              style={{ maxWidth: "90vw", maxHeight: "80vh", objectFit: "contain", borderRadius: 12, display: "block" }}
            />
            <div style={{ textAlign: "center", marginTop: 12, color: "#F7F5F0", fontFamily: "Space Grotesk, sans-serif", fontWeight: 700 }}>
              {EVENT_IMAGES[lightbox].event}{" "}
              <span style={{ color: "var(--aac-primary)", fontFamily: "IBM Plex Mono, monospace", fontSize: 12 }}>
                {"//"} {EVENT_IMAGES[lightbox].year}
              </span>
            </div>
            <div style={{ textAlign: "center", color: "#B8C2BD", fontSize: 12, fontWeight: 600, fontFamily: "IBM Plex Mono, monospace", marginTop: 4 }}>
              {lightbox + 1} / {EVENT_IMAGES.length}
            </div>
          </div>
          {lightbox < EVENT_IMAGES.length - 1 && (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setLightbox((i) => i + 1); }}
              style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", width: 44, height: 44, borderRadius: 10, background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
              aria-label="Next image"
            >
              <FaChevronRight />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
