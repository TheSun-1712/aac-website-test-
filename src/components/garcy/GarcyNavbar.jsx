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
  FaSun,
  FaMoon,
} from "react-icons/fa";

export default function GarcyNavbar({ onOpenSearch, onOpenCaseStudies }) {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const stored = typeof window !== "undefined" ? localStorage.getItem("aac_theme") : null;
    const dark = stored === "dark";
    setIsDark(dark);
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "");
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.setAttribute("data-theme", next ? "dark" : "");
    localStorage.setItem("aac_theme", next ? "dark" : "light");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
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
        className={`relative px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-colors duration-200 whitespace-nowrap ${
          active
            ? "text-[#C59B27] font-bold"
            : isDark
            ? "text-[#9E988A] hover:text-white"
            : "text-[#5A554C] hover:text-[#1A1A1E]"
        }`}
      >
        {active && (
          <motion.span
            layoutId="nav-active-pill"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="absolute inset-0 rounded-lg bg-[#C59B27]/15 border border-[#C59B27]/45 -z-0"
          />
        )}
        <span className="relative z-10">{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none transition-all duration-300 ${
          scrolled ? "top-2" : "top-3"
        }`}
      >
        {/* ONE SINGLE UNIFIED NAVBAR ENTITY */}
        <div className="max-w-[1480px] mx-auto pointer-events-auto garcy-glass-header px-4 sm:px-6 py-3 shadow-xl flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center gap-4">
          {/* LEFT SECTION */}
          <nav className="hidden lg:flex items-center gap-1.5 justify-start">
            {leftNavItems.map((item) => renderNavLink(item))}
          </nav>

          {/* CENTER: LARGER AAC LOGO (Routes back to /moment) */}
          <Link
            href="/moment"
            className="flex items-center gap-3.5 px-3 py-1 rounded-xl group hover:bg-[#C59B27]/10 transition-all mx-auto lg:mx-0"
          >
            <motion.div
              whileHover={{ scale: 1.12, rotate: 4 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 20 }}
              className="relative w-10 h-10 flex items-center justify-center"
            >
              <Image
                src="/images/AAC3.png"
                alt="AAC Logo"
                width={40}
                height={40}
                className="object-contain drop-shadow-[0_0_12px_rgba(197,155,39,0.85)]"
              />
            </motion.div>
            <div className="flex flex-col leading-none text-left">
              <span
                className="font-extrabold text-base tracking-tight font-sans uppercase"
                style={{ color: "var(--cloud-white)" }}
              >
                AAC
              </span>
              <span
                className="text-[10px] font-mono uppercase tracking-widest mt-0.5"
                style={{ color: "var(--garcy-accent)" }}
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
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                  isMoreActive
                    ? "text-[#C59B27] bg-[#C59B27]/15 border border-[#C59B27]/45 font-bold"
                    : isDark
                    ? "text-[#9E988A] hover:text-white hover:bg-white/10"
                    : "text-[#5A554C] hover:text-[#1A1A1E] hover:bg-black/5"
                }`}
              >
                More
                <FaChevronDown className={`text-[9px] transition-transform ${moreDropdownOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {moreDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-full mt-3 w-48 garcy-glass-header rounded-xl shadow-2xl py-1.5 overflow-hidden z-50"
                  >
                    {moreNavItems.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreDropdownOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2 text-xs font-mono uppercase tracking-wider hover:text-[#C59B27] hover:bg-[#C59B27]/10 transition-colors"
                        style={{ color: "var(--garcy-hud)" }}
                      >
                        <span>{item.label}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded border border-current/20">
                          {item.badge}
                        </span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Divider */}
            <div className="h-5 w-px mx-1" style={{ background: "var(--garcy-border)" }} />

            {/* Search */}
            <button
              type="button"
              onClick={onOpenSearch}
              className="w-10 h-10 rounded-lg flex flex-col items-center justify-center hover:bg-[#C59B27]/10 transition-all group cursor-pointer"
              aria-label="Search (⌘K)"
              title="Quick Search (⌘K)"
            >
              <span className="text-[9px] font-mono" style={{ color: "var(--garcy-hud)" }}>
                ⌘K
              </span>
              <FaSearch className="text-[10px] mt-0.5" style={{ color: "var(--garcy-hud)" }} />
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-[#C59B27]/10 transition-all group cursor-pointer"
              aria-label="Toggle theme"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDark ? (
                <FaSun className="text-base text-[#E5A93C] group-hover:scale-110 transition-transform" />
              ) : (
                <FaMoon className="text-base text-[#5A554C] group-hover:text-[#C59B27] transition-colors group-hover:scale-110" />
              )}
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer"
            aria-label="Menu"
            style={{ color: "var(--garcy-hud)" }}
          >
            {mobileOpen ? <FaTimes className="text-lg" /> : <FaBars className="text-lg" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 backdrop-blur-2xl flex flex-col justify-start pt-24 px-6 pb-8 lg:hidden overflow-y-auto"
          style={{ background: "var(--bg)" }}
        >
          <div
            className="flex flex-col gap-1 text-sm font-mono uppercase tracking-widest max-w-md mx-auto w-full"
            style={{ color: "var(--garcy-hud)" }}
          >
            <span
              className="text-[10px] font-mono uppercase tracking-widest px-3 py-1 font-bold"
              style={{ color: "var(--garcy-accent)" }}
            >
              Core Divisions
            </span>
            {[...leftNavItems, ...rightNavItems].map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors border-b border-current/10 ${
                    active ? "font-bold" : ""
                  }`}
                  style={active ? { color: "var(--garcy-accent)", background: "rgba(197,155,39,0.1)" } : {}}
                >
                  <span>{item.label}</span>
                  <span style={{ color: "var(--garcy-accent)" }}>&rarr;</span>
                </Link>
              );
            })}
            <span
              className="text-[10px] font-mono uppercase tracking-widest px-3 pt-4 pb-1 font-bold"
              style={{ color: "var(--garcy-accent)" }}
            >
              More
            </span>
            {moreNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors border-b border-current/10"
                style={{ color: "var(--garcy-hud)" }}
              >
                <div className="flex items-center gap-2">
                  <span>{item.label}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded border border-current/20">{item.badge}</span>
                </div>
                <span style={{ color: "var(--garcy-accent)" }}>&rarr;</span>
              </Link>
            ))}
            <div className="pt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  toggleTheme();
                }}
                className="flex items-center gap-3 text-left py-2.5 px-3 rounded-lg border font-bold"
                style={{
                  color: "var(--cloud-white)",
                  background: "var(--surface)",
                  borderColor: "var(--garcy-border)",
                }}
              >
                {isDark ? <FaSun className="text-[#E5A93C]" /> : <FaMoon style={{ color: "var(--garcy-accent)" }} />}
                <span>{isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  if (onOpenSearch) onOpenSearch();
                }}
                className="flex items-center gap-3 text-left py-2.5 px-3 rounded-lg border font-bold"
                style={{
                  color: "var(--garcy-accent)",
                  background: "var(--surface)",
                  borderColor: "var(--garcy-border)",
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
