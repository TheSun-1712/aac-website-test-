import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import GarcyLogoParticleField from "./GarcyLogoParticleField";
import { optimizeImageUrl } from "@/lib/placeholders";

// Primary AAC Section Cards for the Spiral Helix
// Each card has a distinct, muted anodized-studio color palette and a real event/section photo
const CARDS = [
  {
    id: "projects",
    title: "R&D Projects & Prototypes",
    tag: "50+ BUILDS",
    subtitle: "Autonomous UAVs, AI Systems, IoT Hardware",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1730537988/AAC-web/news_events/expo2023/x8cavlem9zanuaoqvbbs.jpg",
    link: "/projects",
    scatter: -0.38,
    spin: -25,
    surface: "#0F0D16",
    border: "rgba(200, 162, 255, 0.44)",
    accent: "#C8A2FF",
  },
  {
    id: "research",
    title: "Research & Innovation Labs",
    tag: "DEEP TECH",
    subtitle: "Assistive wearables, cognitive AI & smart sensors",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100167/AAC-web/news_events/nrsc5_e8it62.jpg",
    link: "/Research",
    scatter: 0.35,
    spin: 20,
    surface: "#120F1C",
    border: "rgba(196, 181, 253, 0.42)",
    accent: "#DDD6FE",
  },
  {
    id: "events",
    title: "Events & Conclaves",
    tag: "HACKATHONS",
    subtitle: "Flagship championships, symposiums & bootcamps",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1730825381/AAC-web/news_events/opulence2023/s1gv2z0j7nzctxmyyrxh.jpg",
    link: "/Events",
    scatter: -0.25,
    spin: -15,
    surface: "#0D0B14",
    border: "rgba(167, 139, 250, 0.42)",
    accent: "#C4B5FD",
  },
  {
    id: "patents",
    title: "Patents & Technology IP",
    tag: "IP PORTFOLIO",
    subtitle: "Officially published national patents & utility models",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1730537987/AAC-web/news_events/expo2023/wxvfrd1n979puot2zgny.jpg",
    link: "/Patents",
    scatter: 0.28,
    spin: 18,
    surface: "#141021",
    border: "rgba(216, 180, 254, 0.42)",
    accent: "#E9D5FF",
  },
  {
    id: "publications",
    title: "Research Publications",
    tag: "PEER REVIEW",
    subtitle: "Scopus journals, conference papers & treatises",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1666085800/AAC-web/news_events/conclave%20data%20analytics/dataconclave2_z2ywmk.jpg",
    link: "/Publications",
    scatter: -0.32,
    spin: -22,
    surface: "#0F0C18",
    border: "rgba(167, 139, 250, 0.42)",
    accent: "#C8A2FF",
  },
  {
    id: "news",
    title: "News & Announcements",
    tag: "DISPATCHES",
    subtitle: "Hackathons, research MoUs, national updates",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100162/AAC-web/news_events/Juniorshackathon2_opwpyj.jpg",
    link: "/News",
    scatter: 0.42,
    spin: 32,
    surface: "#130F1E",
    border: "rgba(200, 162, 255, 0.44)",
    accent: "#D8B4FE",
  },
  {
    id: "achievements",
    title: "Achievements & Honors",
    tag: "AWARDS",
    subtitle: "AICTE National Vishwakarma & ISRO recognition",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/c_scale,h_400,w_500/v1664100184/AAC-web/news_events/vishwakarma_zzzwlh.jpg",
    link: "/Achievements",
    scatter: -0.22,
    spin: -18,
    surface: "#0E0B15",
    border: "rgba(196, 181, 253, 0.42)",
    accent: "#C4B5FD",
  },
  {
    id: "administration",
    title: "Administration & Mentors",
    tag: "LEADERSHIP",
    subtitle: "Faculty advisory, research guides, student core",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1666085804/AAC-web/news_events/aac%20award/award4_sdipga.jpg",
    link: "/Administration",
    scatter: 0.35,
    spin: 22,
    surface: "#120F1B",
    border: "rgba(167, 139, 250, 0.42)",
    accent: "#DDD6FE",
  },
  {
    id: "about",
    title: "About AAC & Lab Ecosystem",
    tag: "ROOM 3614",
    subtitle: "20-year legacy of engineering curiosity & innovation",
    image:
      "https://res.cloudinary.com/aacgriet/image/upload/v1666085802/AAC-web/news_events/aac%20lab%20inaugural/inauguration7_gw5x8k.jpg",
    link: "/About",
    scatter: -0.45,
    spin: -30,
    surface: "#100D18",
    border: "rgba(216, 180, 254, 0.42)",
    accent: "#C8A2FF",
  },
];

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

