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
} from "react-icons/fa";
import { useRoomNavbarControls } from "@/components/archive/RoomNavbarContext";

export default function GarcyNavbar({ onOpenSearch, onOpenCaseStudies }) {
  const router = useRouter();
  const { controls: roomControls, actionsRef: roomActionsRef } = useRoomNavbarControls();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isHeroDark = router.pathname === "/moment" && !scrolled;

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
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreDropdownOpen(false);
  }, [router.pathname]);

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
    if (href === "/" && router.pathname === "/") return true;
    if (href !== "/" && router.pathname.toLowerCase().startsWith(href.toLowerCase())) return true;
    return false;
  };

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
        className="relative px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors duration-150 whitespace-nowrap hover:bg-white/5 hover:text-[#FFFFFF]"
        style={{
          color: active ? "#F3C7A6" : "#E5E1D6",
          fontWeight: active ? 700 : 600,
        }}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-lg -z-0"
            style={{
              background: "rgba(185, 120, 88, 0.18)",
              border: "1px solid rgba(185, 120, 88, 0.45)",
            }}
          />
        )}
        <span className="relative z-10">{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 z-50 pointer-events-none transition-all duration-300 ${
          roomControls ? "px-2 sm:px-3 top-2" : `px-3 sm:px-6 ${scrolled ? "top-2" : "top-3"}`
        }`}
      >
        <div
          className={`${
            roomControls ? "max-w-none" : "max-w-[1480px]"
          } mx-auto pointer-events-auto garcy-glass-header ${
            isHeroDark ? "navbar-hero-dark" : ""
          }`}
        >
          <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center gap-4">
          {/* LEFT SECTION */}
          <nav className="hidden lg:flex items-center gap-1.5 justify-start">
            {leftNavItems.map((item) => renderNavLink(item))}
          </nav>

          {/* CENTER: AAC LOGO (Routes back to /moment) */}
          <Link
            href="/moment"
            prefetch={shouldPrefetch ? undefined : false}
            onClick={() => triggerNavStart("/moment")}
            className="flex items-center gap-3 px-3 py-1 rounded-xl group hover:bg-[#B97858]/10 transition-all mx-auto lg:mx-0"
          >
            <motion.div
              whileHover={{ scale: 1.08, rotate: 3 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="relative w-9 h-9 flex items-center justify-center rounded-lg p-1"
              style={{
                background: "rgba(240, 237, 227, 0.08)",
                border: "1px solid rgba(185, 120, 88, 0.32)",
              }}
            >
              <Image
                src="/images/AAC3.png"
                alt="AAC Logo"
                width={32}
                height={32}
                className="object-contain"
              />
            </motion.div>
            <div className="flex flex-col leading-none text-left">
              <span
                className="font-extrabold text-base tracking-tight font-sans uppercase"
                style={{ color: "#F0EDE3" }}
              >
                AAC
              </span>
              <span
                className="text-[10px] font-mono uppercase tracking-widest mt-0.5 font-semibold"
                style={{ color: "#DDAF8D" }}
              >
                GRIET // HYD
              </span>
            </div>
          </Link>

          {/* RIGHT SECTION */}
          <div className="hidden lg:flex items-center gap-1.5 justify-end">
            {rightNavItems.map((item) => renderNavLink(item))}

            {/* More Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMoreDropdownOpen((prev) => !prev)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer hover:bg-white/5 hover:text-[#FFFFFF]"
                style={{
                  color: isMoreActive ? "#F3C7A6" : "#E5E1D6",
                  background: isMoreActive ? "rgba(185, 120, 88, 0.22)" : "transparent",
                  border: isMoreActive
                    ? "1px solid rgba(185, 120, 88, 0.48)"
                    : "1px solid transparent",
                  fontWeight: isMoreActive ? 700 : 600,
                }}
              >
                More
                <FaChevronDown
                  className={`text-[9px] transition-transform ${moreDropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {moreDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className={`absolute right-0 top-full mt-3 w-52 garcy-glass-header ${
                      isHeroDark ? "navbar-hero-dark" : ""
                    } rounded-xl shadow-2xl py-1.5 overflow-hidden z-50`}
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
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs font-mono uppercase tracking-wider transition-colors hover:bg-[#B97858]/15"
                        style={{
                          color: isActive(item.href) ? "#DDAF8D" : "#F0EDE3",
                          fontWeight: isActive(item.href) ? 700 : 500,
                        }}
                      >
                        <span>{item.label}</span>
                        <span
                          className="text-[9px] px-1.5 py-0.5 rounded border"
                          style={{
                            borderColor: "#535448",
                            color: "#C0BBAE",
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

            {/* Divider */}
            <div className="h-5 w-px mx-1" style={{ background: "#535448" }} />

            {/* Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-all cursor-pointer hover:bg-[#B97858]/15"
              style={{ color: "#DDAF8D" }}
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
            style={{ color: "#F0EDE3" }}
          >
            {mobileOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
          </button>
          </div>

          {/* Integrated Contextual Room Filter & Control Strip */}
          {roomControls && (
            <div
              className="px-3 sm:px-5 py-2 border-t flex flex-wrap items-center justify-between gap-2"
              style={{
                background: "rgba(27, 28, 24, 0.55)",
                borderColor: "rgba(240, 237, 227, 0.16)",
              }}
            >
              {/* Left: Index Toggle + Overview + Filter Groups */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none min-w-0 max-w-full py-0.5">
                <button
                  type="button"
                  onClick={() => roomActionsRef.current?.onToggleDirectory?.()}
                  className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border cursor-pointer transition-colors hover:bg-white/10"
                  style={{
                    background: roomControls.directoryOpen
                      ? "rgba(240, 237, 227, 0.16)"
                      : "rgba(48, 49, 41, 0.85)",
                    borderColor: roomControls.directoryOpen
                      ? roomControls.accentColor || "#B97858"
                      : "rgba(240, 237, 227, 0.24)",
                    color: "#F5F2EA",
                  }}
                >
                  <FaBars
                    className="text-[10px]"
                    style={{ color: roomControls.accentColor || "#B97858" }}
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
                        ? `${roomControls.accentColor || "#B97858"}33`
                        : "rgba(36, 37, 33, 0.7)",
                      borderColor: roomControls.isOverviewActive
                        ? roomControls.accentColor || "#B97858"
                        : "rgba(240, 237, 227, 0.14)",
                      color: roomControls.isOverviewActive ? "#F0EDE3" : "#C0BBAE",
                    }}
                  >
                    <FaCompressArrowsAlt className="text-[10px]" />
                    <span>Overview</span>
                  </button>
                )}

                {/* Primary Pills (Categories / Domains / Wings) */}
                {Array.isArray(roomControls.primaryFilters) &&
                  roomControls.primaryFilters.map((flt) => (
                    <button
                      key={flt.id}
                      type="button"
                      onClick={() => roomActionsRef.current?.onSelectPrimaryFilter?.(flt.id)}
                      className="shrink-0 px-2.5 py-1 rounded-md text-[11px] font-mono border cursor-pointer transition-colors hover:bg-white/10"
                      style={{
                        background: flt.active
                          ? `${roomControls.accentColor || "#B97858"}3D`
                          : "rgba(48, 49, 41, 0.72)",
                        borderColor: flt.active
                          ? roomControls.accentColor || "#B97858"
                          : "rgba(240, 237, 227, 0.18)",
                        color: flt.active ? "#F5F2EA" : "#DEDAD0",
                      }}
                    >
                      {flt.label}
                    </button>
                  ))}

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
                          className="shrink-0 px-2 py-1 rounded-md text-[11px] font-mono border cursor-pointer focus:outline-none"
                          style={{
                            background: "rgba(48, 49, 41, 0.85)",
                            borderColor:
                              sel.value !== "all"
                                ? roomControls.accentColor || "#B97858"
                                : "rgba(240, 237, 227, 0.2)",
                            color: sel.value !== "all" ? "#F5F2EA" : "#DEDAD0",
                          }}
                        >
                          {sel.options.map((opt) => (
                            <option key={opt.id} value={opt.id} style={{ background: "#242521" }}>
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
                      background: "rgba(36, 37, 33, 0.78)",
                      borderColor: "rgba(240, 237, 227, 0.14)",
                      color: "#F0EDE3",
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
                      background: "rgba(36, 37, 33, 0.78)",
                      borderColor: "rgba(240, 237, 227, 0.14)",
                      color: "#F0EDE3",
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
                      background: "rgba(36, 37, 33, 0.78)",
                      borderColor: "rgba(240, 237, 227, 0.14)",
                      color: "#C0BBAE",
                    }}
                  >
                    <option value="high" style={{ background: "#242521" }}>High 3D</option>
                    <option value="balanced" style={{ background: "#242521" }}>Balanced</option>
                    <option value="low" style={{ background: "#242521" }}>Low 3D</option>
                  </select>
                )}

                <div
                  className="inline-flex items-center p-0.5 rounded-lg border"
                  style={{
                    background: "rgba(36, 37, 33, 0.85)",
                    borderColor: "rgba(240, 237, 227, 0.14)",
                  }}
                  role="tablist"
                  aria-label="View mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomControls.viewMode === "25d" || roomControls.viewMode === "3d"}
                    onClick={() => roomActionsRef.current?.onSelectViewMode?.("25d")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors"
                    style={
                      roomControls.viewMode === "25d" || roomControls.viewMode === "3d"
                        ? { background: roomControls.accentColor || "#B97858", color: "#1E1F1B" }
                        : { color: "#C0BBAE" }
                    }
                  >
                    <FaCube className="text-[10px]" />
                    <span>{roomControls.view25DLabel || "2.5D"}</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={roomControls.viewMode === "2d"}
                    onClick={() => roomActionsRef.current?.onSelectViewMode?.("2d")}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold cursor-pointer transition-colors"
                    style={
                      roomControls.viewMode === "2d"
                        ? { background: roomControls.accentColor || "#B97858", color: "#1E1F1B" }
                        : { color: "#C0BBAE" }
                    }
                  >
                    <FaThLarge className="text-[10px]" />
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
          style={{ background: "rgba(36, 37, 33, 0.98)" }}
        >
          <div
            className="flex flex-col gap-1 text-sm font-mono uppercase tracking-widest max-w-md mx-auto w-full"
            style={{ color: "#C0BBAE" }}
          >
            <span
              className="text-[11px] font-mono uppercase tracking-widest px-3 py-1 font-bold"
              style={{ color: "#DDAF8D" }}
            >
              Explore
            </span>
            {[...leftNavItems, ...rightNavItems].map((item) => {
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
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors border-b ${
                    active ? "font-bold" : ""
                  }`}
                  style={{
                    borderColor: "#535448",
                    color: active ? "#DDAF8D" : "#F0EDE3",
                    background: active ? "rgba(185, 120, 88, 0.16)" : "transparent",
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ color: "#B97858" }}>&rarr;</span>
                </Link>
              );
            })}
            <span
              className="text-[11px] font-mono uppercase tracking-widest px-3 pt-4 pb-1 font-bold"
              style={{ color: "#DDAF8D" }}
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
                style={{ color: "#F0EDE3", borderColor: "#535448" }}
              >
                <div className="flex items-center gap-2">
                  <span>{item.label}</span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded border"
                    style={{ borderColor: "#535448", color: "#C0BBAE" }}
                  >
                    {item.badge}
                  </span>
                </div>
                <span style={{ color: "#B97858" }}>&rarr;</span>
              </Link>
            ))}
            <div className="pt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  if (onOpenSearch) onOpenSearch();
                }}
                className="flex items-center gap-3 text-left py-2.5 px-3 rounded-lg border font-bold"
                style={{
                  color: "#DDAF8D",
                  background: "#36372F",
                  borderColor: "#535448",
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
