import { motion } from "framer-motion";
import { FaInstagram, FaLinkedin, FaEnvelope, FaGithub, FaMapMarkerAlt } from "react-icons/fa";

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/aacgriet/",
    icon: FaInstagram,
    color: "#E1306C",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/aac-griet",
    icon: FaLinkedin,
    color: "#0A66C2",
  },
  {
    label: "GitHub",
    href: "https://github.com/AAC-GRIET",
    icon: FaGithub,
    color: "#B97858",
  },
  {
    label: "Email",
    href: "mailto:aacgriet.org@gmail.com",
    icon: FaEnvelope,
    color: "#719889",
  },
];

export default function GarcyContactFooterBar() {
  return (
    <footer
      style={{
        background: "var(--surface)",
        borderTop: "1px solid var(--garcy-border)",
        padding: "24px",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: 1200, margin: "0 auto" }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: "Space Grotesk, sans-serif", fontWeight: 800, fontSize: 16, color: "var(--cloud-white)", letterSpacing: "-0.01em" }}>
              AAC <span style={{ color: "var(--garcy-accent)" }}>{"// GRIET"}</span>
            </div>
            <div style={{ fontFamily: "IBM Plex Mono, monospace", fontSize: 10, color: "var(--garcy-hud)", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 2 }}>
              Advanced Academic Center &bull; Hyderabad
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {SOCIAL_LINKS.map(({ label, href, icon: Icon, color }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("mailto") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "7px 12px",
                  borderRadius: 10,
                  background: "var(--bg)",
                  border: "1px solid var(--garcy-border)",
                  color: "var(--garcy-hud)",
                  textDecoration: "none",
                  fontFamily: "IBM Plex Mono, monospace",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = color;
                  e.currentTarget.style.color = color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--garcy-border)";
                  e.currentTarget.style.color = "var(--garcy-hud)";
                }}
              >
                <Icon style={{ fontSize: 13 }} />
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>

        <div style={{ height: 1, background: "var(--garcy-border)", marginBottom: 14 }} />

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--garcy-hud)", fontSize: 11, fontFamily: "IBM Plex Mono, monospace" }}>
            <FaMapMarkerAlt style={{ color: "var(--garcy-accent)", fontSize: 11 }} />
            <span>Room 3614, Block 3, GRIET, Hyderabad - 500085</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--garcy-hud)", fontSize: 11, fontFamily: "IBM Plex Mono, monospace" }}>
            <FaEnvelope style={{ color: "var(--garcy-accent)", fontSize: 10 }} />
            <a href="mailto:aacgriet.org@gmail.com" style={{ color: "var(--garcy-hud)", textDecoration: "none" }}>
              aacgriet.org@gmail.com
            </a>
          </div>
          <div style={{ color: "var(--garcy-hud)", fontSize: 10, fontFamily: "IBM Plex Mono, monospace", letterSpacing: "0.1em" }}>
            &copy; {new Date().getFullYear()} AAC GRIET. All rights reserved.
          </div>
        </div>
      </motion.div>
    </footer>
  );
}