export default function GarcyTornado({ onNavigateProjects, onScrollDown, onNavigateHome }) {
  const router = useRouter();
  const sceneRef = useRef(null);
  const galleryRef = useRef(null);
  const centerTextRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState(null);

  // Tornado 3D Physics State
  const flightTimeRef = useRef(0);
  const angleRef = useRef(0);
  const yawRef = useRef(0);
  const targetYawRef = useRef(0);
  const tiltRef = useRef(0);
  const targetTiltRef = useRef(0);
  const panRef = useRef(0);
  const targetPanRef = useRef(0);
  const velocityRef = useRef(0);

  const pointerRef = useRef(null);
  const lastPointerXRef = useRef(0);
  const lastPointerYRef = useRef(0);
  const startPointerXRef = useRef(0);
  const startPointerYRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(0);
  const isNavigatingRef = useRef(false);
  const isInViewRef = useRef(true);
  const sizeRef = useRef({ width: 1200, height: 800 });
  const cardNodesRef = useRef([]);

  // Position function matching authentic Garcy moment.js (uses cached dimensions & nodes)
  const updatePositions = () => {
    const gallery = galleryRef.current;
    if (!gallery) return;

    const { width, height } = sizeRef.current;
    const isMobile = width < 768;

    // Radius tuned to give majestic space around center emblem
    const radius = isMobile ? Math.min(width * 0.44, 320) : Math.min(width * 0.42, 600);
    const step = isMobile ? 52 : 72;
    const cardWidth = isMobile ? clamp(width * 0.42, 180, 260) : clamp(width * 0.22, 240, 290);
    const cardHeight = cardWidth * 1.34;

    gallery.style.transform = `translate3d(0, ${panRef.current.toFixed(1)}px, 0) rotateX(${tiltRef.current.toFixed(1)}deg)`;

    const cardElements = cardNodesRef.current;
    const count = CARDS.length;

    for (let index = 0; index < cardElements.length; index++) {
      const card = cardElements[index];
      const cardData = CARDS[index];
      if (!card || !cardData) continue;
      const a = (index * 360) / count + angleRef.current + yawRef.current;
      const radians = (a * Math.PI) / 180;
      const depth = Math.cos(radians); // -1 (back) to +1 (front)
      const sinVal = Math.sin(radians);

      const targetY = (index - (count - 1) / 2) * step;
      const time = Math.max(0, flightTimeRef.current - index * 45);

      // Phase 1: Deep-distance radial perimeter fly-in BEFORE entering spiral assembly
      const flyIn = smooth(clamp(time / 920, 0, 1));
      // Phase 2: Existing untouched spiral arrangement handoff
      const assemble = smooth(clamp((time - 720) / 1550, 0, 1));

      const deepX = cardData.scatter * width * 2.6;
      const deepY = (index % 2 === 0 ? -1 : 1) * height * 1.1 + (index - (count - 1) / 2) * 85;
      const cloudX = cardData.scatter * width * 0.85;
      const cloudY = (index - (count - 1) / 2) * 35;

      const entryX = mix(deepX, cloudX, flyIn);
      const entryY = mix(deepY, cloudY, flyIn);
      const entryZ = mix(-1850, -240, flyIn);

      const x = mix(entryX, sinVal * radius, assemble);
      const y = mix(entryY, targetY, assemble);
      const z = mix(entryZ, depth * (isMobile ? 240 : 420), assemble);

      const wPx = `${cardWidth.toFixed(0)}px`;
      const hPx = `${cardHeight.toFixed(0)}px`;
      if (card.style.width !== wPx) card.style.width = wPx;
      if (card.style.height !== hPx) card.style.height = hPx;
      card.style.opacity = (clamp(time / 240, 0, 1) * (0.58 + ((depth + 1) / 2) * 0.42)).toFixed(3);

      // Perspective tilt & rotation around center (keeps distant scale compact -> glides into helix scale)
      const rotY = a * assemble;
      const rotZ = cardData.spin * (1 - assemble);
      const helixScale = 0.78 + ((depth + 1) / 2) * 0.28;
      const scale = mix(0.24, helixScale, clamp(flyIn * 1.05, 0, 1));

      card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      card.style.zIndex = Math.round(((depth + 1) / 2) * 25) + 5;
    }

    // Parallax sway on center branding
    if (centerTextRef.current) {
      const swayY = Math.sin((angleRef.current + yawRef.current) * (Math.PI / 180)) * 2.5;
      const swayX = -tiltRef.current * 0.3;
      centerTextRef.current.style.transform = `translate(-50%, -50%) rotateY(${swayY.toFixed(1)}deg) rotateX(${swayX.toFixed(1)}deg)`;
    }
  };

  // Visibility-aware Animation tick (pauses automatically when scrolled offscreen or tab hidden)
  useEffect(() => {
    const scene = sceneRef.current;
    const gallery = galleryRef.current;
    if (gallery) {
      cardNodesRef.current = Array.from(gallery.querySelectorAll(".tornado-card-item"));
    }
    const updateSize = () => {
      if (scene) {
        sizeRef.current = {
          width: scene.clientWidth || 1200,
          height: scene.clientHeight || 800,
        };
      }
      updatePositions();
    };
    updateSize();
    lastTimeRef.current = performance.now();

    const loop = (now) => {
      if (!isInViewRef.current || document.hidden) {
        animFrameRef.current = null;
        return;
      }
      const delta = Math.min(now - lastTimeRef.current, 50);
      lastTimeRef.current = now;

      flightTimeRef.current += delta;

      // Idle calm rotation when not actively dragging
      if (pointerRef.current === null) {
        if (hoveredCardId === null) {
          angleRef.current += delta * 0.015; // Smooth slow revolution
        } else {
          angleRef.current += delta * 0.004; // Slower while inspecting
        }

        targetYawRef.current += (velocityRef.current * delta) / 16.67;
        velocityRef.current *= Math.pow(0.94, delta / 16.67);
      }

      // Smooth easing toward targets
      const ease = 1 - Math.exp(-delta / 95);
      yawRef.current = mix(yawRef.current, targetYawRef.current, ease);
      tiltRef.current = mix(tiltRef.current, targetTiltRef.current, ease);
      panRef.current = mix(panRef.current, targetPanRef.current, ease);

      updatePositions();
      animFrameRef.current = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (!animFrameRef.current && isInViewRef.current && !document.hidden) {
        lastTimeRef.current = performance.now();
        animFrameRef.current = requestAnimationFrame(loop);
      }
    };

    const io = typeof IntersectionObserver !== "undefined" && scene
      ? new IntersectionObserver((entries) => {
        isInViewRef.current = entries[0]?.isIntersecting !== false;
        if (isInViewRef.current) startLoop();
        else if (animFrameRef.current) {
          cancelAnimationFrame(animFrameRef.current);
          animFrameRef.current = null;
        }
      }, { threshold: 0.02 })
      : null;
    if (io && scene) io.observe(scene);

    const onVisibility = () => {
      if (document.hidden && animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      } else if (!document.hidden && isInViewRef.current) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    animFrameRef.current = requestAnimationFrame(loop);
    window.addEventListener("resize", updateSize);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (io) io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", updateSize);
    };
  }, [hoveredCardId]);

  // Pointer Drag handlers (horizontal rotates yaw, vertical tilts/pans)
  const handlePointerDown = (e) => {
    if (e.button !== 0 || e.target.closest("button")) return;
    pointerRef.current = e.pointerId;
    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
    startPointerXRef.current = e.clientX;
    startPointerYRef.current = e.clientY;
    dragDistanceRef.current = 0;
    velocityRef.current = 0;
    setIsDragging(true);

    if (sceneRef.current && !e.target.closest(".tornado-card-item")) {
      try {
        sceneRef.current.setPointerCapture(e.pointerId);
      } catch (err) { }
    }
  };

  const handlePointerMove = (e) => {
    if (e.pointerId !== pointerRef.current) return;
    const dx = e.clientX - lastPointerXRef.current;
    const dy = e.clientY - lastPointerYRef.current;
    dragDistanceRef.current = Math.hypot(
      e.clientX - startPointerXRef.current,
      e.clientY - startPointerYRef.current
    );

    targetYawRef.current += dx * 0.28;
    velocityRef.current = clamp(dx * 0.2, -4, 4);

    const sceneH = sceneRef.current?.clientHeight || 800;
    targetTiltRef.current = clamp(targetTiltRef.current - dy * 0.06, -14, 14);
    targetPanRef.current = clamp(targetPanRef.current + dy * 0.5, -sceneH * 0.25, sceneH * 0.25);

    lastPointerXRef.current = e.clientX;
    lastPointerYRef.current = e.clientY;
  };

  const handlePointerUp = (e) => {
    if (e.pointerId === pointerRef.current) {
      pointerRef.current = null;
      setIsDragging(false);
    }
  };

  // Wheel navigation: only ease from top hero into Events without interrupting page scrolling
  useEffect(() => {
    const handleWheel = (e) => {
      if (pointerRef.current !== null || isNavigatingRef.current) return;
      if (e.deltaY > 55) {
        if (onScrollDown) {
          // Only trigger smooth jump when near top of the hero; allow normal scrolling below
          if (window.scrollY < 40) {
            isNavigatingRef.current = true;
            onScrollDown();
            setTimeout(() => {
              isNavigatingRef.current = false;
            }, 650);
          }
          return;
        }
        isNavigatingRef.current = true;
        if (onNavigateProjects) {
          onNavigateProjects();
        } else {
          router.push("/projects");
        }
      } else if (e.deltaY < -55) {
        // Never hijack scroll-up on a scrollable home page (/moment)
        if (onScrollDown || window.scrollY > 10) return;
        if (onNavigateHome) {
          isNavigatingRef.current = true;
          onNavigateHome();
        }
      }
    };
    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [onNavigateProjects, onScrollDown, onNavigateHome, router]);

  const handleCardClick = (link, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (dragDistanceRef.current > 15) return; // Ignore drag clicks
    try {
      sessionStorage.setItem("aac_last_section", "moment");
    } catch (err) { }
    router.push(link);
  };

  return (
    <section
      id="moment"
      ref={sceneRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`tornado-scene relative w-full h-full flex items-center justify-center overflow-hidden select-none bg-black ${isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#000000",
        perspective: "1700px",
        WebkitPerspective: "1700px",
        touchAction: "none",
      }}
    >
      {/* ====================================================================
          CENTER LOGO & HEADLINE — PROTECTED FOREGROUND (zIndex: 50)
          The cards orbit gracefully behind and around this center stage
          ==================================================================== */}
      <div
        ref={centerTextRef}
        className="absolute left-1/2 top-1/2 z-50 pointer-events-none flex flex-col items-center justify-center text-center px-6"
        style={{
          transform: "translate(-50%, -50%)",
        }}
      >
        {/* Soft pure-black radial backdrop to preserve center contrast */}
        <div
          className="absolute inset-0 -m-20 rounded-full pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at center, rgba(0, 0, 0, 0.96) 0%, rgba(0, 0, 0, 0.82) 50%, rgba(0, 0, 0, 0) 76%)",
          }}
        />

        {/* 3D Particle Disintegration AAC Letters (true club colors + gunmetal magnet contrast on black) */}
        <div
          className="relative z-10 w-56 h-28 sm:w-72 sm:h-36 mb-2 pointer-events-auto drop-shadow-[0_0_18px_rgba(255,255,255,0.24)]"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <GarcyLogoParticleField logoSrc="/images/aac-letters.jpg" darkBg />
        </div>

        {/* Headline */}
        <div className="relative z-10">
          <h2 className="font-black text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-none uppercase drop-shadow-md font-sans">
            CURIOSITY
          </h2>
          <h2
            className="font-serif italic font-semibold text-2xl sm:text-3xl md:text-4xl tracking-tight leading-none mt-1"
            style={{ color: "var(--aac-primary, #C8A2FF)" }}
          >
            begins here.
          </h2>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#B6BEC6] mt-3 font-semibold">
            Advanced Academic Center // GRIET
          </p>
        </div>
      </div>

      {/* ====================================================================
          3D SPIRAL HELIX CARD CONTAINER
          ==================================================================== */}
      <div
        ref={galleryRef}
        className="tornado-cards absolute left-1/2 top-1/2 w-0 h-0 pointer-events-auto"
        style={{
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
        }}
      >
        {CARDS.map((card) => (
          <div
            key={card.id}
            className="tornado-card-item absolute left-0 top-0 rounded-2xl overflow-hidden cursor-pointer transition-shadow duration-300 group"
            style={{
              transformOrigin: "center center",
              background: card.surface,
              border: `1px solid ${card.border}`,
              boxShadow:
                "0 22px 54px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
              willChange: "transform, opacity",
            }}
            onMouseEnter={() => setHoveredCardId(card.id)}
            onMouseLeave={() => setHoveredCardId(null)}
            onClick={(e) => handleCardClick(card.link, e)}
            onPointerUp={(e) => {
              if (dragDistanceRef.current <= 15) {
                handleCardClick(card.link, e);
              }
            }}
          >
            {/* Full-Bleed Card Image */}
            <Image
              src={optimizeImageUrl(card.image, 520)}
              alt={card.title}
              fill
              sizes="270px"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-108 brightness-95 group-hover:brightness-105"
            />

            {/* Tinted Gradient Scrim for Crisp Overlaid Readability */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `linear-gradient(to bottom, rgba(0, 0, 0, 0.14) 0%, rgba(0, 0, 0, 0.36) 40%, ${card.surface}E8 72%, ${card.surface}FA 100%)`,
              }}
            />

            {/* Uniform Overlaid Content */}
            <div className="relative z-10 h-full w-full p-4 flex flex-col justify-between">
              {/* Top Category Pill */}
              <div>
                <span
                  className="font-mono text-[9px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-black/80 inline-block"
                  style={{
                    color: card.accent,
                    border: `1px solid ${card.border}`,
                  }}
                >
                  {card.tag}
                </span>
              </div>

              {/* Bottom Title, Subtitle & Explore Link */}
              <div>
                <h3
                  className="font-bold text-[15px] sm:text-[16px] text-white font-sans leading-tight transition-colors"
                  style={{ textShadow: "0 2px 10px rgba(0,0,0,0.85)" }}
                >
                  {card.title}
                </h3>
                <p
                  className="font-sans text-[11.5px] text-[#E5E7EB] leading-relaxed mt-1.5 line-clamp-2"
                  style={{ textShadow: "0 1px 6px rgba(0,0,0,0.9)" }}
                >
                  {card.subtitle}
                </p>

                <div
                  className="flex items-center justify-between pt-2.5 mt-3"
                  style={{ borderTop: `1px solid ${card.border}` }}
                >
                  <span
                    className="font-mono text-[9px] uppercase tracking-widest font-semibold"
                    style={{ color: card.accent }}
                  >
                    Explore Section
                  </span>
                  <span className="text-white/80 group-hover:text-white group-hover:translate-x-0.5 transition-all text-xs font-mono">
                    →
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Hint Text (.tornado-hint) */}
      <p className="tornado-hint" style={{ color: "#9CA4B3" }} aria-hidden="true">
        DRAG TO ROTATE HELIX &bull; SCROLL DOWN TO EVENTS
      </p>

      {/* Down arrow to scroll to Events or navigate to /projects */}
      <button
        type="button"
        onClick={() => {
          if (onScrollDown) onScrollDown();
          else if (onNavigateProjects) onNavigateProjects();
          else router.push("/projects");
        }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center justify-center cursor-pointer group pointer-events-auto"
        aria-label={onScrollDown ? "Scroll to events" : "Continue to projects"}
      >
        <div className="w-10 h-10 rounded-full border border-[#303642] bg-[#111317]/90 flex items-center justify-center text-[#9CA4B3] group-hover:border-[#E5A93C] group-hover:text-[#F2C15A] transition-all shadow-lg">
          <svg width="12" height="12" viewBox="0 0 10 10" fill="none">
            <path
              d="M5 1v8M1 5.5l4 3.5 4-3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </button>
    </section>
  );
}
