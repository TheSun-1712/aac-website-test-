import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaBookOpen,
  FaCalendarAlt,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaExternalLinkAlt,
  FaFilePdf,
  FaGlobe,
  FaTag,
  FaTimes,
  FaUserFriends,
} from "react-icons/fa";
import { extractResearchDomain, extractResearchYear } from "@/components/archive/researchMetadata";
import { optimizeImageUrl } from "@/lib/placeholders";

function parseAuthorsList(item) {
  if (Array.isArray(item?.authors)) {
    return item.authors.map((a) => String(a).trim()).filter(Boolean);
  }
  if (typeof item?.authors === "string" && item.authors.trim()) {
    return item.authors
      .split(/[,;]+/)
      .map((a) => a.trim())
      .filter(Boolean);
  }
  if (typeof item?.participants === "string" && item.participants.trim()) {
    return item.participants
      .split(/[,;&]+/)
      .map((a) => a.trim())
      .filter(Boolean);
  }
  return [];
}

function parseKeywordsList(item) {
  if (Array.isArray(item?.keywords)) {
    return item.keywords.map((k) => String(k).trim()).filter(Boolean);
  }
  if (typeof item?.keywords === "string" && item.keywords.trim()) {
    return item.keywords
      .split(/[,;|]+/)
      .map((k) => k.trim())
      .filter(Boolean);
  }
  return [];
}

