import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { FaSearch, FaTimes, FaExternalLinkAlt } from "react-icons/fa";

export default function GarcyCommandPalette({ isOpen, onClose }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const directoryItems = [
    { title: "R&D Projects & Prototypes", path: "/projects", category: "Hardware", desc: "Autonomous drones, rovers, and sensor devices." },
    { title: "Patents & Intellectual Property", path: "/Patents", category: "IP", desc: "50+ patents filed by students and faculty." },
    { title: "Gprime 2026 Results & Solutions", path: "/gprime2026-results", category: "Contest", desc: "Live leaderboards and editorial challenge solutions." },
    { title: "IEEE & Scopus Publications", path: "/Publications", category: "Papers", desc: "Peer-reviewed scientific research index." },
    { title: "Annual Expo & Events", path: "/Events", category: "Expo", desc: "Opulence prototype exhibitions and seminars." },
    { title: "Student Startups & Ventures", path: "/Startups", category: "Ventures", desc: "Commercialized engineering spinoffs." },
    { title: "Research Focus Areas", path: "/Research", category: "Labs", desc: "IoT, Machine Learning, and embedded systems." },
    { title: "AAC Core Administration", path: "/Administration", category: "Team", desc: "Faculty advisors and student committee heads." },
    { title: "Alumni Network & Careers", path: "/Alumni", category: "Team", desc: "Graduates working at top global technology firms." },
    { title: "National Achievements", path: "/Achievements", category: "Awards", desc: "Hackathon wins and government honors." },
    { title: "Published Books & Manuals", path: "/Books", category: "Literature", desc: "Engineering monographs authored at AAC." },
    { title: "About AAC & Griet", path: "/About", category: "About", desc: "History, founding principles, and campus facilities." },
  ];

  const categories = ["all", "Hardware", "IP", "Contest", "Papers", "Expo", "Ventures"];

  const filtered = directoryItems.filter((item) => {
    const matchesFilter = selectedFilter === "all" || item.category === selectedFilter;
    const matchesQuery =
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.desc.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  // Keyboard navigation for Search (ArrowUp, ArrowDown, Enter, Esc)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        router.push(filtered[selectedIndex].path);
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose, router]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[150] bg-[#171815]/82 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#36372F] rounded-2xl relative border border-[#535448] shadow-2xl flex flex-col md:flex-row max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Column: Authentic 3D Floppy Disk Model */}
        <div className="hidden md:flex flex-col items-center justify-between p-6 bg-[#2D2E28] border-r border-[#535448] w-72 flex-shrink-0">
          <div className="w-full text-left">
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#DDAF8D] bg-[#242521] px-2.5 py-1 rounded-full border border-[#B97858]/40 font-bold">
              Archive Index
            </span>
            <h3 className="text-sm font-extrabold text-[#F0EDE3] font-sans mt-3 uppercase tracking-tight">
              AAC Archive Disk
            </h3>
            <p className="text-[11px] font-mono text-[#C0BBAE] mt-1 leading-snug">
              Autonomous Systems &amp; R&amp;D Repository
            </p>
          </div>

          {/* Detailed CSS 3D Floppy Disk Artifact */}
          <div className="my-6 transform hover:rotate-6 transition-transform duration-500">
            <div className="floppy-model" style={{ "--u": "0.75px" }}>
              <div className="floppy-face floppy-front relative">
                {/* Metallic Shutter */}
                <div className="floppy-shutter">
                  <div className="absolute right-[12%] top-[12%] w-[20%] h-[74%] rounded-[1px] bg-[#1a1c1e] shadow-inner" />
                </div>

                {/* Floppy Label */}
                <div className="floppy-label">
                  <div className="text-[8px] font-mono font-bold tracking-wider text-black">
                    AAC GRIET // DISK 01
                  </div>
                  <div className="my-1 border-b border-black/20" />
                  <div className="text-[7px] font-mono text-black/80">
                    <div>FORMAT: 1.44MB R&amp;D</div>
                    <div>SECTORS: 12 INDEXED</div>
                  </div>
                  <div className="mt-2 h-2.5 bg-repeating-linear-gradient-[90deg,#000_0_2px,transparent_2px_4px]" />
                </div>

                {/* Write protect notch */}
                <div className="absolute bottom-2 right-2 w-2 h-2 bg-black rounded-xs" />
                <div className="absolute bottom-2 left-2 w-2 h-2 bg-black rounded-xs" />
              </div>
            </div>
          </div>

          <div className="w-full text-center text-[10px] font-mono uppercase text-[#C0BBAE]">
            &uarr; &darr; to navigate &bull; ENTER to open
          </div>
        </div>

        {/* Right Column: Search & Results Directory */}
        <div className="flex-1 flex flex-col p-4 sm:p-6 overflow-hidden">
          {/* Top Header */}
          <div className="flex items-center justify-between pb-3 border-b border-[#535448]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#B97858]" />
              <span className="text-xs font-mono uppercase tracking-widest text-[#F0EDE3] font-bold">
                AAC Archive &bull; Quick Search
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-[#414238] hover:bg-[#535448] text-[#C0BBAE] hover:text-[#F0EDE3] flex items-center justify-center text-xs transition-colors cursor-pointer"
              aria-label="Close"
            >
              <FaTimes />
            </button>
          </div>

          {/* Search Input Bar */}
          <div className="flex items-center gap-3 py-3 border-b border-[#535448]">
            <FaSearch className="text-[#C0BBAE] text-sm flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Search AAC modules (e.g., Drones, Gprime, Patents)..."
              className="w-full bg-transparent border-0 text-[#F0EDE3] placeholder-[#C0BBAE]/65 focus:outline-none text-sm font-sans"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[10px] font-mono uppercase text-[#C0BBAE] hover:text-[#F0EDE3] cursor-pointer"
              >
                CLEAR
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 py-3 overflow-x-auto border-b border-[#535448] scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedFilter(cat);
                  setSelectedIndex(0);
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider transition-all flex-shrink-0 cursor-pointer ${
                  selectedFilter === cat
                    ? "bg-[#B97858] text-[#F0EDE3] font-bold"
                    : "bg-[#414238] text-[#C0BBAE] hover:text-[#F0EDE3]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Results List */}
          <div className="overflow-y-auto flex-1 pr-1 space-y-1.5 mt-3">
            {filtered.length > 0 ? (
              filtered.map((item, idx) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={onClose}
                  className={`group flex items-center justify-between p-3 rounded-xl border transition-all ${
                    selectedIndex === idx
                      ? "bg-[#B97858]/20 border-[#B97858] translate-x-1"
                      : "bg-[#2D2E28]/70 border-[#535448]/70 hover:border-[#B97858]/60"
                  }`}
                >
                  <div className="min-w-0 pr-4">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded bg-[#242521] text-[#DDAF8D] border border-[#B97858]/35 font-bold">
                        {item.category}
                      </span>
                      <h4 className="text-xs sm:text-sm font-bold text-[#F0EDE3] group-hover:text-[#DDAF8D] transition-colors truncate">
                        {item.title}
                      </h4>
                    </div>
                    <p className="text-[11px] text-[#C0BBAE] font-sans truncate">
                      {item.desc}
                    </p>
                  </div>

                  <div className="text-xs font-mono text-[#C0BBAE] group-hover:text-[#DDAF8D] flex items-center gap-1.5 flex-shrink-0">
                    <span className="text-[10px] uppercase hidden sm:inline">OPEN</span>
                    <FaExternalLinkAlt className="text-[9px]" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-12 text-[#C0BBAE] font-mono text-xs">
                No matching records found for &ldquo;{query}&rdquo;
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
