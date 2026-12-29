import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaArrowRight, FaTimes } from "react-icons/fa";
import AACVideoLoader from "./AACVideoLoader";

function AACAboutModal({ onClose }) {
  const [activeTab, setActiveTab] = useState("genesis");

  const tabs = [
    { id: "genesis", label: "GENESIS" },
    { id: "focus-areas", label: "FOCUS AREAS" },
    { id: "track-record", label: "TRACK RECORD" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[130] bg-[var(--aac-overlay)] backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="bg-[var(--aac-surface)] border border-[var(--aac-primary)] rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--aac-border)]">
          <div>
            <div className="text-xs font-mono text-[var(--aac-primary)] uppercase tracking-widest font-bold mb-0.5">
              CLASSIFIED DOSSIER // LEVEL-1
            </div>
            <h2 className="text-[var(--aac-text-primary)] font-sans font-extrabold text-lg tracking-tight">
              Advanced Academic Center
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] flex items-center justify-center text-[var(--aac-text-secondary)] hover:text-[var(--aac-text-primary)] hover:border-[var(--aac-primary)] transition-all cursor-pointer"
            aria-label="Close dossier"
          >
            <FaTimes className="text-xs" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 px-6 pt-4 pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase tracking-widest font-bold transition-colors cursor-pointer ${activeTab === tab.id
                ? "text-[var(--aac-primary-contrast)]"
                : "text-[var(--aac-text-secondary)] hover:text-[var(--aac-text-primary)]"
                }`}
            >
              {activeTab === tab.id && (
                <motion.span
                  layoutId="dossier-tab"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 rounded-lg bg-[var(--aac-primary)]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {activeTab === "genesis" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-[color-mix(in_srgb,var(--aac-primary)_14%,var(--aac-bg-elevated))] border border-[var(--aac-primary)]">
                <div className="text-3xl font-serif italic font-bold text-[var(--aac-primary)] leading-none">2004</div>
                <div>
                  <div className="text-[var(--aac-text-primary)] font-bold text-sm">Founded at GRIET Hyderabad</div>
                  <div className="text-[var(--aac-text-secondary)] text-xs font-medium mt-0.5">Over 20 years of research excellence</div>
                </div>
              </div>
              <p className="text-[var(--aac-text-secondary)] text-sm font-medium leading-relaxed">
                Dr. S.N.N. Pandit first conceived the Advanced Academic Center during his visit to GRIET in 2003-04, proposing it as a creative forum uniting faculty and students in research. What began as a forum for curiosity has grown into a full-spectrum innovation lab.
              </p>
              <p className="text-[var(--aac-text-secondary)] text-sm font-medium leading-relaxed">
                Today, AAC stands as GRIET&apos;s premier research incubator — where students collaborate directly with faculty advisors, build patented inventions, compete at national stages, and develop technologies that bridge academia and industry.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ["500+", "Students Mentored", "var(--aac-primary)"],
                  ["20+", "Years Active", "var(--aac-teal)"],
                  ["50+", "Research Papers", "var(--aac-burgundy)"],
                ].map(([val, label, color]) => (
                  <div key={label} className="rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] p-3 text-center">
                    <div className="font-extrabold text-xl font-mono" style={{ color }}>{val}</div>
                    <div className="text-[var(--aac-text-secondary)] text-xs font-semibold mt-0.5">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "focus-areas" && (
            <div className="space-y-3">
              {[
                { name: "Web Development", tech: "React · Next.js · TypeScript · Node.js · PostgreSQL", color: "var(--aac-teal)" },
                { name: "App Development", tech: "Flutter · React Native · Swift · Kotlin · Firebase", color: "var(--aac-teal)" },
                { name: "Deep Learning", tech: "PyTorch · TensorFlow · CUDA · OpenCV · HuggingFace", color: "var(--aac-primary)" },
                { name: "Robotics & IoT", tech: "ROS2 · Arduino · STM32 · Computer Vision · SLAM", color: "var(--aac-primary)" },
                { name: "Embedded Systems", tech: "ARM · FPGA · STM32 · RTOS · PCB Design", color: "var(--aac-burgundy)" },
              ].map((domain) => (
                <div
                  key={domain.name}
                  className="flex items-start gap-3 p-3 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)] hover:border-[var(--aac-primary)] transition-colors"
                >
                  <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: domain.color }} />
                  <div>
                    <div className="text-[var(--aac-text-primary)] text-sm font-bold">{domain.name}</div>
                    <div className="text-[var(--aac-text-secondary)] text-xs font-medium mt-0.5 font-mono">{domain.tech}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "track-record" && (
            <div className="space-y-3">
              {[
                { label: "Published Research Papers", value: "50+", desc: "In national and international journals and conferences" },
                { label: "Indian Patents Granted", value: "10+", desc: "Including patented medical devices and embedded systems" },
                { label: "National Competition Wins", value: "Multiple", desc: "Smart India Hackathon, DRDO competitions, IIT challenges" },
                { label: "Industry Collaborations", value: "Active", desc: "Partnerships with leading tech companies and research institutes" },
                { label: "Alumni in Top Companies", value: "500+", desc: "Google, Microsoft, Amazon, startups across the globe" },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-4 p-4 rounded-xl bg-[var(--aac-bg-elevated)] border border-[var(--aac-border)]">
                  <div className="text-[var(--aac-primary)] font-extrabold font-mono text-sm flex-shrink-0 w-20 text-right">{item.value}</div>
                  <div>
                    <div className="text-[var(--aac-text-primary)] text-sm font-bold">{item.label}</div>
                    <div className="text-[var(--aac-text-secondary)] text-xs font-medium mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function GarcyBootLoader({ onComplete }) {
  const [dismissed, setDismissed] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleEnter = useCallback(() => {
    setDismissed(true);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 450);
  }, [onComplete]);

  useEffect(() => {
    const handleKey = (e) => {
      if (showModal) {
        if (e.key === "Escape") setShowModal(false);
        return;
      }
      if (e.key === "Enter" || e.key === " ") {
        handleEnter();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showModal, handleEnter]);

  if (dismissed) return null;

  const buttonVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <>
      <AnimatePresence>
        <motion.div
          key="bootloader-screen"
          initial={{ opacity: 1, scale: 1 }}
          animate={dismissed ? { opacity: 0, scale: 1.08, filter: "blur(6px)" } : { opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#08090C] text-[#F4F2ED] flex flex-col justify-between p-6 sm:p-10 select-none overflow-hidden"
        >
          {/* TOP WATERMARK HEADER */}
          <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 z-10 border-b border-white/5 pb-4">
            <div className="max-w-md space-y-1">
              <span className="text-xs font-mono uppercase tracking-widest text-[var(--aac-primary)] font-bold block">
                GRIET HYDERABAD &bull; ADVANCED ACADEMIC CENTER
              </span>
              <p className="font-sans text-xs sm:text-sm text-[#9CA4B3] leading-snug font-medium">
                Where curiosity evolves into research, and innovation becomes reality.
              </p>
            </div>
            <div className="text-left sm:text-right flex-shrink-0">
              <span className="font-mono text-xs text-[#9CA4B3] uppercase tracking-widest flex items-center gap-1.5 sm:justify-end font-semibold">
                <span className="text-[var(--aac-primary)] font-bold text-sm">*</span>
                <span>Curiosity Begins Here &bull; EST. 2004</span>
              </span>
            </div>
          </div>

          {/* CENTER HERO */}
          <div className="my-auto z-20 flex flex-col items-center justify-center text-center px-4 w-full max-w-4xl mx-auto py-2 sm:py-4">
            <div className="relative w-full max-w-[560px] sm:max-w-[680px] flex flex-col items-center justify-center mb-6 select-none">
              <div className="relative z-10 w-full flex items-center justify-center">
                <AACVideoLoader />
              </div>

              <motion.div
                variants={buttonVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col items-center justify-center gap-3"
              >
                <img
                  src="/images/logo_subtitle.png"
                  alt="ADVANCED ACADEMIC CENTER"
                  className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(185,120,88,0.28)]"
                />
              </motion.div>
            </div>

            <motion.div
              variants={buttonVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={handleEnter}
                className="enter-direct group cursor-pointer"
              >
                <span>Enter Advanced Academic Center</span>
                <FaArrowRight className="text-xs group-hover:translate-x-1.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="text-xs font-mono font-bold uppercase tracking-widest text-[#F4F2ED] hover:text-[var(--aac-primary-contrast)] hover:bg-[var(--aac-primary)] border border-white/20 hover:border-[var(--aac-primary)] px-4 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                About AAC &rarr; Dossier
              </button>

              <span className="text-xs font-mono font-semibold text-[#9CA4B3] uppercase tracking-widest block">
                Press Enter or click to enter
              </span>
            </motion.div>
          </div>

          {/* BOTTOM METADATA */}
          <div className="w-full border-t border-white/10 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 z-10 text-xs font-mono text-[#9CA4B3] uppercase tracking-wider font-semibold">
            <div className="flex items-center gap-2">
              <span className="text-white/50">DIRECTORATE:</span>
              <span className="text-[#F4F2ED] font-bold">GRIET / AUTONOMOUS</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--aac-teal)]" />
              <span className="text-white/50">R&amp;D STATUS:</span>
              <span className="text-[var(--aac-teal)] font-bold">ACTIVE RESEARCH LAB</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/50">LOCATION:</span>
              <span className="text-[#F4F2ED] font-bold">ROOM 3614 BLOCK 3</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence >

      <AnimatePresence>
        {showModal && <AACAboutModal key="about-modal" onClose={() => setShowModal(false)} />}
      </AnimatePresence>
    </>
  );
}
