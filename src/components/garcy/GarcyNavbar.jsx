import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch,
  FaBars,
  FaTimes,
  FaChevronDown,
  FaChevronLeft,
  FaChevronRight,
  FaCube,
  FaThLarge,
  FaCompressArrowsAlt,
  FaPalette,
  FaSun,
  FaMoon,
  FaCheck,
} from "react-icons/fa";
import { useRoomNavbarControls } from "@/components/archive/RoomNavbarContext";
import {
  THEME_PALETTES,
  getStoredTheme,
  applyTheme,
  getActivePaletteMeta,
} from "@/lib/themeConfig";

export default function GarcyNavbar({ onOpenSearch, onOpenCaseStudies }) {
  const router = useRouter();
  const { controls: roomControls, actionsRef: roomActionsRef } = useRoomNavbarControls();
  const [scrolled, setScrolled] = useState(false);
  const [hoverRevealed, setHoverRevealed] = useState(false);
  const [focusRevealed, setFocusRevealed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [themeState, setThemeState] = useState({ palette: "brutalist", mode: "dark" });
  const dropdownRef = useRef(null);
  const themeRef = useRef(null);
  const headerRef = useRef(null);
  const hideTimerRef = useRef(null);

  const isNavVisible =
    hoverRevealed ||
    focusRevealed ||
    mobileOpen ||
    moreDropdownOpen ||
    themeDropdownOpen;

  const isHeroDark = router.pathname === "/moment" && !scrolled;

  const scheduleHideNav = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      setHoverRevealed(false);
    }, 240);
  };

  const revealNavNow = () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    setHoverRevealed(true);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Navbar is hover-revealed overlay across all pages, so pages claim full top viewport without jumping
    document.documentElement.style.setProperty("--aac-header-height", "0px");
  }, [roomControls, router.pathname]);

  useEffect(() => {
    setThemeState(getStoredTheme());
    const onThemeChange = (e) => {
      if (e?.detail?.palette && e?.detail?.mode) {
        setThemeState({ palette: e.detail.palette, mode: e.detail.mode });
      }
    };
    window.addEventListener("aac:theme-change", onThemeChange);
    return () => window.removeEventListener("aac:theme-change", onThemeChange);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMoreDropdownOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreDropdownOpen(false);
    setThemeDropdownOpen(false);
    setHoverRevealed(false);
    setFocusRevealed(false);
  }, [router.pathname]);

  const activeThemeMeta = getActivePaletteMeta(themeState.palette, themeState.mode);
  const handleSelectTheme = (patch) => {
    setThemeState((prev) => {
      const next = {
        palette: patch?.palette ?? prev.palette,
        mode: patch?.mode ?? prev.mode,
      };
      applyTheme(next.palette, next.mode);
      return next;
    });
  };

  const shouldPrefetch = process.env.NODE_ENV === "production";

  const triggerNavStart = (href) => {
    if (!href) return;
    const targetPath = href.split("?")[0].split("#")[0];
    if (targetPath.toLowerCase() === "/events" && typeof window !== "undefined") {
      void import("@/components/garcy/GarcyBook3DCanvas");
    }
    if (router.pathname.toLowerCase() !== targetPath.toLowerCase()) {
      window.dispatchEvent(new CustomEvent("aac:nav-start", { detail: href }));
    }
  };

  const warmHoverAsset = (href) => {
    if (!href || typeof window === "undefined") return;
    const targetPath = href.split("?")[0].split("#")[0];
    if (targetPath.toLowerCase() === "/events") {
      void import("@/components/garcy/GarcyBook3DCanvas");
    }
  };

  const leftNavItems = [
    { label: "Research", href: "/Research" },
    { label: "Projects", href: "/projects" },
    { label: "Events", href: "/Events" },
    { label: "News", href: "/News" },
  ];

  const rightNavItems = [
    { label: "Achievements", href: "/Achievements" },
    { label: "Administration", href: "/Administration" },
    { label: "About", href: "/About" },
  ];

  const moreNavItems = [
    { label: "Patents", href: "/Patents", badge: "IP Cell" },
    { label: "Books", href: "/Books", badge: "Authored" },
    { label: "Alumni", href: "/Alumni", badge: "Network" },
    { label: "Startups", href: "/Startups", badge: "Incubated" },
    { label: "G-Prime", href: "/gprime2026-results", badge: "Contest" },
  ];

  const isActive = (href) => {
    if (!router || !router.pathname) return false;
    if (href === "/" || href === "/moment") {
      return router.pathname === "/" || router.pathname === "/moment";
    }
    return router.pathname.toLowerCase().startsWith(href.toLowerCase());
  };

  const isHomeActive = isActive("/moment");
  const isMoreActive = moreNavItems.some((item) => isActive(item.href));

  const renderNavLink = (item) => {
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        prefetch={shouldPrefetch ? undefined : false}
        onMouseEnter={() => warmHoverAsset(item.href)}
        onClick={() => triggerNavStart(item.href)}
        className="relative px-3.5 py-2 rounded-lg text-[13.5px] sm:text-[14px] font-mono uppercase tracking-wider transition-all duration-150 whitespace-nowrap hover:opacity-95"
        style={{
          color: active
            ? "var(--aac-primary-contrast)"
            : isHeroDark
              ? "#F4F2ED"
              : "var(--aac-text-primary)",
          fontWeight: 700,
        }}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg -z-0 shadow-md"
            style={{
              background: "var(--aac-primary)",
              border: "1px solid var(--aac-primary-hover)",
            }}
          />
        )}
        <span className="relative z-10">{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Top-Edge Hover Sensor Strip + Subtle Minimum Hairline Pull Pill (Hidden when full nav is visible) */}
      <div
        onMouseEnter={revealNavNow}
        onMouseMove={revealNavNow}
        className="fixed top-0 left-0 right-0 h-[22px] z-[55] flex items-start justify-center pointer-events-auto"
        style={{ pointerEvents: isNavVisible ? "none" : "auto" }}
      >
        <button
          type="button"
          onClick={revealNavNow}
          onFocus={() => setFocusRevealed(true)}
          aria-label="Show navigation bar"
          title="Hover or tap to show navigation"
          className={`mt-1 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border backdrop-blur-md transition-all duration-300 cursor-pointer ${
            isNavVisible ? "opacity-0 -translate-y-4 pointer-events-none" : "opacity-55 hover:opacity-100"
          }`}
          style={{
            background: "color-mix(in srgb, var(--aac-surface) 78%, transparent)",
            borderColor: "color-mix(in srgb, var(--aac-primary) 42%, var(--aac-border))",
            color: "var(--aac-text-secondary)",
          }}
        >
          <span
            className="w-6 h-[2px] rounded-full"
            style={{ background: "var(--aac-primary)" }}
          />
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] font-bold">NAV</span>
        </button>
      </div>

      <header
        ref={headerRef}
        onMouseEnter={revealNavNow}
        onMouseLeave={scheduleHideNav}
        onFocus={() => setFocusRevealed(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setFocusRevealed(false);
          }
        }}
        className={`fixed left-0 right-0 top-0 z-[60] transition-all duration-300 ease-out ${
          roomControls ? "px-2 sm:px-3 pt-2" : "px-3 sm:px-6 pt-2.5"
        } ${
          isNavVisible
            ? "translate-y-0 opacity-100 pointer-events-none"
            : "-translate-y-[115%] opacity-0 pointer-events-none"
        }`}
      >
        <div
          className={`${roomControls ? "max-w-none" : "max-w-[1480px]"
            } mx-auto garcy-glass-header ${isHeroDark ? "navbar-hero-dark" : ""
            }`}
          style={{ pointerEvents: isNavVisible ? "auto" : "none" }}
        >
          <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center gap-4">
            {/* LEFT SECTION */}
            <nav className="hidden lg:flex items-center gap-1.5 justify-start">
              {leftNavItems.map((item) => renderNavLink(item))}
            </nav>

            {/* CENTER: AAC LOGO + HOME INDICATOR (Routes back to /moment) */}
            <Link
              href="/moment"
              prefetch={shouldPrefetch ? undefined : false}
              onClick={() => triggerNavStart("/moment")}
              aria-label="AAC Home"
              className="flex items-center justify-center gap-2.5 px-2.5 py-1 rounded-xl group mx-auto lg:mx-0 transition-all"
            >
              <motion.div
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center"
              >
                <Image
                  src="/images/AAC3.png"
                  alt="AAC Logo"
                  width={48}
                  height={48}
                  className="object-contain transition-all duration-200"
                  style={{
                    filter:
                      themeState.mode === "light" && !isHeroDark
                        ? "brightness(0) contrast(1.1)"
                        : "drop-shadow(0 2px 10px rgba(0,0,0,0.35))",
                  }}
                />
              </motion.div>
              <span
                className="font-mono text-[12.5px] sm:text-[13px] uppercase tracking-wider px-2.5 py-1 rounded-md border transition-colors"
                style={{
                  color: isHomeActive
                    ? "var(--aac-primary)"
                    : isHeroDark
                      ? "#F4F2ED"
                      : "var(--aac-text-primary)",
                  background: isHomeActive
                    ? "color-mix(in srgb, var(--aac-primary) 18%, transparent)"
                    : "color-mix(in srgb, var(--aac-surface) 60%, transparent)",
                  borderColor: isHomeActive
                    ? "color-mix(in srgb, var(--aac-primary) 58%, transparent)"
                    : "var(--aac-border)",
                  fontWeight: 700,
                }}
              >
                Home
              </span>
            </Link>

            {/* RIGHT SECTION */}
            <div className="hidden lg:flex items-center gap-1.5 justify-end">
              {rightNavItems.map((item) => renderNavLink(item))}

              {/* More Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setThemeDropdownOpen(false);
                    setMoreDropdownOpen((prev) => !prev);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] sm:text-[14px] font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer"
                  style={{
                    color: isMoreActive
                      ? "var(--aac-primary)"
                      : isHeroDark
                        ? "#F4F2ED"
                        : "var(--aac-text-primary)",
                    background: isMoreActive
                      ? "color-mix(in srgb, var(--aac-primary) 18%, transparent)"
                      : "color-mix(in srgb, var(--aac-surface) 55%, transparent)",
                    border: isMoreActive
                      ? "1px solid color-mix(in srgb, var(--aac-primary) 58%, transparent)"
                      : "1px solid var(--aac-border)",
                    fontWeight: 700,
                  }}
                >
                  More
                  <FaChevronDown
                    className={`text-[9.5px] transition-transform ${moreDropdownOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence>
                  {moreDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-3 w-52 garcy-glass-header rounded-xl shadow-2xl py-1.5 overflow-hidden z-50"
                      style={{ background: "var(--aac-surface)", borderColor: "var(--aac-border)" }}
                    >
                      {moreNavItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          prefetch={shouldPrefetch ? undefined : false}
                          onClick={() => {
                            setMoreDropdownOpen(false);
                            triggerNavStart(item.href);
                          }}
                          className="flex items-center justify-between px-3.5 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors"
                          style={{
                            color: isActive(item.href) ? "var(--aac-primary)" : "var(--aac-text-primary)",
                            fontWeight: isActive(item.href) ? 700 : 500,
                            background: isActive(item.href)
                              ? "color-mix(in srgb, var(--aac-primary) 14%, transparent)"
                              : "transparent",
                          }}
                        >
                          <span>{item.label}</span>
                          <span
                            className="text-[9px] px-1.5 py-0.5 rounded border"
                            style={{
                              borderColor: "var(--aac-border)",
                              color: "var(--aac-text-secondary)",
                            }}
                          >
                            {item.badge}
                          </span>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Theme Palette & Light/Dark Switcher */}
              <div className="relative" ref={themeRef}>
                <button
                  type="button"
                  onClick={() => {
                    setMoreDropdownOpen(false);
                    setThemeDropdownOpen((prev) => !prev);
                  }}
                  aria-label="Theme Switcher"
                  title={`Theme: ${activeThemeMeta.name} (${themeState.mode})`}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer"
                  style={{
                    color: isHeroDark ? "#F4F2ED" : "var(--aac-text-primary)",
                    background: themeDropdownOpen
                      ? "color-mix(in srgb, var(--aac-primary) 18%, transparent)"
                      : "color-mix(in srgb, var(--aac-surface) 60%, transparent)",
                    border: themeDropdownOpen
                      ? "1px solid var(--aac-primary)"
                      : "1px solid var(--aac-border)",
                    fontWeight: 700,
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${activeThemeMeta.tokens.primary} 50%, ${activeThemeMeta.tokens.secondary} 50%)`,
                    }}
                  />
                  <FaPalette className="text-[11px]" style={{ color: "var(--aac-primary)" }} />
                  {themeState.mode === "light" ? (
                    <FaSun className="text-[10.5px]" />
                  ) : (
                    <FaMoon className="text-[10.5px]" />
                  )}
                </button>

                <AnimatePresence>
                  {themeDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-3 w-72 rounded-2xl border shadow-2xl p-3 z-50"
                      style={{
                        background: "var(--aac-surface)",
                        borderColor: "var(--aac-border)",
                        color: "var(--aac-text-primary)",
                      }}
                    >
                      {/* Light / Dark Segmented Mode Switch */}
                      <div
                        className="flex items-center p-1 rounded-xl border mb-3"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: "var(--aac-border)",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectTheme({ mode: "light" })}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-mono text-[11px] uppercase font-bold cursor-pointer transition-all"
                          style={
                            themeState.mode === "light"
                              ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }
                              : { color: "var(--aac-text-secondary)" }
                          }
                        >
                          <FaSun className="text-[10px]" />
                          <span>Light</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectTheme({ mode: "dark" })}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-mono text-[11px] uppercase font-bold cursor-pointer transition-all"
                          style={
                            themeState.mode === "dark"
                              ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" }
                              : { color: "var(--aac-text-secondary)" }
                          }
                        >
                          <FaMoon className="text-[10px]" />
                          <span>Dark</span>
                        </button>
                      </div>

                      <div
                        className="font-mono text-[10px] uppercase tracking-wider font-bold mb-2 px-1"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        Color Palettes
                      </div>

                      <div className="space-y-1.5">
                        {THEME_PALETTES.map((pal) => {
                          const isCurrent = themeState.palette === pal.id;
                          const preview = pal[themeState.mode === "light" ? "light" : "dark"];
                          return (
                            <button
                              key={pal.id}
                              type="button"
                              onClick={() => handleSelectTheme({ palette: pal.id })}
                              className="w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2.5 cursor-pointer transition-all"
                              style={{
                                background: isCurrent
                                  ? "color-mix(in srgb, var(--aac-primary) 13%, var(--aac-bg-elevated))"
                                  : "var(--aac-bg-elevated)",
                                borderColor: isCurrent ? "var(--aac-primary)" : "var(--aac-border)",
                              }}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex items-center -space-x-1 shrink-0">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                                    style={{ background: preview.bg }}
                                  />
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                                    style={{ background: preview.primary }}
                                  />
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-black/20"
                                    style={{ background: preview.secondary }}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div
                                    className="font-sans text-xs font-bold leading-tight"
                                    style={{ color: "var(--aac-text-primary)" }}
                                  >
                                    {pal.name}
                                  </div>
                                  <div
                                    className="font-mono text-[10px] truncate"
                                    style={{ color: "var(--aac-text-secondary)" }}
                                  >
                                    {pal.tagline}
                                  </div>
                                </div>
                              </div>
                              {isCurrent && (
                                <FaCheck className="text-xs shrink-0" style={{ color: "var(--aac-primary)" }} />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Divider */}
              <div className="h-5 w-px mx-0.5" style={{ background: "var(--aac-border)" }} />

              {/* Search */}
              <button
                type="button"
                onClick={onOpenSearch}
                className="w-9 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer"
                style={{ color: "var(--aac-primary)" }}
                aria-label="Search (⌘K)"
                title="Quick Search (⌘K)"
              >
                <FaSearch className="text-sm" />
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer"
              aria-label="Menu"
              style={{ color: isHeroDark ? "#F4F2ED" : "var(--aac-text-primary)" }}
            >
              {mobileOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
            </button>
          </div>

          {/* Integrated Contextual Room Filter & Control Strip */}
          {roomControls && (
            <div
              className="px-3 sm:px-5 py-2 border-t flex flex-wrap items-center justify-between gap-2"
              style={{
                background: "var(--aac-nav-subbg)",
                borderColor: "var(--aac-border)",
              }}
            >
              {/* Left: Index Toggle + Overview + Filter Groups */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none min-w-0 max-w-full py-0.5">
                <button
                  type="button"
                  onClick={() => roomActionsRef.current?.onToggleDirectory?.()}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-all"
                  style={{
                    background: roomControls.directoryOpen
                      ? "var(--aac-teal)"
                      : "color-mix(in srgb, var(--aac-teal) 16%, var(--aac-surface))",
                    borderColor: "var(--aac-teal)",
                    color: roomControls.directoryOpen ? "#FFFFFF" : "var(--aac-text-primary)",
                  }}
                >
                  <FaBars
                    className="text-[11px]"
                    style={{ color: roomControls.directoryOpen ? "#FFFFFF" : "var(--aac-teal)" }}
                  />
                  <span>
                    {roomControls.directoryOpen ? "Hide Index" : `Index (${roomControls.recordCount ?? 0})`}
                  </span>
                </button>

                {roomControls.showOverview && (
                  <button
                    type="button"
                    onClick={() => roomActionsRef.current?.onOverview?.()}
                    className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono border cursor-pointer transition-colors"
                    style={{
                      background: roomControls.isOverviewActive
                        ? `color-mix(in srgb, ${roomControls.accentColor || "var(--aac-primary)"} 20%, transparent)`
                        : "var(--aac-surface)",
                      borderColor: roomControls.isOverviewActive
                        ? roomControls.accentColor || "var(--aac-primary)"
                        : "var(--aac-border)",
                      color: roomControls.isOverviewActive
                        ? "var(--aac-text-primary)"
                        : "var(--aac-text-secondary)",
                    }}
                  >
                    <FaCompressArrowsAlt className="text-[10px]" />
                    <span>Overview</span>
                  </button>
                )}

                {/* Primary Pills (Categories / Domains / Wings — Solid Triad Fill when active) */}
                {Array.isArray(roomControls.primaryFilters) &&
                  roomControls.primaryFilters.map((flt, idx) => {
                    const chipTone =
                      idx % 3 === 0
                        ? "var(--aac-primary)"
                        : idx % 3 === 1
                          ? "var(--aac-teal)"
                          : "var(--aac-burgundy)";
                    return (
                      <button
                        key={flt.id}
                        type="button"
                        onClick={() => roomActionsRef.current?.onSelectPrimaryFilter?.(flt.id)}
                        className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-all"
                        style={{
                          background: flt.active
                            ? chipTone
                            : `color-mix(in srgb, ${chipTone} 10%, var(--aac-surface))`,
                          borderColor: flt.active
                            ? chipTone
                            : `color-mix(in srgb, ${chipTone} 36%, var(--aac-border))`,
                          color: flt.active
                            ? "#FFFFFF"
                            : "var(--aac-text-primary)",
                        }}
                      >
                        {flt.label}
                      </button>
                    );
                  })}

                {/* Compact Dropdown Filter Selectors (Years, Months, etc.) */}
                {Array.isArray(roomControls.selectFilters) &&
                  roomControls.selectFilters.map(
                    (sel) =>
                      sel.options?.length > 1 && (
                        <select
                          key={sel.id}
                          aria-label={sel.label}
                          value={sel.value}
                          onChange={(e) =>
                            roomActionsRef.current?.onSelectSubFilter?.(sel.id, e.target.value)
                          }
                          className="shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer focus:outline-none"
                          style={{
                            background: sel.value !== "all" ? "var(--aac-burgundy)" : "var(--aac-surface)",
                            borderColor: sel.value !== "all" ? "var(--aac-burgundy)" : "var(--aac-border)",
                            color: sel.value !== "all" ? "#FFFFFF" : "var(--aac-text-primary)",
                          }}
                        >
                          {sel.options.map((opt) => (
                            <option
                              key={opt.id}
                              value={opt.id}
                              style={{ background: "var(--aac-surface)", color: "var(--aac-text-primary)" }}
                            >
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      )
                  )}
              </div>

              {/* Right: Stepper, Quality & 3D/2D Mode Switch */}
              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <div className="inline-flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!roomControls.hasPrev}
                    onClick={() => roomActionsRef.current?.onPrev?.()}
                    aria-label="Previous item"
                    className="w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer disabled:opacity-40"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaChevronLeft className="text-[10px]" />
                  </button>
                  <button
                    type="button"
                    disabled={!roomControls.hasNext}
                    onClick={() => roomActionsRef.current?.onNext?.()}
                    aria-label="Next item"
                    className="w-7 h-7 rounded-md border flex items-center justify-center cursor-pointer disabled:opacity-40"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    <FaChevronRight className="text-[10px]" />
                  </button>
                </div>

                {roomControls.showQuality && roomControls.viewMode === "3d" && (
                  <select
                    aria-label="Render quality"
                    value={roomControls.quality || "balanced"}
                    onChange={(e) => roomActionsRef.current?.onSelectQuality?.(e.target.value)}
                    className="hidden sm:inline-block px-2 py-1 rounded-md text-[10px] font-mono border cursor-pointer focus:outline-none"
                    style={{
                      background: "var(--aac-surface)",
                      borderColor: "var(--aac-border)",
                      color: "var(--aac-text-secondary)",
                    }}
                  >
                    <option value="high" style={{ background: "var(--aac-surface)" }}>High 3D</option>
                    <option value="balanced" style={{ background: "var(--aac-surface)" }}>Balanced</option>
                    <option value="low" style={{ background: "var(--aac-surface)" }}>Low 3D</option>
                  </select>
                )}

                <div
                  className="inline-flex items-center p-0.5 rounded-lg border"
                  style={{
                    background: "var(--aac-surface)",
                    borderColor: "var(--aac-border)",
                  }}
                  role="tablist"
                  aria-label="View mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomControls.viewMode === "25d" || roomControls.viewMode === "3d"}
                    onClick={() => roomActionsRef.current?.onSelectViewMode?.("25d")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold cursor-pointer transition-colors"
                    style={
                      roomControls.viewMode === "25d" || roomControls.viewMode === "3d"
                        ? { background: "var(--aac-teal)", color: "#FFFFFF" }
                        : { color: "var(--aac-text-secondary)" }
                    }
                  >
                    <FaCube className="text-[11px]" />
                    <span>{roomControls.view25DLabel || "2.5D"}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomControls.viewMode === "2d"}
                    onClick={() => roomActionsRef.current?.onSelectViewMode?.("2d")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold cursor-pointer transition-colors"
                    style={
                      roomControls.viewMode === "2d"
                        ? { background: "var(--aac-burgundy)", color: "#FFFFFF" }
                        : { color: "var(--aac-text-secondary)" }
                    }
                  >
                    <FaThLarge className="text-[11px]" />
                    <span>{roomControls.view2DLabel || "List"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 backdrop-blur-2xl flex flex-col justify-start pt-24 px-6 pb-8 lg:hidden overflow-y-auto"
          style={{ background: "var(--aac-bg)" }}
        >
          <div
            className="flex flex-col gap-1 text-sm font-mono uppercase tracking-widest max-w-md mx-auto w-full"
            style={{ color: "var(--aac-text-secondary)" }}
          >
            <span
              className="text-[11px] font-mono uppercase tracking-widest px-3 py-1 font-bold"
              style={{ color: "var(--aac-primary)" }}
            >
              Explore
            </span>
            {[{ label: "Home", href: "/moment" }, ...leftNavItems, ...rightNavItems].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={shouldPrefetch ? undefined : false}
                  onMouseEnter={() => warmHoverAsset(item.href)}
                  onClick={() => {
                    setMobileOpen(false);
                    triggerNavStart(item.href);
                  }}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors border-b ${active ? "font-bold" : ""
                    }`}
                  style={{
                    borderColor: "var(--aac-border)",
                    color: active ? "var(--aac-primary)" : "var(--aac-text-primary)",
                    background: active ? "color-mix(in srgb, var(--aac-primary) 14%, transparent)" : "transparent",
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ color: "var(--aac-primary)" }}>&rarr;</span>
                </Link>
              );
            })}
            <span
              className="text-[11px] font-mono uppercase tracking-widest px-3 pt-4 pb-1 font-bold"
              style={{ color: "var(--aac-primary)" }}
            >
              More
            </span>
            {moreNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={shouldPrefetch ? undefined : false}
                onClick={() => {
                  setMobileOpen(false);
                  triggerNavStart(item.href);
                }}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors border-b"
                style={{ color: "var(--aac-text-primary)", borderColor: "var(--aac-border)" }}
              >
                <div className="flex items-center gap-2">
                  <span>{item.label}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded border"
                    style={{ borderColor: "var(--aac-border)", color: "var(--aac-text-secondary)" }}
                  >
                    {item.badge}
                  </span>
                </div>
                <span style={{ color: "var(--aac-primary)" }}>&rarr;</span>
              </Link>
            ))}

            {/* Mobile Theme Controls */}
            <div className="pt-4 mt-2 border-t space-y-2.5" style={{ borderColor: "var(--aac-border)" }}>
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-mono font-bold uppercase" style={{ color: "var(--aac-primary)" }}>
                  Theme
                </span>
                <div className="inline-flex rounded-lg border p-0.5" style={{ borderColor: "var(--aac-border)", background: "var(--aac-surface)" }}>
                  <button
                    type="button"
                    onClick={() => handleSelectTheme({ mode: "light" })}
                    className="px-2.5 py-1 rounded text-[10px] font-bold"
                    style={themeState.mode === "light" ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" } : { color: "var(--aac-text-secondary)" }}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectTheme({ mode: "dark" })}
                    className="px-2.5 py-1 rounded text-[10px] font-bold"
                    style={themeState.mode === "dark" ? { background: "var(--aac-primary)", color: "var(--aac-primary-contrast)" } : { color: "var(--aac-text-secondary)" }}
                  >
                    Dark
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {THEME_PALETTES.map((pal) => (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => handleSelectTheme({ palette: pal.id })}
                    className="px-2 py-2 rounded-lg border text-[10px] font-bold truncate"
                    style={{
                      background: themeState.palette === pal.id ? "color-mix(in srgb, var(--aac-primary) 16%, var(--aac-surface))" : "var(--aac-surface)",
                      borderColor: themeState.palette === pal.id ? "var(--aac-primary)" : "var(--aac-border)",
                      color: "var(--aac-text-primary)",
                    }}
                  >
                    {pal.name.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  if (onOpenSearch) onOpenSearch();
                }}
                className="flex items-center gap-3 text-left py-2.5 px-3 rounded-lg border font-bold"
                style={{
                  color: "var(--aac-primary)",
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                }}
              >
                <FaSearch />
                <span>Search (⌘K)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