function getHostname(rawUrl) {
  if (!rawUrl || !String(rawUrl).startsWith("http")) return "";
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export default function ResearchBifoldModal({
  selectedItem,
  activeIndex = 0,
  totalItems = 1,
  onClose,
  onPrev,
  onNext,
}) {
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  useEffect(() => {
    setShowPdfPreview(false);
  }, [selectedItem?.id]);

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      } else if (e.key === "ArrowRight") {
        onNext?.();
      } else if (e.key === "ArrowLeft") {
        onPrev?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem, onClose, onNext, onPrev]);

  if (!selectedItem) return null;

  const domain = extractResearchDomain(selectedItem);
  const year = extractResearchYear(selectedItem);
  const authorsList = parseAuthorsList(selectedItem);
  const keywordsList = parseKeywordsList(selectedItem);
  const publishedIn = selectedItem.publication || selectedItem.journal || selectedItem.venue || "";
  const citationText = selectedItem.citation || "";
  const abstractText =
    selectedItem.abstract ||
    selectedItem.description ||
    "No abstract provided for this publication in the archive.";

  const rawPdf = selectedItem.pdfUrl || selectedItem.downloadUrl || "";
  const rawPaperLink = selectedItem.paperLink || selectedItem.link || "";
  const isExternalPdf =
    Boolean(rawPaperLink) &&
    (/\.pdf($|\?)/i.test(rawPaperLink) || rawPaperLink.includes("arxiv.org/pdf"));
  const pdfUrl = rawPdf || (isExternalPdf ? rawPaperLink : "");
  const externalLink = rawPaperLink && rawPaperLink !== pdfUrl ? rawPaperLink : "";
  const internalPath = selectedItem.path || "";
  const hasRealImage = Boolean(selectedItem.image || selectedItem.cover);
  const imgUrl = hasRealImage
    ? optimizeImageUrl(selectedItem.image || selectedItem.cover, 760)
    : "";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65"
      style={{ perspective: "2200px" }}
    >
      {/* Hinged 3D Bifold Folder Spread */}
      <motion.div
        initial={{ scale: 0.76, y: 22 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.84, opacity: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={selectedItem.title}
        className="w-[95vw] max-w-[1080px] max-h-[88vh] lg:h-[min(85vh,650px)] grid grid-cols-1 lg:grid-cols-2 gap-1.5 sm:gap-2 overflow-y-auto lg:overflow-visible"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* LEFT HINGE PANEL: Obsidian & Lilac Metadata, Authors, Venue & Separate Links */}
        <motion.section
          initial={{ rotateY: 56, opacity: 0.35 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: 42, opacity: 0 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="research-bifold-left rounded-2xl p-5 sm:p-7 flex flex-col justify-between overflow-y-auto min-h-0"
          style={{ transformOrigin: "right center", transformStyle: "preserve-3d" }}
        >
          <div className="space-y-5">
            {/* Metadata Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider font-bold bg-[#9F86FF]/20 border border-[#B79DFF]/40 text-[#DDD6FE]">
                  {domain}
                </span>
                {selectedItem.type && (
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-mono uppercase tracking-wider bg-white/5 border border-white/15 text-white/75">
                    {selectedItem.type}
                  </span>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#C4B5FD]">
                <FaCalendarAlt className="text-[10px]" />
                <span>{year}</span>
              </span>
            </div>

            {/* Database Image (if present on record) */}
            {imgUrl && (
              <div className="w-full h-44 sm:h-48 rounded-xl bg-[#0B0A11] border border-purple-200/15 p-2 flex items-center justify-center overflow-hidden">
                <img
                  src={imgUrl}
                  alt={selectedItem.title}
                  className="max-w-full max-h-full w-auto h-full object-contain rounded"
                />
              </div>
            )}

            {/* Authors Block (only shown if dataset provides authors/participants) */}
            {authorsList.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-[#C4B5FD] flex items-center gap-1.5">
                  <FaUserFriends className="text-xs" />
                  <span>Authors</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {authorsList.map((author) => (
                    <span
                      key={author}
                      className="px-2.5 py-1 rounded-lg text-xs font-sans font-medium bg-white/[0.06] border border-white/12 text-white/90"
                    >
                      {author}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Published In Block */}
            {(publishedIn || citationText) && (
              <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10 space-y-1">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-[#C4B5FD] flex items-center gap-1.5">
                  <FaBookOpen className="text-[11px]" />
                  <span>Published In</span>
                </h3>
                {publishedIn && (
                  <p className="text-sm font-sans font-semibold text-white/95 leading-snug">
                    {publishedIn}
                  </p>
                )}
                {citationText && (
                  <p className="text-xs font-mono text-white/60 leading-snug">
                    {citationText}
                  </p>
                )}
              </div>
            )}

            {/* Keywords Block (only if available in dataset) */}
            {keywordsList.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-white/55 flex items-center gap-1.5">
                  <FaTag className="text-[10px]" />
                  <span>Keywords</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {keywordsList.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#9F86FF]/15 border border-[#B79DFF]/30 text-purple-100/90"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Separate External Links & Publication Resources */}
            {(externalLink || pdfUrl || internalPath) && (
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-[#C4B5FD] flex items-center gap-1.5">
                  <FaGlobe className="text-[11px]" />
                  <span>Publication Links</span>
                </h3>

                <div className="flex flex-col gap-2">
                  {externalLink && (
                    <a
                      href={externalLink}
                      target={externalLink.startsWith("http") ? "_blank" : "_self"}
                      rel="noopener noreferrer"
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-[#9F86FF]/20 border border-white/15 hover:border-[#B79DFF]/60 flex items-center justify-between gap-3 text-xs transition-colors"
                    >
                      <span className="font-sans font-semibold text-white truncate">
                        {selectedItem.ctaText || "Open Published Paper"}
                        {getHostname(externalLink) && (
                          <span className="ml-2 font-mono text-[10px] text-purple-200/75">
                            ({getHostname(externalLink)})
                          </span>
                        )}
                      </span>
                      <FaExternalLinkAlt className="text-[10px] text-[#C4B5FD] shrink-0" />
                    </a>
                  )}

                  {pdfUrl && (
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview((p) => !p)}
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-[#9F86FF]/20 border border-white/15 hover:border-[#B79DFF]/60 flex items-center justify-between gap-3 text-xs transition-colors cursor-pointer"
                    >
                      <span className="font-sans font-semibold text-white truncate">
                        {showPdfPreview ? "Hide Embedded PDF Viewer" : "Preview Attached PDF"}
                      </span>
                      <FaFilePdf className="text-xs text-[#C4B5FD] shrink-0" />
                    </button>
                  )}

                  {internalPath && internalPath !== externalLink && (
                    <Link
                      href={internalPath}
                      className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-[#9F86FF]/20 border border-white/15 hover:border-[#B79DFF]/60 flex items-center justify-between gap-3 text-xs transition-colors"
                    >
                      <span className="font-sans font-semibold text-white truncate">
                        {selectedItem.ctaText || "Explore Related AAC Section"}
                      </span>
                      <FaExternalLinkAlt className="text-[10px] text-[#C4B5FD] shrink-0" />
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.section>

        {/* RIGHT HINGE PANEL: Crisp Document Sheet for Title, Abstract & PDF Action */}
        <motion.section
          initial={{ rotateY: -56, opacity: 0.35 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: -42, opacity: 0 }}
          transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          className="research-bifold-right rounded-2xl p-5 sm:p-7 flex flex-col justify-between overflow-y-auto min-h-0"
          style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
        >
          <div className="space-y-5 flex-1 flex flex-col min-h-0">
            {/* Functional Top Navigation & Close Bar (no unused decorative dots) */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#14121D]/12">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={totalItems <= 1}
                  aria-label="Previous paper"
                  className="w-8 h-8 rounded-lg border border-[#14121D]/15 hover:bg-[#14121D]/5 flex items-center justify-center text-[#14121D] cursor-pointer disabled:opacity-35 transition-colors"
                >
                  <FaChevronLeft className="text-xs" />
                </button>
                <span className="px-2 text-xs font-mono font-semibold text-[#14121D]/70">
                  {String(activeIndex + 1).padStart(2, "0")} / {String(totalItems).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={totalItems <= 1}
                  aria-label="Next paper"
                  className="w-8 h-8 rounded-lg border border-[#14121D]/15 hover:bg-[#14121D]/5 flex items-center justify-center text-[#14121D] cursor-pointer disabled:opacity-35 transition-colors"
                >
                  <FaChevronRight className="text-xs" />
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close research folder"
                className="w-8 h-8 rounded-lg border border-[#14121D]/15 hover:bg-[#14121D]/10 flex items-center justify-center text-[#14121D] cursor-pointer transition-colors"
              >
                <FaTimes className="text-sm" />
              </button>
            </div>

            {/* Paper Headline */}
            <div>
              <h2 className="font-serif font-bold text-2xl sm:text-[1.7rem] leading-snug text-[#14121D]">
                {selectedItem.title}
              </h2>
            </div>

            {/* Embedded PDF Preview OR Abstract Document Text */}
            {showPdfPreview && pdfUrl ? (
              <div className="flex-1 min-h-[280px] rounded-xl overflow-hidden border border-[#14121D]/15 bg-[#14121D]/5 flex flex-col">
                <iframe
                  src={pdfUrl}
                  title={`PDF preview of ${selectedItem.title}`}
                  className="w-full flex-1 border-0"
                />
              </div>
            ) : (
              <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
                <h3 className="text-xs font-mono uppercase tracking-widest font-bold text-[#6B4FD6]">
                  Abstract
                </h3>
                <p className="font-sans text-[15px] leading-relaxed text-[#221E30]">
                  {abstractText}
                </p>
              </div>
            )}
          </div>

          {/* Primary Bottom Lilac Action Button matching video (Download PDF / Open Link) */}
          <div className="pt-4 mt-4 border-t border-[#14121D]/10">
            {pdfUrl ? (
              <a
                href={pdfUrl}
                download
                className="w-full py-3 px-5 rounded-full bg-[#9F86FF] hover:bg-[#8A6CF9] text-[#0E0C15] font-sans font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <FaDownload className="text-xs" />
                <span>Download PDF</span>
              </a>
            ) : externalLink ? (
              <a
                href={externalLink}
                target={externalLink.startsWith("http") ? "_blank" : "_self"}
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-full bg-[#9F86FF] hover:bg-[#8A6CF9] text-[#0E0C15] font-sans font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <FaExternalLinkAlt className="text-xs" />
                <span>Open Published Paper</span>
              </a>
            ) : internalPath ? (
              <Link
                href={internalPath}
                className="w-full py-3 px-5 rounded-full bg-[#9F86FF] hover:bg-[#8A6CF9] text-[#0E0C15] font-sans font-bold text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg transition-colors"
              >
                <FaExternalLinkAlt className="text-xs" />
                <span>{selectedItem.ctaText || "View Details"}</span>
              </Link>
            ) : null}
          </div>
        </motion.section>
      </motion.div>
    </motion.div>
  );
}
