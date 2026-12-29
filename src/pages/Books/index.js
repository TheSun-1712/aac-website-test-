import { useState, useMemo } from "react";
import Head from "next/head";
import Image from "next/image";
import BackgroundVideo from "@/components/BackgroundVideo";
import GarcyNavbar from "@/components/garcy/GarcyNavbar";
import GarcyFooter from "@/components/garcy/GarcyFooter";
import GarcyCommandPalette from "@/components/garcy/GarcyCommandPalette";
import GarcyCaseStudies from "@/components/garcy/GarcyCaseStudies";
import { useDatabase } from "@/hooks/useDatabase";
import booksData from "@/components/Data/booksData";
import {
  FaBook,
  FaSearch,
  FaCalendarAlt,
  FaUserGraduate,
  FaExternalLinkAlt,
  FaTimes,
} from "react-icons/fa";

export default function BooksPage() {
  const { data: dbBooks } = useDatabase("books");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [caseStudiesOpen, setCaseStudiesOpen] = useState(false);

  const displayBooks = dbBooks && dbBooks.length > 0 ? dbBooks : booksData;

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(displayBooks.map((b) => b.category).filter(Boolean))
    );
    return [{ id: "all", label: "All Treatises" }, ...cats.map((c) => ({ id: c, label: c }))];
  }, [displayBooks]);

  const filteredBooks = displayBooks.filter((book) => {
    const titleMatch = (book.title || "").toLowerCase().includes(searchTerm.toLowerCase());
    const authorMatch = (Array.isArray(book.authors) ? book.authors.join(" ") : String(book.authors || ""))
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const categoryMatch = selectedCategory === "all" || book.category === selectedCategory;
    return (titleMatch || authorMatch) && categoryMatch;
  });

  return (
    <>
      <Head>
        <title>TECHNICAL BOOKS &amp; TREATISES // AAC GRIET</title>
        <meta
          name="description"
          content="Student-authored technical books, programming treatises, and engineering guides published at Advanced Academic Center, GRIET."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <BackgroundVideo />

      {/* Ambient Dither & Dynamic Spotlight */}
      <div className="reel-dither" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      {/* Main Stage Canvas */}
      <main
        className="stage events-page relative overflow-hidden min-h-screen pb-20"
        style={{ background: "var(--aac-bg)", color: "var(--aac-text-primary)" }}
      >
        
        {/* Floating Header */}
        <GarcyNavbar
          onOpenSearch={() => setSearchOpen(true)}
          onOpenCaseStudies={() => setCaseStudiesOpen(true)}
        />

        {/* Hero Section */}
        <section className="pt-28 sm:pt-32 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-mono text-xs font-bold tracking-wide uppercase mb-4 shadow-sm"
              style={{
                background: "var(--aac-primary)",
                color: "var(--aac-primary-contrast)",
              }}
            >
              <FaBook className="text-xs" />
              <span>Authored Literature &bull; AAC Press</span>
            </div>

            <h1
              className="font-extrabold text-4xl sm:text-6xl tracking-tighter leading-tight mb-4 uppercase font-sans"
              style={{ color: "var(--aac-text-primary)" }}
            >
              Books &amp; <br />
              <span
                className="italic font-serif font-normal lowercase tracking-normal text-3xl sm:text-5xl"
                style={{ color: "var(--aac-teal)" }}
              >
                treatises
              </span>{" "}
              Archived.
            </h1>

            <p
              className="text-sm sm:text-base leading-relaxed font-sans font-medium"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Technical treatises, programming guides, and engineering deep-dives documented and published by AAC student researchers.
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-10 garcy-glass-header p-3">
            <div className="relative w-full sm:w-80">
              <FaSearch
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs"
                style={{ color: "var(--aac-text-secondary)" }}
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by book title or author..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border text-xs sm:text-sm font-mono font-medium focus:outline-none"
                style={{
                  background: "var(--aac-surface)",
                  borderColor: "var(--aac-border)",
                  color: "var(--aac-text-primary)",
                }}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className="px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider font-bold transition-all whitespace-nowrap cursor-pointer border"
                  style={
                    selectedCategory === cat.id
                      ? {
                          background: "var(--aac-primary)",
                          borderColor: "var(--aac-primary)",
                          color: "var(--aac-primary-contrast)",
                        }
                      : {
                          background: "var(--aac-surface)",
                          borderColor: "var(--aac-border)",
                          color: "var(--aac-text-secondary)",
                        }
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Books Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book, idx) => {
              const triadTones = [
                "var(--aac-primary)",
                "var(--aac-teal)",
                "var(--aac-burgundy)",
              ];
              const tone = triadTones[idx % triadTones.length];
              return (
                <div
                  key={book.id}
                  onClick={() => setSelectedBook(book)}
                  className="aac-emboss-card rounded-2xl garcy-book-tilt p-6 flex flex-col justify-between transition-all duration-300 group hover:-translate-y-1.5 cursor-pointer"
                  style={{
                    background: `color-mix(in srgb, ${tone} 13%, var(--aac-surface))`,
                    border: `1px solid color-mix(in srgb, ${tone} 36%, var(--aac-border))`,
                    borderTop: `3px solid ${tone}`,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase mb-4">
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: tone,
                          color: "var(--aac-primary-contrast)",
                        }}
                      >
                        {book.category}
                      </span>
                      <span
                        className="font-mono text-xs font-bold flex items-center gap-1"
                        style={{ color: "var(--aac-text-secondary)" }}
                      >
                        <FaCalendarAlt className="text-xs" style={{ color: tone }} />
                        <span>{book.year}</span>
                      </span>
                    </div>

                    {/* Book Cover Image */}
                    {book.cover && (
                      <div
                        className="w-full h-48 rounded-xl overflow-hidden mb-5 border flex items-center justify-center relative"
                        style={{
                          background: "var(--aac-bg-elevated)",
                          borderColor: `color-mix(in srgb, ${tone} 30%, var(--aac-border))`,
                        }}
                      >
                        <img
                          src={book.cover}
                          alt={book.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      </div>
                    )}

                    <h2
                      className="text-lg font-extrabold mb-2 font-sans transition-colors leading-snug"
                      style={{ color: "var(--aac-text-primary)" }}
                    >
                      {book.title}
                    </h2>

                    <p
                      className="text-sm font-medium leading-relaxed font-sans line-clamp-3 mb-6"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {book.description}
                    </p>
                  </div>

                  <div
                    className="pt-4 flex items-center justify-between gap-3 text-xs font-mono"
                    style={{ borderTop: `1px solid color-mix(in srgb, ${tone} 26%, var(--aac-border))` }}
                  >
                    <span
                      className="truncate text-xs font-bold"
                      style={{ color: tone }}
                      title={Array.isArray(book.authors) ? book.authors.join(", ") : book.authors}
                    >
                      {Array.isArray(book.authors)
                        ? book.authors.join(", ")
                        : book.authors || "AAC Authors"}
                    </span>

                    <span
                      className="shrink-0 px-3 py-1 rounded-full flex items-center gap-1 uppercase font-bold text-xs"
                      style={{
                        background: tone,
                        color: "var(--aac-primary-contrast)",
                      }}
                    >
                      <span>Read More</span>
                      <span>&rarr;</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredBooks.length === 0 && (
            <div className="text-center py-16 font-mono text-sm font-semibold" style={{ color: "var(--aac-text-secondary)" }}>
              No books found matching your filter criteria.
            </div>
          )}
        </section>

        {/* Book Details Modal */}
        {selectedBook && (
          <div
            className="fixed inset-0 z-[160] backdrop-blur-2xl flex items-center justify-center p-4 overflow-y-auto"
            style={{ background: "var(--aac-overlay)" }}
            onClick={() => setSelectedBook(null)}
          >
            <div
              className="aac-emboss-card rounded-2xl max-w-2xl w-full p-6 sm:p-8 text-left relative my-8"
              style={{
                background: "var(--aac-surface)",
                border: "1px solid color-mix(in srgb, var(--aac-primary) 55%, var(--aac-border))",
                boxShadow: "0 0 60px color-mix(in srgb, var(--aac-primary) 28%, transparent)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="flex items-center justify-between text-xs font-mono uppercase mb-5 font-bold"
                style={{ color: "var(--aac-primary)" }}
              >
                <span>{selectedBook.category} {"// BOOK TREATISE"}</span>
                <button
                  type="button"
                  onClick={() => setSelectedBook(null)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors border cursor-pointer"
                  style={{
                    background: "var(--aac-bg-elevated)",
                    borderColor: "var(--aac-border)",
                    color: "var(--aac-text-secondary)",
                  }}
                  aria-label="Close"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 mb-6">
                {selectedBook.cover && (
                  <div
                    className="w-full sm:w-44 h-56 rounded-xl overflow-hidden border flex-shrink-0"
                    style={{
                      background: "var(--aac-bg-elevated)",
                      borderColor: "var(--aac-border)",
                    }}
                  >
                    <img
                      src={selectedBook.cover}
                      alt={selectedBook.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h3
                    className="text-2xl font-extrabold font-sans mb-2"
                    style={{ color: "var(--aac-text-primary)" }}
                  >
                    {selectedBook.title}
                  </h3>
                  <div
                    className="text-xs font-mono font-bold mb-4"
                    style={{ color: "var(--aac-teal)" }}
                  >
                    Published: {selectedBook.year} &bull; {selectedBook.category}
                  </div>
                  <div
                    className="text-xs font-mono uppercase font-bold mb-2"
                    style={{ color: "var(--aac-text-secondary)" }}
                  >
                    Authors:
                  </div>
                  <div className="space-y-1.5 text-sm font-medium font-sans" style={{ color: "var(--aac-text-primary)" }}>
                    {Array.isArray(selectedBook.authors) ? (
                      selectedBook.authors.map((a, i) => (
                        <div key={i} className="text-sm leading-relaxed" style={{ color: "var(--aac-text-secondary)" }}>
                          &bull; {a}
                        </div>
                      ))
                    ) : (
                      <div>{selectedBook.authors}</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4" style={{ borderTop: "1px solid var(--aac-border)" }}>
                <div
                  className="text-xs font-mono uppercase tracking-wider mb-2 font-bold"
                  style={{ color: "var(--aac-primary)" }}
                >
                  Treatise Overview:
                </div>
                <p
                  className="text-sm font-medium leading-relaxed font-sans"
                  style={{ color: "var(--aac-text-secondary)" }}
                >
                  {selectedBook.description}
                </p>
              </div>
            </div>
          </div>
        )}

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
