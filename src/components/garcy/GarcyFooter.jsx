import Link from "next/link";
import Image from "next/image";
import { FaArrowUp } from "react-icons/fa";

export default function GarcyFooter() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const directoryGroups = [
    {
      heading: "Explore",
      links: [
        { label: "Projects", href: "/projects" },
        { label: "Research", href: "/Research" },
        { label: "Events", href: "/Events" },
        { label: "News", href: "/News" },
      ],
    },
    {
      heading: "Scholarship",
      links: [
        { label: "Patents", href: "/Patents" },
        { label: "Publications", href: "/Publications" },
        { label: "Books", href: "/Books" },
        { label: "Startups", href: "/Startups" },
      ],
    },
    {
      heading: "Community",
      links: [
        { label: "Achievements", href: "/Achievements" },
        { label: "Administration", href: "/Administration" },
        { label: "Alumni", href: "/Alumni" },
        { label: "About AAC", href: "/About" },
      ],
    },
  ];

  const triadDots = ["var(--aac-primary)", "var(--aac-teal)", "var(--aac-burgundy)"];

  return (
    <footer
      className="relative pt-16 pb-10 px-4 sm:px-6 border-t"
      style={{
        background: "var(--aac-bg-elevated)",
        color: "var(--aac-text-secondary)",
        borderColor: "var(--aac-border)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b"
          style={{ borderColor: "var(--aac-border)" }}
        >
          {/* Brand & Contact */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="relative w-7 h-7 rounded-lg flex items-center justify-center p-1"
                style={{
                  background: "var(--aac-surface)",
                  border: "1px solid var(--aac-border)",
                }}
              >
                <Image
                  src="/images/AAC3.png"
                  alt="AAC Logo"
                  width={22}
                  height={22}
                  className="object-contain"
                />
              </div>
              <span
                className="text-xl font-extrabold tracking-tight font-sans uppercase"
                style={{ color: "var(--aac-text-primary)" }}
              >
                AAC{" "}
                <span
                  className="font-bold text-sm font-mono"
                  style={{ color: "var(--aac-primary)" }}
                >
                  GRIET
                </span>
              </span>
            </div>

            <p
              className="text-sm font-medium leading-relaxed max-w-sm mb-5 font-sans"
              style={{ color: "var(--aac-text-secondary)" }}
            >
              Advanced Academic Center at Gokaraju Rangaraju Institute of Engineering and Technology — an interdisciplinary hub for student research, robotics, and patentable engineering.
            </p>

            <div className="text-xs font-mono font-semibold space-y-1.5" style={{ color: "var(--aac-text-secondary)" }}>
              <div>Room 3614, Block 3, GRIET Campus, Hyderabad 500090</div>
              <div>
                Email:{" "}
                <a
                  href="mailto:aacgriet.org@gmail.com"
                  className="hover:underline font-bold"
                  style={{ color: "var(--aac-primary)" }}
                >
                  aacgriet.org@gmail.com
                </a>
              </div>
              <div>
                Instagram:{" "}
                <a
                  href="https://instagram.com/aac_grietofficial?igshid=YmMyMTA2M2Y="
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-bold"
                  style={{ color: "var(--aac-teal)" }}
                >
                  @aac_grietofficial
                </a>
              </div>
            </div>
          </div>

          {/* Directory Columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {directoryGroups.map((group, gIdx) => (
              <div key={group.heading}>
                <div
                  className="text-xs font-mono uppercase tracking-widest mb-3 font-bold flex items-center gap-2"
                  style={{ color: "var(--aac-text-primary)" }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: triadDots[gIdx % triadDots.length] }}
                  />
                  <span>{group.heading}</span>
                </div>
                <div className="flex flex-col gap-2 text-xs font-mono font-semibold">
                  {group.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="transition-colors truncate hover:underline"
                      style={{ color: "var(--aac-text-secondary)" }}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs font-mono font-semibold gap-4"
          style={{ color: "var(--aac-text-secondary)" }}
        >
          <div>
            &copy; {new Date().getFullYear()} Advanced Academic Center (AAC), GRIET.
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all uppercase text-xs font-bold border font-mono cursor-pointer hover:opacity-90"
            style={{
              background: "var(--aac-primary)",
              color: "var(--aac-primary-contrast)",
              borderColor: "var(--aac-primary)",
            }}
          >
            <span>Return To Top</span>
            <FaArrowUp className="text-xs" />
          </button>
        </div>
      </div>
    </footer>
  );
}
