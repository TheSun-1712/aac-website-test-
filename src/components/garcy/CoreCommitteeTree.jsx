import React, { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { buildCoreCommitteeTree } from "@/components/Data/coreCommitteeTree";

const DEFAULT_FALLBACK_IMG = "/images/AAC3.png";

function resolvePortraitUrl(image) {
  if (!image) return DEFAULT_FALLBACK_IMG;
  if (typeof image === "string" && image.startsWith("http")) return image;
  return `https://lh3.googleusercontent.com/d/${image}=w600`;
}

function getExecutiveBadge(designation = "") {
  return /\bvice\b/i.test(designation) ? "VICE PRESIDENT" : "PRESIDENT";
}

function getMemberSubLabel(designation = "") {
  const lower = String(designation).toLowerCase();
  if (lower.includes("assistant coordinator")) return "Assistant Coordinator";
  if (lower.includes("coordinator")) return "Coordinator";
  return designation || "Committee Member";
}

/**
 * Shared uniform-size portrait card across all tiers:
 * Full-bleed face/upper-body portrait with transparent floating text over a soft bottom vignette.
 */
function OrgTreePortraitCard({
  person,
  badgeLabel,
  subLabel,
  accentColor = "var(--aac-primary, #B97858)",
  isExecutive = false,
  onClick,
  getRef,
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      ref={getRef}
      type="button"
      onClick={() => onClick(person)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="org-uniform-card"
      style={{
        width: "var(--tree-card-w, 178px)",
        height: "var(--tree-card-h, 214px)",
        padding: 0,
        borderRadius: 14,
        overflow: "hidden",
        cursor: "pointer",
        textAlign: "left",
        background: "#1B1C18",
        border: hovered
          ? `2px solid ${accentColor}`
          : isExecutive
            ? "1.5px solid var(--aac-primary, #B97858)"
            : "1px solid var(--aac-border, #535448)",
        borderTop: !isExecutive ? `2.5px solid ${accentColor}` : undefined,
        boxShadow: hovered
          ? `0 20px 42px rgba(0, 0, 0, 0.55), 0 0 0 2px ${accentColor}38`
          : "0 12px 28px rgba(0, 0, 0, 0.38)",
        transform: hovered ? "translateY(-4px) scale(1.03)" : "translateY(0) scale(1)",
        transition: "all 0.26s cubic-bezier(0.16, 1, 0.3, 1)",
        position: "relative",
        zIndex: hovered ? 30 : 12,
        flexShrink: 0,
      }}
    >
      <img
        src={resolvePortraitUrl(person.image)}
        alt={person.name}
        referrerPolicy="no-referrer"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "top center",
          display: "block",
          transform: hovered ? "scale(1.05)" : "scale(1)",
          transition: "transform 0.35s ease",
        }}
        onError={(e) => {
          const imgEl = e.currentTarget;
          if (
            person.image &&
            typeof person.image === "string" &&
            !person.image.startsWith("http") &&
            !imgEl.dataset.triedThumb
          ) {
            imgEl.dataset.triedThumb = "1";
            imgEl.src = `https://drive.google.com/thumbnail?id=${person.image}&sz=w600`;
            return;
          }
          imgEl.src = DEFAULT_FALLBACK_IMG;
        }}
      />

      {/* Light edge-only bottom scrim so faces remain unobstructed and text reads cleanly */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to top, rgba(12, 13, 10, 0.84) 0%, rgba(12, 13, 10, 0.34) 30%, transparent 58%)",
          pointerEvents: "none",
        }}
      />

      {badgeLabel && (
        <span
          style={{
            position: "absolute",
            top: 8,
            left: 8,
            padding: "2.5px 8px",
            borderRadius: 999,
            background: "rgba(18, 19, 15, 0.72)",
            backdropFilter: "blur(6px)",
            border: `1px solid ${accentColor}88`,
            color: isExecutive ? "var(--aac-copper-light, #DDAF8D)" : accentColor,
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 8.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {badgeLabel}
        </span>
      )}

      {/* Transparent floating nameplate directly over portrait bottom edge */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "10px 11px",
          background: "transparent",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            fontFamily: "Space Grotesk, sans-serif",
            fontWeight: 700,
            fontSize: 13,
            lineHeight: 1.2,
            color: "#FAF8F2",
            textShadow: "0 1px 6px rgba(0, 0, 0, 0.92)",
          }}
        >
          {person.name}
        </div>
        {subLabel && (
          <div
            style={{
              fontFamily: "IBM Plex Mono, monospace",
              fontSize: 8.5,
              lineHeight: 1.25,
              color: accentColor,
              marginTop: 3,
              fontWeight: 600,
              letterSpacing: "0.03em",
              textShadow: "0 1px 5px rgba(0, 0, 0, 0.95)",
            }}
          >
            {subLabel}
          </div>
        )}
      </div>
    </button>
  );
}

