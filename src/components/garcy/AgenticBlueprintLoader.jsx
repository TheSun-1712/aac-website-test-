import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { getBlueprintForPath } from "./blueprintRoutes";

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const mix = (a, b, t) => a + (b - a) * t;

/**
 * Centered Linux terminal window anchored INSIDE the middle of a completed drawn wireframe box.
 * Uses a bold, highly legible monospace font and starts typing only after the pointer finishes drawing that section.
 */
function EmbeddedLinuxTerminal({ id, cmd, output, typingElapsedMs }) {
  if (typingElapsedMs < 0) return null;

  const isCompactBar = id === "navbar" || id === "filters" || id === "header";
  const typeDuration = 190;
  const charCount = Math.min(
    cmd.length,
    Math.floor(clamp(typingElapsedMs / typeDuration, 0, 1) * cmd.length)
  );
  const typedCmd = cmd.slice(0, charCount);
  const showOutput = typingElapsedMs >= typeDuration + 35;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-2 sm:p-4 select-none">
      <div
        className={`${
          isCompactBar
            ? "px-3.5 py-1.5 rounded-lg flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 max-w-[94%]"
            : "px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded-xl flex flex-col gap-1.5 max-w-[92%]"
        } border font-mono shadow-2xl backdrop-blur-md`}
        style={{
          background: "rgba(7, 6, 11, 0.94)",
          borderColor: showOutput ? "#2C243D" : "#C8A2FF",
          boxShadow: "0 14px 36px rgba(0, 0, 0, 0.78)",
        }}
      >
        <div
          className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0 ${
            isCompactBar ? "text-xs sm:text-sm" : "text-sm sm:text-base"
          } font-bold leading-snug`}
        >
          <span className="shrink-0" style={{ color: "#D8B4FE" }}>
            user@aac:~$
          </span>
          <span className="break-words min-w-0" style={{ color: "#F5F2FB" }}>
            {typedCmd}
            {!showOutput && (
              <span
                className="inline-block w-2 h-4 align-middle ml-1"
                style={{ background: "#C8A2FF" }}
              />
            )}
          </span>
        </div>

        {showOutput && (
          <div
            className={`${
              isCompactBar ? "text-xs sm:text-[13px]" : "text-xs sm:text-sm"
            } font-semibold break-words leading-snug`}
            style={{ color: "#B7AFCC" }}
          >
            <span className="font-bold mr-1.5" style={{ color: "#A78BFA" }}>
              [ok]
            </span>
            {output}
          </div>
        )}
      </div>
    </div>
  );
}

/** Realistic architectural internals matching the actual destination page sections (Black & Lilac palette) */
function RealisticSectionSkeleton({ id }) {
  switch (id) {
    case "navbar":
      return (
        <div className="flex-1 flex flex-col justify-between gap-1 px-3 py-1.5 min-h-0">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {["w-14", "w-14", "w-12", "w-12"].map((w, idx) => (
                <span key={idx} className={`h-2.5 ${w} rounded bg-[#2C243D]`} />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md border border-[#C8A2FF]/50 bg-[#1B1626]" />
              <span className="h-3 w-10 rounded bg-[#F5F2FB]/35" />
            </div>
            <div className="flex items-center gap-2">
              <span className="h-5 w-20 rounded-md bg-[#C8A2FF]/25 border border-[#C8A2FF]/55" />
              <span className="h-5 w-20 rounded-md bg-[#1B1626] border border-[#2C243D]" />
              <span className="h-5 w-14 rounded-md bg-[#1B1626] border border-[#2C243D]" />
              <span className="w-6 h-5 rounded-md bg-[#1B1626] border border-[#2C243D]" />
            </div>
          </div>
        </div>
      );

    case "rail":
    case "sidebar":
      return (
        <div className="flex-1 p-3 flex flex-col gap-2.5 min-h-0 overflow-hidden">
          <div className="h-7 w-full rounded-lg bg-[#08070B] border border-[#2C243D] px-2 flex items-center">
            <span className="h-2 w-2/5 rounded bg-[#2C243D]" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[1, 2, 3, 4].map((c) => (
              <span
                key={c}
                className="h-5 rounded-md border"
                style={{
                  background: c === 1 ? "rgba(200, 162, 255, 0.16)" : "#1B1626",
                  borderColor: c === 1 ? "#C8A2FF" : "#2C243D",
                }}
              />
            ))}
          </div>
          <div className="flex-1 flex flex-col gap-2 overflow-hidden pt-1">
            {[1, 2, 3, 4, 5, 6, 7].map((row) => (
              <div
                key={row}
                className="p-2 rounded-lg border flex flex-col gap-1.5 shrink-0"
                style={{
                  background: row === 1 ? "rgba(200, 162, 255, 0.12)" : "#08070B",
                  borderColor: row === 1 ? "#C8A2FF" : "#1F1A2B",
                }}
              >
                <span className="h-2 w-4/5 rounded bg-[#A89EC2]/45" />
                <span className="h-1.5 w-1/2 rounded bg-[#2C243D]" />
              </div>
            ))}
          </div>
        </div>
      );

    case "horizon":
      return (
        <div className="flex-1 px-5 py-2.5 flex flex-col items-center justify-between min-h-0">
          <div className="w-full flex items-center justify-between">
            <span className="h-2.5 w-36 rounded bg-[#2C243D]" />
            <span className="h-4 w-24 rounded-full border border-[#2C243D] bg-[#1B1626]" />
          </div>
          <div className="flex items-center gap-5">
            <div className="w-28 h-12 rounded-xl border border-[#C8A2FF]/50 bg-[#08070B] flex items-center justify-center">
              <span className="font-mono text-sm font-bold tracking-widest text-[#A89EC2]">AAC</span>
            </div>
            <span className="w-[2px] h-10 bg-[#2C243D]" />
            <div className="h-10 w-44 sm:w-56 rounded-lg bg-[#1B1626] border border-[#2C243D]" />
          </div>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5, 6].map((p) => (
              <span
                key={p}
                className="h-5 w-14 rounded-full border"
                style={{
                  background: p === 1 ? "rgba(200, 162, 255, 0.2)" : "#1B1626",
                  borderColor: p === 1 ? "#C8A2FF" : "#2C243D",
                }}
              />
            ))}
          </div>
        </div>
      );

    case "road":
      return (
        <div
          className="w-full h-full px-6 py-3 relative overflow-hidden grid"
          style={{ perspective: "1100px" }}
        >
          {/* Center road spine */}
          <div className="pointer-events-none absolute inset-y-2 left-1/2 -translate-x-1/2 w-[2px] border-l border-dashed border-[#2C243D]" />
          <div
            className="w-full h-full grid grid-cols-3 grid-rows-2 gap-4"
            style={{ transform: "rotateX(10deg)" }}
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-[#2C243D] bg-[#08070B] overflow-hidden flex flex-col justify-between min-h-[110px]"
              >
                <div className="flex-1 bg-[#100D17] border-b border-[#1F1A2B] p-2 flex items-start justify-between">
                  <span className="h-4 w-16 rounded-full bg-[#2C243D]" />
                  <span className="h-4 w-10 rounded bg-[#1B1626]" />
                </div>
                <div className="p-2.5 space-y-1.5 shrink-0">
                  <span className="block h-2.5 w-4/5 rounded bg-[#A89EC2]/45" />
                  <span className="block h-2 w-full rounded bg-[#2C243D]" />
                  <div className="pt-1 flex justify-between border-t border-[#1F1A2B]">
                    <span className="h-2 w-16 rounded bg-[#C8A2FF]/50" />
                    <span className="h-2 w-10 rounded bg-[#2C243D]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "filters":
    case "header":
      return (
        <div className="flex-1 px-4 flex flex-wrap items-center justify-center gap-2.5 min-h-0">
          <div className="h-7 w-64 rounded-xl bg-[#08070B] border border-[#2C243D]" />
          {[1, 2, 3, 4, 5, 6].map((b) => (
            <span
              key={b}
              className="h-7 w-20 rounded-lg border"
              style={{
                background: b === 1 ? "rgba(200, 162, 255, 0.2)" : "#1B1626",
                borderColor: b === 1 ? "#C8A2FF" : "#2C243D",
              }}
            />
          ))}
        </div>
      );

    case "dome":
      return (
        <div className="w-full h-full px-6 py-4 relative flex flex-col justify-between">
          <div className="flex-1 grid grid-cols-3 grid-rows-3 gap-4">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="rounded-2xl border border-[#2C243D] bg-[#08070B] p-3 flex flex-col justify-between"
                style={{
                  transform:
                    i % 3 === 0 ? "rotateY(6deg)" : i % 3 === 2 ? "rotateY(-6deg)" : "scale(1.02)",
                }}
              >
                <span className="flex-1 w-full rounded-lg bg-[#100D17] border border-[#1F1A2B]" />
                <div className="flex items-center justify-between gap-2 pt-1.5 shrink-0">
                  <span className="h-2.5 w-24 rounded bg-[#A89EC2]/45" />
                  <span className="h-4 w-14 rounded-full bg-[#2C243D]" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2 shrink-0">
            <span className="h-7 w-20 rounded-full border border-[#2C243D] bg-[#1B1626]" />
            <span className="h-7 w-20 rounded-full border border-[#C8A2FF] bg-[#C8A2FF]/20" />
          </div>
        </div>
      );

    case "book":
      return (
        <div className="w-full h-full px-8 py-4 grid">
          <div className="w-full h-full grid grid-cols-[1fr_18px_1fr] rounded-2xl border border-[#3E3357] overflow-hidden bg-[#08070B]">
            {/* Left Page: Media showcase + 4 gallery thumbs */}
            <div className="p-4 flex flex-col justify-between gap-3 bg-[#100D17]">
              <div className="flex-1 rounded-xl border border-dashed border-[#3E3357] bg-[#08070B] flex items-center justify-between px-3">
                <span className="w-8 h-8 rounded-full border border-[#3E3357] bg-[#1B1626]" />
                <span className="w-20 h-20 rounded-xl border border-[#2C243D] bg-[#1B1626]" />
                <span className="w-8 h-8 rounded-full border border-[#3E3357] bg-[#1B1626]" />
              </div>
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4].map((t) => (
                  <span
                    key={t}
                    className="w-12 h-8 rounded-md border"
                    style={{
                      borderColor: t === 1 ? "#C8A2FF" : "#3E3357",
                      background: t === 1 ? "rgba(200, 162, 255, 0.16)" : "#08070B",
                    }}
                  />
                ))}
              </div>
            </div>
            {/* Spine */}
            <div className="bg-[#050408] border-x border-[#3E3357]" />
            {/* Right Page: Folio story & dropcap */}
            <div className="p-5 flex flex-col justify-between bg-[#100D17]">
              <div className="space-y-2 border-b border-[#2C243D] pb-3">
                <span className="block h-5 w-3/4 rounded bg-[#F5F2FB]/35" />
                <span className="block h-2.5 w-1/2 rounded bg-[#C8A2FF]/55" />
              </div>
              <div className="space-y-2.5 my-auto">
                <div className="flex items-start gap-2.5">
                  <span className="w-8 h-8 rounded bg-[#3E3357] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <span className="block h-2 w-full rounded bg-[#3E3357]" />
                    <span className="block h-2 w-5/6 rounded bg-[#3E3357]" />
                  </div>
                </div>
                <span className="block h-2 w-full rounded bg-[#2C243D]" />
                <span className="block h-2 w-11/12 rounded bg-[#2C243D]" />
                <span className="block h-2 w-4/5 rounded bg-[#2C243D]" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#2C243D]">
                <span className="h-6 w-20 rounded-lg bg-[#1B1626] border border-[#2C243D]" />
                <span className="h-3 w-12 rounded bg-[#3E3357]" />
                <span className="h-6 w-20 rounded-lg bg-[#1B1626] border border-[#2C243D]" />
              </div>
            </div>
          </div>
        </div>
      );

    case "media":
      return (
        <div className="flex-1 p-4 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between">
            <span className="h-7 w-28 rounded-full border border-[#2C243D] bg-[#1B1626]" />
            <span className="h-6 w-20 rounded-full border border-[#C8A2FF]/50 bg-[#C8A2FF]/15" />
          </div>
          <div className="mx-auto w-36 h-36 rounded-2xl border border-dashed border-[#2C243D] bg-[#08070B]" />
          <div className="space-y-1.5">
            <span className="block h-2.5 w-48 rounded bg-[#A89EC2]/45" />
            <span className="block h-2 w-32 rounded bg-[#2C243D]" />
          </div>
        </div>
      );

    case "specs":
      return (
        <div className="flex-1 p-4 flex flex-col justify-between min-h-0">
          <div className="space-y-2">
            <span className="block h-6 w-3/4 rounded bg-[#F5F2FB]/30" />
            <span className="block h-3 w-40 rounded bg-[#C8A2FF]/45" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((cell) => (
              <div key={cell} className="p-2.5 rounded-lg bg-[#08070B] border border-[#2C243D] space-y-1.5">
                <span className="block h-2 w-14 rounded bg-[#2C243D]" />
                <span className="block h-2.5 w-24 rounded bg-[#A89EC2]/45" />
              </div>
            ))}
          </div>
        </div>
      );

    case "links":
      return (
        <div className="flex-1 p-4 flex flex-col justify-between min-h-0">
          <div className="space-y-2.5">
            <span className="block h-2.5 w-full rounded bg-[#2C243D]" />
            <span className="block h-2.5 w-11/12 rounded bg-[#2C243D]" />
            <span className="block h-2.5 w-5/6 rounded bg-[#2C243D]" />
            <span className="block h-2.5 w-3/5 rounded bg-[#2C243D]" />
          </div>
          <div className="flex items-center gap-2.5 pt-2 border-t border-[#2C243D]">
            {[1, 2, 3, 4].map((btn) => (
              <span key={btn} className="h-9 w-24 rounded-xl border border-[#2C243D] bg-[#1B1626]" />
            ))}
          </div>
        </div>
      );

    case "crest":
      return (
        <div className="flex-1 px-6 flex items-center justify-between min-h-0">
          <div className="space-y-2">
            <span className="block h-3 w-36 rounded bg-[#2C243D]" />
            <span className="block h-7 w-72 rounded bg-[#F5F2FB]/25" />
          </div>
          <div className="w-40 h-16 rounded-xl border border-[#2C243D] bg-[#08070B] flex items-center justify-center">
            <span className="font-mono text-sm font-bold tracking-widest text-[#A89EC2]">AAC</span>
          </div>
        </div>
      );

    case "tree":
      return (
        <div className="flex-1 p-4 flex flex-col items-center justify-center gap-3 min-h-0">
          <div className="flex gap-6">
            {[1, 2].map((a) => (
              <div key={a} className="w-28 h-20 rounded-xl border border-[#C8A2FF]/50 bg-[#08070B] p-2 flex flex-col justify-end">
                <span className="h-2 w-16 rounded bg-[#A89EC2]/45" />
              </div>
            ))}
          </div>
          <div className="w-2/3 h-[2px] bg-[#2C243D]" />
          <div className="grid grid-cols-4 gap-4 w-4/5">
            {[1, 2, 3, 4].map((h) => (
              <div key={h} className="h-20 rounded-xl border border-[#2C243D] bg-[#08070B] p-2 flex flex-col justify-end">
                <span className="h-2 w-14 rounded bg-[#2C243D]" />
              </div>
            ))}
          </div>
        </div>
      );

    case "hero":
      return (
        <div className="flex-1 px-6 py-3 grid grid-cols-12 gap-5 items-center min-h-0">
          <div className="col-span-7 space-y-2.5">
            <span className="block h-7 w-56 rounded bg-[#F5F2FB]/30" />
            <span className="block h-2.5 w-full rounded bg-[#2C243D]" />
            <span className="block h-2.5 w-11/12 rounded bg-[#2C243D]" />
            <span className="block h-6 w-40 rounded-lg bg-[#1B1626] border border-[#2C243D]" />
          </div>
          <div className="col-span-5 grid grid-cols-2 gap-3 h-full">
            {[1, 2, 3, 4].map((m) => (
              <div key={m} className="rounded-xl border border-[#2C243D] bg-[#08070B] p-3 flex flex-col justify-between">
                <span className="h-3.5 w-14 rounded-full bg-[#1B1626]" />
                <span className="h-5 w-16 rounded bg-[#C8A2FF]/35" />
              </div>
            ))}
          </div>
        </div>
      );

    case "domains":
      return (
        <div className="flex-1 px-8 py-3 grid grid-cols-12 gap-4 items-center min-h-0">
          <div className="col-span-4 space-y-2">
            {[1, 2, 3, 4, 5].map((d) => (
              <div
                key={d}
                className="h-7 rounded-lg border px-2 flex items-center"
                style={{
                  background: d === 1 ? "rgba(200, 162, 255, 0.14)" : "#08070B",
                  borderColor: d === 1 ? "#C8A2FF" : "#2C243D",
                }}
              >
                <span className="h-2 w-24 rounded bg-[#A89EC2]/45" />
              </div>
            ))}
          </div>
          <div className="col-span-8 flex items-center justify-center">
            <div className="w-36 h-36 rounded-full border-2 border-[#2C243D] bg-[#08070B] flex items-center justify-center">
              <div className="w-16 h-16 rounded-xl border border-[#C8A2FF]/50 bg-[#100D17]" />
            </div>
          </div>
        </div>
      );

    case "flow":
      return (
        <div className="flex-1 px-6 flex items-center gap-3 min-h-0">
          {[1, 2, 3, 4, 5].map((st) => (
            <React.Fragment key={st}>
              <div className="flex-1 h-12 rounded-xl border border-[#2C243D] bg-[#08070B] px-3 flex flex-col justify-center gap-1.5">
                <span className="h-2 w-8 rounded bg-[#C8A2FF]/50" />
                <span className="h-2 w-20 rounded bg-[#2C243D]" />
              </div>
              {st < 5 && <span className="w-3 h-[2px] bg-[#2C243D] shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      );

    case "grid":
    default:
      return (
        <div className="flex-1 px-6 py-4 grid grid-cols-3 gap-4 items-stretch min-h-0">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-xl border border-[#2C243D] bg-[#08070B] p-3 flex flex-col justify-between">
              <div className="flex justify-between">
                <span className="h-4 w-16 rounded-full bg-[#1B1626]" />
                <span className="h-4 w-10 rounded bg-[#1B1626]" />
              </div>
              <div className="space-y-2">
                <span className="block h-3 w-4/5 rounded bg-[#A89EC2]/45" />
                <span className="block h-2 w-full rounded bg-[#2C243D]" />
              </div>
              <span className="h-2.5 w-20 rounded bg-[#C8A2FF]/45" />
            </div>
          ))}
        </div>
      );
  }
}

/**
 * AgenticBlueprintLoader
 * Full-screen (100vw x 100vh) GitHub Dark drafting environment:
 * - Cursor deliberately drag-draws each upcoming section outline corner-to-corner (~1.0s draw + ~0.3s tail <= 1.5s total)
 * - Once drawn, each section window opens its own internal Linux terminal typing clean route-context commands
 */
export default function AgenticBlueprintLoader({
  targetPath = "",
  inline = false,
  onSequenceComplete,
}) {
  const blueprint = useMemo(() => getBlueprintForPath(targetPath), [targetPath]);
  const sections = blueprint.sections || [];
  const totalDrawMs = blueprint.totalMs || 880;
  const finishTailMs = 270; // Complete centered Linux command + output strictly inside 0.5-1.5s window
  const totalMs = totalDrawMs + finishTailMs;

  const [elapsed, setElapsed] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    setElapsed(0);
    doneRef.current = false;

    if (blueprint.isHome || sections.length === 0) {
      if (!doneRef.current) {
        doneRef.current = true;
        onSequenceComplete?.();
      }
      return;
    }

    let rafId = null;
    const start = performance.now();

    const tick = (now) => {
      const e = Math.max(0, now - start);
      setElapsed(e);

      if (e >= totalMs) {
        if (!doneRef.current) {
          doneRef.current = true;
          onSequenceComplete?.();
        }
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [blueprint.key, blueprint.isHome, sections.length, totalMs, onSequenceComplete]);

  if (blueprint.isHome || sections.length === 0) {
    return null;
  }

  const safeElapsed = Math.max(0, Number.isFinite(elapsed) ? elapsed : 0);
  const sliceMs = totalDrawMs / sections.length;

  // Compute smooth main pointer cursor position across viewport coordinates
  const activeIdx = clamp(Math.floor(safeElapsed / sliceMs), 0, sections.length - 1);
  const activeSec = sections[activeIdx] || sections[0];
  if (!activeSec?.drag) return null;
  const localT = clamp((safeElapsed - activeIdx * sliceMs) / sliceMs, 0, 1);

  let cursorX = activeSec.drag.x2;
  let cursorY = activeSec.drag.y2;

  if (safeElapsed < totalDrawMs) {
    const dragPhase = clamp(localT / 0.72, 0, 1);
    const easedDrag = easeOutCubic(dragPhase);
    if (localT <= 0.72) {
      cursorX = mix(activeSec.drag.x1, activeSec.drag.x2, easedDrag);
      cursorY = mix(activeSec.drag.y1, activeSec.drag.y2, easedDrag);
    } else {
      const detailPhase = (localT - 0.72) / 0.28;
      const cx = (activeSec.drag.x1 + activeSec.drag.x2) / 2;
      const cy = (activeSec.drag.y1 + activeSec.drag.y2) / 2;
      cursorX = mix(activeSec.drag.x2, cx, detailPhase);
      cursorY = mix(activeSec.drag.y2, cy, detailPhase);
    }
  } else {
    cursorX = (activeSec.drag.x1 + activeSec.drag.x2) / 2;
    cursorY = (activeSec.drag.y1 + activeSec.drag.y2) / 2;
  }

  const isDraggingNow = elapsed < totalDrawMs && localT <= 0.72;
  const activeDragW = isDraggingNow
    ? Math.round((activeSec.drag.x2 - activeSec.drag.x1) * easeOutCubic(clamp(localT / 0.72, 0, 1)))
    : Math.round(activeSec.drag.x2 - activeSec.drag.x1);
  const activeDragH = isDraggingNow
    ? Math.round((activeSec.drag.y2 - activeSec.drag.y1) * easeOutCubic(clamp(localT / 0.72, 0, 1)))
    : Math.round(activeSec.drag.y2 - activeSec.drag.y1);

  return (
    <motion.div
      initial={{ opacity: 0.96 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={`${inline ? "relative w-full min-h-screen" : "fixed inset-0 z-[999]"} w-screen h-screen overflow-hidden select-none`}
      style={{
        background: "#050507",
        backgroundImage:
          "linear-gradient(to right, rgba(200, 162, 255, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(200, 162, 255, 0.08) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        color: "#F5F2FB",
      }}
      aria-live="polite"
      aria-busy="true"
    >
      {/* Full-Viewport Section Windows Drawn Corner-to-Corner */}
      {sections.map((sec, idx) => {
        const tStart = idx * sliceMs;
        const tEnd = (idx + 1) * sliceMs;
        if (elapsed < tStart) return null;

        const secT = clamp((elapsed - tStart) / sliceMs, 0, 1);
        const dragT = easeOutCubic(clamp(secT / 0.72, 0, 1));
        const innerT = clamp((secT - 0.08) / 0.45, 0, 1);
        const isComplete = elapsed >= tEnd;
        const typingElapsedMs = elapsed - tEnd;

        const fullW = sec.drag.x2 - sec.drag.x1;
        const fullH = sec.drag.y2 - sec.drag.y1;
        const drawW = isComplete ? fullW : fullW * dragT;
        const drawH = isComplete ? fullH : fullH * dragT;

        return (
          <div
            key={sec.id}
            className="absolute rounded-xl overflow-hidden flex flex-col justify-between"
            style={{
              left: `${sec.drag.x1}%`,
              top: `${sec.drag.y1}%`,
              width: `${drawW}%`,
              height: `${drawH}%`,
              background: isComplete ? "#0F0D16" : "rgba(18, 14, 28, 0.84)",
              border: isComplete ? "1px solid #2C243D" : "1.5px solid #C8A2FF",
              boxShadow: isComplete
                ? "0 8px 24px rgba(0, 0, 0, 0.55)"
                : "0 0 0 1px rgba(200, 162, 255, 0.28), 0 12px 28px rgba(0, 0, 0, 0.72)",
            }}
          >
            {/* Realistic Wireframe Content Inside the Section */}
            <div
              className="flex-1 flex flex-col min-h-0 overflow-hidden transition-opacity duration-150"
              style={{ opacity: isComplete ? 1 : innerT }}
            >
              <RealisticSectionSkeleton id={sec.id} />
            </div>

            {/* Centered Embedded Linux Terminal — starts typing in the middle AFTER cursor moves on */}
            {isComplete && (
              <EmbeddedLinuxTerminal
                id={sec.id}
                cmd={sec.cmd}
                output={sec.output}
                typingElapsedMs={typingElapsedMs}
              />
            )}
          </div>
        );
      })}

      {/* Agent Pointer / Drag Cursor */}
      {elapsed < totalMs && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-40"
          style={{
            left: `${cursorX}%`,
            top: `${cursorY}%`,
            transform: "translate(-4px, -4px)",
          }}
        >
          {/* SVG Crosshair Pointer */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="drop-shadow-lg">
            <path
              d="M4 3L20 10.5L13 13L10.5 20L4 3Z"
              fill="#C8A2FF"
              stroke="#050507"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          {/* Minimal Dimensions Tag While Dragging Window Shape */}
          {elapsed < totalDrawMs && (
            <span
              className="mt-1 inline-block px-2 py-0.5 rounded font-mono text-[10.5px] font-bold border whitespace-nowrap"
              style={{
                background: "#120F1A",
                borderColor: "#C8A2FF",
                color: "#DFC6FF",
                transform: cursorX > 78 ? "translateX(calc(-100% - 8px))" : "translateX(16px)",
              }}
            >
              {activeSec.label} · {activeDragW}×{activeDragH}%
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