export default function CoreCommitteeTree({ members = [], year, onSelectPerson }) {
  const stageRef = useRef(null);
  const execRefs = useRef([]);
  const generalRefs = useRef([]);
  const headRefs = useRef({});
  const memberRefs = useRef({});

  const [svgData, setSvgData] = useState({ width: 0, height: 0, paths: [], dots: [] });

  const tree = useMemo(() => buildCoreCommitteeTree(members), [members]);

  const computeTreeConnectors = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    if (stageRect.width === 0 || stageRect.height === 0) return;

    const relBox = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        left: r.left - stageRect.left,
        right: r.right - stageRect.left,
        top: r.top - stageRect.top,
        bottom: r.bottom - stageRect.top,
        cx: r.left - stageRect.left + r.width / 2,
        cy: r.top - stageRect.top + r.height / 2,
        width: r.width,
        height: r.height,
      };
    };

    const paths = [];
    const dots = [];

    const execBoxes = tree.executives
      .map((_, i) => relBox(execRefs.current[i]))
      .filter(Boolean);

    const headEntries = tree.domains
      .map((dom) => ({
        domain: dom,
        box: relBox(headRefs.current[dom.key]),
      }))
      .filter((entry) => Boolean(entry.box));

    let trunkX = stageRect.width / 2;
    let trunkStartY = 0;

    // Tier 1: Executive bridge & central trunk
    if (execBoxes.length >= 2) {
      const first = execBoxes[0];
      const last = execBoxes[execBoxes.length - 1];
      const bridgeY = (first.cy + last.cy) / 2;
      if (Math.abs(first.top - last.top) < 24) {
        paths.push({
          d: `M ${first.right.toFixed(1)} ${bridgeY.toFixed(1)} L ${last.left.toFixed(1)} ${bridgeY.toFixed(1)}`,
          stroke: "var(--aac-primary, #B97858)",
          width: 2,
          opacity: 0.85,
        });
        trunkX = (first.right + last.left) / 2;
        trunkStartY = bridgeY;
      } else {
        trunkX = first.cx;
        trunkStartY = first.bottom;
      }
      dots.push({ x: trunkX, y: trunkStartY, color: "var(--aac-copper-light, #DDAF8D)", r: 3.5 });
    } else if (execBoxes.length === 1) {
      trunkX = execBoxes[0].cx;
      trunkStartY = execBoxes[0].bottom;
      dots.push({ x: trunkX, y: trunkStartY, color: "var(--aac-copper-light, #DDAF8D)", r: 3.5 });
    }

    // Tier 2: Horizontal distribution bus directly to Domain Heads when Heads share a row
    if (headEntries.length > 0 && execBoxes.length > 0) {
      const firstRowTop = headEntries[0].box.top;
      const singleRowHeads = headEntries.every((e) => Math.abs(e.box.top - firstRowTop) < 30);

      if (singleRowHeads) {
        const busY = firstRowTop - 26;
        const minX = Math.min(trunkX, ...headEntries.map((e) => e.box.cx));
        const maxX = Math.max(trunkX, ...headEntries.map((e) => e.box.cx));

        if (busY > trunkStartY + 4) {
          paths.push({
            d: `M ${trunkX.toFixed(1)} ${trunkStartY.toFixed(1)} L ${trunkX.toFixed(1)} ${busY.toFixed(1)}`,
            stroke: "var(--aac-primary, #B97858)",
            width: 2,
            opacity: 0.85,
          });
          dots.push({ x: trunkX, y: busY, color: "var(--aac-copper-light, #DDAF8D)", r: 3.5 });
        }

        paths.push({
          d: `M ${minX.toFixed(1)} ${busY.toFixed(1)} L ${maxX.toFixed(1)} ${busY.toFixed(1)}`,
          stroke: "var(--aac-primary, #B97858)",
          width: 2,
          opacity: 0.72,
        });

        headEntries.forEach(({ domain, box }) => {
          paths.push({
            d: `M ${box.cx.toFixed(1)} ${busY.toFixed(1)} L ${box.cx.toFixed(1)} ${box.top.toFixed(1)}`,
            stroke: domain.accent,
            width: 1.85,
            opacity: 0.85,
          });
          dots.push({ x: box.cx, y: busY, color: domain.accent, r: 3 });
          dots.push({ x: box.cx, y: box.top, color: domain.accent, r: 3 });
        });
      }
    }

    // Tier 3+: Vertical comb spine connecting each Domain Head to its Coordinator members
    tree.domains.forEach((domain) => {
      const headBox = relBox(headRefs.current[domain.key]);
      const mBoxes = domain.members
        .map((_, idx) => relBox(memberRefs.current[`${domain.key}:${idx}`]))
        .filter(Boolean);

      if (mBoxes.length === 0) return;

      const spineX = Math.max(4, mBoxes[0].left - 12);
      const lastMember = mBoxes[mBoxes.length - 1];

      if (headBox) {
        const elbowY = headBox.bottom + 14;
        paths.push({
          d: `M ${headBox.cx.toFixed(1)} ${headBox.bottom.toFixed(1)} L ${headBox.cx.toFixed(1)} ${elbowY.toFixed(1)} L ${spineX.toFixed(1)} ${elbowY.toFixed(1)} L ${spineX.toFixed(1)} ${lastMember.cy.toFixed(1)}`,
          stroke: domain.accent,
          width: 1.75,
          opacity: 0.78,
        });
        dots.push({ x: headBox.cx, y: headBox.bottom, color: domain.accent, r: 3 });
      } else {
        paths.push({
          d: `M ${spineX.toFixed(1)} ${mBoxes[0].cy.toFixed(1)} L ${spineX.toFixed(1)} ${lastMember.cy.toFixed(1)}`,
          stroke: domain.accent,
          width: 1.75,
          opacity: 0.78,
        });
      }

      mBoxes.forEach((mBox) => {
        paths.push({
          d: `M ${spineX.toFixed(1)} ${mBox.cy.toFixed(1)} L ${mBox.left.toFixed(1)} ${mBox.cy.toFixed(1)}`,
          stroke: domain.accent,
          width: 1.75,
          opacity: 0.78,
        });
        dots.push({ x: mBox.left, y: mBox.cy, color: domain.accent, r: 2.8 });
      });
    });

    setSvgData({
      width: stageRect.width,
      height: stageRect.height,
      paths,
      dots,
    });
  }, [tree]);

  useEffect(() => {
    const raf = requestAnimationFrame(computeTreeConnectors);
    const t1 = setTimeout(computeTreeConnectors, 120);
    const t2 = setTimeout(computeTreeConnectors, 420);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => computeTreeConnectors())
        : null;
    if (observer && stageRef.current) {
      observer.observe(stageRef.current);
    }
    window.addEventListener("resize", computeTreeConnectors);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", computeTreeConnectors);
    };
  }, [computeTreeConnectors, year]);

  if (members.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "80px 0",
          color: "var(--garcy-hud)",
          fontFamily: "IBM Plex Mono, monospace",
          fontSize: 12,
        }}
      >
        No members found for {year}.
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className="org-tree-stage"
      style={{
        position: "relative",
        width: "100%",
        maxWidth: 1220,
        margin: "0 auto",
        paddingTop: 12,
        paddingBottom: 48,
      }}
    >
      {/* Dynamic SVG Org Tree Connector Overlay */}
      {svgData.width > 0 && svgData.paths.length > 0 && (
        <svg
          width={svgData.width}
          height={svgData.height}
          viewBox={`0 0 ${svgData.width} ${svgData.height}`}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 5,
          }}
        >
          {svgData.paths.map((p, idx) => (
            <path
              key={idx}
              d={p.d}
              fill="none"
              stroke={p.stroke}
              strokeWidth={p.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ opacity: p.opacity }}
            />
          ))}
          {svgData.dots.map((dot, idx) => (
            <circle
              key={`dot-${idx}`}
              cx={dot.x}
              cy={dot.y}
              r={dot.r}
              fill={dot.color}
            />
          ))}
        </svg>
      )}

      {/* TIER 1: PRESIDENT & VICE PRESIDENT */}
      {tree.executives.length > 0 && (
        <div className="org-exec-row" style={{ position: "relative", zIndex: 10 }}>
          {tree.executives.map((person, idx) => (
            <OrgTreePortraitCard
              key={person.id || person.name || idx}
              person={person}
              badgeLabel={getExecutiveBadge(person.designation)}
              isExecutive
              accentColor="var(--aac-copper-light, #DDAF8D)"
              onClick={onSelectPerson}
              getRef={(el) => {
                execRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      )}

      {/* TIER 2 & 3: DOMAIN HEADS ROW + VERTICAL DOMAIN BRANCHES */}
      {tree.domains.length > 0 && (
        <div
          className="org-domains-grid"
          style={{
            position: "relative",
            zIndex: 10,
            marginTop: 52,
            "--domain-cols": tree.domains.length,
          }}
        >
          {tree.domains.map((domain) => (
            <div key={domain.key} className="org-domain-col">
              {/* Row 2 Anchor: Domain Head Card */}
              <div className="org-head-slot">
                {domain.head ? (
                  <OrgTreePortraitCard
                    person={domain.head}
                    badgeLabel="HEAD"
                    subLabel={domain.label}
                    accentColor={domain.accent}
                    onClick={onSelectPerson}
                    getRef={(el) => {
                      headRefs.current[domain.key] = el;
                    }}
                  />
                ) : (
                  <div
                    ref={(el) => {
                      headRefs.current[domain.key] = el;
                    }}
                    style={{
                      width: "var(--tree-card-w, 178px)",
                      padding: "14px 12px",
                      borderRadius: 12,
                      border: `1px dashed ${domain.accent}88`,
                      background: "var(--aac-bg-elevated, #2D2E28)",
                      textAlign: "center",
                      fontFamily: "IBM Plex Mono, monospace",
                      fontSize: 10,
                      color: domain.accent,
                    }}
                  >
                    {domain.label}
                  </div>
                )}
              </div>

              {/* Row 3+: Uniform Portrait Cards for Domain Coordinators */}
              {domain.members.length > 0 && (
                <div className="org-members-branch">
                  {domain.members.map((member, mIdx) => (
                    <OrgTreePortraitCard
                      key={member.id || member.name || mIdx}
                      person={member}
                      subLabel={getMemberSubLabel(member.designation)}
                      accentColor={domain.accent}
                      onClick={onSelectPerson}
                      getRef={(el) => {
                        memberRefs.current[`${domain.key}:${mIdx}`] = el;
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* GENERAL ASSISTANT COORDINATORS (rendered cleanly below Domain branches, never above Heads) */}
      {tree.generalMembers.length > 0 && (
        <div
          style={{
            position: "relative",
            zIndex: 10,
            display: "flex",
            justifyContent: "center",
            gap: 18,
            flexWrap: "wrap",
            marginTop: 40,
            paddingTop: 28,
            borderTop: "1px dashed rgba(185, 120, 88, 0.32)",
          }}
        >
          {tree.generalMembers.map((person, idx) => (
            <OrgTreePortraitCard
              key={person.id || person.name || idx}
              person={person}
              subLabel="Assistant Coordinator"
              accentColor="var(--aac-copper-light, #DDAF8D)"
              onClick={onSelectPerson}
              getRef={(el) => {
                generalRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      )}

      <style>{`
        .org-tree-stage {
          --tree-card-w: 178px;
          --tree-card-h: 214px;
        }

        .org-exec-row {
          display: flex;
          justify-content: center;
          align-items: stretch;
          gap: 56px;
          flex-wrap: wrap;
        }

        .org-domains-grid {
          display: grid;
          grid-template-columns: repeat(var(--domain-cols, 4), minmax(0, 1fr));
          gap: 18px;
          align-items: start;
        }

        .org-domain-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 0;
        }

        .org-head-slot {
          width: 100%;
          display: flex;
          justify-content: center;
        }

        .org-members-branch {
          width: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          margin-top: 28px;
          padding-left: 18px;
        }

        @media (max-width: 1360px) and (min-width: 1121px) {
          .org-tree-stage {
            --tree-card-w: 156px;
            --tree-card-h: 192px;
          }
          .org-domains-grid {
            gap: 12px;
          }
        }

        @media (max-width: 1120px) {
          .org-domains-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            row-gap: 40px;
            column-gap: 24px;
          }
        }

        @media (max-width: 640px) {
          .org-exec-row {
            gap: 20px;
          }
          .org-domains-grid {
            grid-template-columns: 1fr;
            row-gap: 32px;
          }
          .org-members-branch {
            max-width: 240px;
            margin-left: auto;
            margin-right: auto;
          }
        }
      `}</style>
    </div>
  );
}
