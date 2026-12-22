import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Draw wrapped text onto a 2D canvas context and return final Y
 */
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 12) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let linesDrawn = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.trim() + "...", x, y);
        return y + lineHeight;
      }
      ctx.fillText(line.trim(), x, y);
      line = words[n] + " ";
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, y);
    y += lineHeight;
  }
  return y;
}

let cachedCoverTexture = null;
const cachedPaperTemplates = { left: null, right: null };

/**
 * Create (and cache) crisp CanvasTexture for the Front Cover
 */
function createCoverTexture() {
  if (cachedCoverTexture) return cachedCoverTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 680);
  grad.addColorStop(0, "#2C2823");
  grad.addColorStop(0.5, "#24211D");
  grad.addColorStop(1, "#181613");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 680);

  // Gold foil double border (#A17A37 / #C6A15B)
  ctx.strokeStyle = "#C6A15B";
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 456, 624);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = "rgba(161,122,55,0.6)";
  ctx.strokeRect(38, 38, 436, 604);

  // Corner studs
  [
    [28, 28],
    [484, 28],
    [28, 652],
    [484, 652],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = "#C6A15B";
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#A17A37";
  ctx.font = "bold 14px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ADVANCED ACADEMIC CENTER // GRIET", 256, 102);

  ctx.strokeStyle = "rgba(161,122,55,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(256, 252, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#C6A15B";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(256, 252, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#C6A15B";
  ctx.font = "italic bold 44px Georgia, serif";
  ctx.fillText("AAC", 256, 266);

  ctx.fillStyle = "#F2EDE2";
  ctx.font = "bold 38px sans-serif";
  ctx.fillText("EVENTS", 256, 396);
  ctx.fillStyle = "#C6A15B";
  ctx.font = "italic 32px Georgia, serif";
  ctx.fillText("Chronicle", 256, 438);

  ctx.strokeStyle = "rgba(161,122,55,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(148, 474);
  ctx.lineTo(364, 474);
  ctx.stroke();

  ctx.fillStyle = "#A7A39A";
  ctx.font = "14px monospace";
  ctx.fillText("EDITION VOL. I  •  EST. 2004", 256, 510);

  ctx.fillStyle = "#C6A15B";
  ctx.font = "bold 12px monospace";
  ctx.fillText("CLICK BOOK OR PRESS OPEN", 256, 598);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedCoverTexture = tex;
  return tex;
}

/**
 * Reuse cached paper base template canvas so page turns avoid redundant gradient/noise loops
 */
function makePaperBase(isLeft) {
  const key = isLeft ? "left" : "right";
  if (!cachedPaperTemplates[key]) {
    const tpl = document.createElement("canvas");
    tpl.width = 900;
    tpl.height = 1200;
    const tCtx = tpl.getContext("2d");

    tCtx.fillStyle = "#FAF3E3";
    tCtx.fillRect(0, 0, 900, 1200);

    const spineGrad = isLeft
      ? tCtx.createLinearGradient(800, 0, 900, 0)
      : tCtx.createLinearGradient(0, 0, 100, 0);
    if (isLeft) {
      spineGrad.addColorStop(0, "rgba(0,0,0,0)");
      spineGrad.addColorStop(1, "rgba(40,28,10,0.3)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(800, 0, 100, 1200);
    } else {
      spineGrad.addColorStop(0, "rgba(40,28,10,0.3)");
      spineGrad.addColorStop(1, "rgba(0,0,0,0)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(0, 0, 100, 1200);
    }

    tCtx.strokeStyle = "rgba(154,116,20,0.42)";
    tCtx.lineWidth = 2.5;
    tCtx.strokeRect(40, 40, 820, 1120);
    cachedPaperTemplates[key] = tpl;
  }

  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 1200;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(cachedPaperTemplates[key], 0, 0);
  return { canvas, ctx };
}

/**
 * Create Left Page texture: Contents intro OR Event Photo Gallery page
 */
function createLeftPageTexture({ mode, eventItem, photoUrl, photoIdx, photoCount, eventIdx }) {
  const { canvas, ctx } = makePaperBase(true);
  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";

  if (mode === "contents") {
    ctx.fillStyle = gold;
    ctx.font = "bold 24px monospace";
    ctx.fillText("AAC // ARCHIVE EDITION", 76, 110);

    ctx.fillStyle = ink;
    ctx.font = "italic bold 76px Georgia, serif";
    ctx.fillText("Table of", 76, 260);
    ctx.fillStyle = gold;
    ctx.fillText("Contents", 76, 346);

    ctx.strokeStyle = gold;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(76, 392);
    ctx.lineTo(320, 392);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = "600 30px sans-serif";
    drawWrappedText(
      ctx,
      "Explore flagship symposiums, national hackathons, research lab inaugurations, and technical conclaves hosted by the Advanced Academic Center at GRIET.",
      76,
      468,
      730,
      46,
      8
    );

    ctx.fillStyle = gold;
    ctx.font = "bold 22px monospace";
    ctx.fillText("CLICK AN EVENT IN THE SIDE BOOK OR PRESS NEXT", 76, 1105);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Event Left Page: Photo Frame
  ctx.fillStyle = gold;
  ctx.font = "bold 26px monospace";
  ctx.fillText(`FIG. ${String(eventIdx + 1).padStart(2, "0")} // GALLERY`, 76, 102);

  ctx.fillStyle = muted;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`PHOTO ${String(photoIdx + 1).padStart(2, "0")} / ${String(photoCount).padStart(2, "0")}`, 815, 102);
  ctx.textAlign = "left";

  const px = 76;
  const py = 138;
  const pw = 740;
  const ph = 780;
  ctx.fillStyle = "#E8DEC8";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = ink;
  ctx.font = "bold 38px sans-serif";
  drawWrappedText(ctx, eventItem?.title || eventItem?.event || "AAC Event", 76, 982, 740, 46, 2);

  ctx.fillStyle = gold;
  ctx.font = "bold 25px monospace";
  ctx.fillText(eventItem?.date || "AAC GRIET", 76, 1110);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const imgAspect = img.width / img.height;
      const boxAspect = pw / ph;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, px + 3, py + 3, pw - 6, ph - 6);
      tex.needsUpdate = true;
    } catch {
      // fallback if image fails
    }
  };
  img.src = photoUrl || "/images/pic.webp";

  return tex;
}

/**
 * Create Right Page texture: Contents list OR Event Details (bold, crisp, easy-to-read typography)
 */
function createRightPageTexture({ mode, items, eventItem, eventIdx }) {
  const { canvas, ctx } = makePaperBase(false);
  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";

  if (mode === "contents") {
    ctx.fillStyle = gold;
    ctx.font = "bold 24px monospace";
    ctx.fillText("INDEX // CHAPTERS", 80, 104);

    let y = 180;
    items.slice(0, 8).forEach((ev, idx) => {
      ctx.fillStyle = gold;
      ctx.font = "bold 26px monospace";
      ctx.fillText(String(idx + 1).padStart(2, "0"), 80, y);

      ctx.fillStyle = ink;
      ctx.font = "bold 29px sans-serif";
      const title = (ev.title || ev.event || "Event").slice(0, 32);
      ctx.fillText(title, 144, y);

      ctx.fillStyle = muted;
      ctx.font = "bold 20px monospace";
      ctx.fillText(ev.date || "AAC EVENT", 144, y + 32);

      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(80, y + 50);
      ctx.lineTo(820, y + 50);
      ctx.stroke();

      y += 98;
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Event Right Page: Bold, Large, High-Contrast Editorial Details
  ctx.fillStyle = gold;
  ctx.font = "bold 26px monospace";
  ctx.fillText((eventItem?.category || eventItem?.status || "AAC EVENT").toUpperCase(), 80, 104);

  ctx.fillStyle = muted;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`PAGE ${String(eventIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`, 820, 104);
  ctx.textAlign = "left";

  ctx.fillStyle = ink;
  ctx.font = "bold 58px sans-serif";
  let y = drawWrappedText(ctx, eventItem?.title || eventItem?.event || "AAC Event", 80, 186, 740, 68, 3);

  y += 18;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(80, y);
  ctx.lineTo(820, y);
  ctx.stroke();

  y += 52;
  ctx.fillStyle = gold;
  ctx.font = "bold 27px monospace";
  ctx.fillText(`DATE:   ${eventItem?.date || "2024–2025"}`, 80, y);
  y += 44;
  if (eventItem?.venue || eventItem?.location) {
    ctx.fillStyle = muted;
    ctx.font = "bold 26px monospace";
    ctx.fillText(`VENUE:  ${eventItem.venue || eventItem.location}`, 80, y);
    y += 44;
  }
  if (eventItem?.participants) {
    ctx.fillStyle = muted;
    ctx.font = "bold 26px monospace";
    ctx.fillText(`TEAM:   ${eventItem.participants}`, 80, y);
    y += 50;
  }

  y += 16;
  ctx.fillStyle = ink;
  ctx.font = "600 36px sans-serif";
  drawWrappedText(
    ctx,
    eventItem?.description || eventItem?.content || eventItem?.detailedDescription || "Official event hosted by the Advanced Academic Center at GRIET.",
    80,
    y,
    740,
    52,
    10
  );

  ctx.fillStyle = gold;
  ctx.font = "bold 22px monospace";
  ctx.fillText("ADVANCED ACADEMIC CENTER • GRIET HYDERABAD", 80, 1114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Real 3D Curved Turning Page Mesh rotating around the Z-axis Spine (x = 0)
 * - Forward (next): rotation.z sweeps smoothly from 0 (right page) -> +PI (left page)
 * - Backward (prev): rotation.z sweeps smoothly from +PI (left page) -> 0 (right page)
 */
function createTurningPageTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 680;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#E8DFCC";
  ctx.fillRect(0, 0, 512, 680);

  ctx.strokeStyle = "#C5B79E";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 456, 624);

  ctx.fillStyle = "#756B5C";
  ctx.font = "bold 14px monospace";
  ctx.fillText("AAC EVENTS CHRONICLE", 46, 62);

  ctx.fillStyle = "rgba(41, 37, 31, 0.14)";
  for (let y = 100; y < 580; y += 26) {
    const lineW = 360 + ((y * 17) % 60);
    ctx.fillRect(46, y, lineW, 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function TurningPageMesh({ flipDir, flipTrigger, isDarkTheme }) {
  const pivotRef = useRef();
  const meshRef = useRef();
  const progressRef = useRef(0);
  const activeRef = useRef(false);
  const pageTex = useMemo(() => createTurningPageTexture(), []);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.54, 3.38, 28, 1);
    geo.rotateX(-Math.PI / 2); // Lay flat in XZ plane, facing +Y
    geo.translate(2.54 / 2, 0, 0); // Hinge at spine x = 0
    return geo;
  }, []);

  useEffect(() => {
    if (!flipTrigger) return;
    progressRef.current = 0;
    activeRef.current = true;
  }, [flipTrigger]);

  useFrame((_, delta) => {
    if (!pivotRef.current || !meshRef.current) return;
    if (!activeRef.current) {
      meshRef.current.visible = false;
      return;
    }

    meshRef.current.visible = true;
    progressRef.current = Math.min(1, progressRef.current + delta * 1.65);
    const t = progressRef.current;
    // Smooth sine-in-out ease
    const eased = -(Math.cos(Math.PI * t) - 1) / 2;

    // Rotate around Z-axis (the spine!)
    const angle = flipDir === "next" ? eased * Math.PI : (1 - eased) * Math.PI;
    pivotRef.current.rotation.z = angle;

    // Gentle parabolic arch along the turning sheet
    const pos = geometry.attributes.position;
    const arch = Math.sin(eased * Math.PI) * 0.36;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const u = x / 2.54;
      const liftY = Math.sin(u * Math.PI) * arch;
      pos.setY(i, liftY);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();

    if (t >= 1) {
      activeRef.current = false;
      meshRef.current.visible = false;
    }
  });

  return (
    <group ref={pivotRef} position={[0, 0.13, 0]}>
      <mesh ref={meshRef} geometry={geometry} castShadow>
        <meshStandardMaterial
          map={pageTex}
          color="#E8DFCC"
          roughness={0.82}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/**
 * Complete 3D Physical Book Rig (with Z-axis Spine Hinge)
 */
function PhysicalBookModel({
  bookState, // "cover" | "contents" | "event"
  items,
  activeIdx,
  photoUrl,
  photoIdx,
  photoCount,
  flipTrigger,
  flipDir,
  isDarkTheme,
  onOpenFromCover,
}) {
  const bookGroupRef = useRef();
  const coverPivotRef = useRef();
  // Rotate around Z axis (+PI = opened flat onto left side, underneath the Left Page!)
  const coverOpenTarget = bookState === "cover" ? 0 : Math.PI;

  const coverTexture = useMemo(() => createCoverTexture(), []);

  const leftTexture = useMemo(() => {
    if (bookState === "cover") return null;
    return createLeftPageTexture({
      mode: bookState === "contents" ? "contents" : "event",
      eventItem: items[activeIdx],
      photoUrl,
      photoIdx,
      photoCount,
      eventIdx: activeIdx,
      isDarkTheme,
    });
  }, [bookState, items, activeIdx, photoUrl, photoIdx, photoCount, isDarkTheme]);

  const rightTexture = useMemo(() => {
    if (bookState === "cover") return null;
    return createRightPageTexture({
      mode: bookState === "contents" ? "contents" : "event",
      items,
      eventItem: items[activeIdx],
      eventIdx: activeIdx,
      isDarkTheme,
    });
  }, [bookState, items, activeIdx, isDarkTheme]);

  useFrame((_, delta) => {
    if (coverPivotRef.current) {
      coverPivotRef.current.rotation.z = THREE.MathUtils.lerp(
        coverPivotRef.current.rotation.z,
        coverOpenTarget,
        Math.min(1, delta * 5.2)
      );
    }
    if (bookGroupRef.current) {
      const targetX = bookState === "cover" ? -1.3 : 0;
      bookGroupRef.current.position.x = THREE.MathUtils.lerp(
        bookGroupRef.current.position.x,
        targetX,
        Math.min(1, delta * 4.5)
      );
    }
  });

  const pageStackColor = "#E8DFCC";
  const coverColor = "#24211D";
  const goldTrim = "#8D343B";

  return (
    <group ref={bookGroupRef} rotation={[0.04, 0, 0]}>
      {/* RIGHT SIDE: Back Hardcover + Stepped Thick Stacked Page Block (always warm ivory!) */}
      <RoundedBox args={[2.84, 0.08, 3.74]} radius={0.02} position={[1.42, -0.22, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={coverColor} roughness={0.6} metalness={0.2} />
      </RoundedBox>

      {/* Stepped Page Layers on Right Side (fake depth of pages to come) */}
      {[
        { w: 2.72, d: 3.58, y: -0.14, c: "#CBB78F" },
        { w: 2.68, d: 3.54, y: -0.09, c: "#DAC9A6" },
        { w: 2.64, d: 3.50, y: -0.04, c: "#E7D9BC" },
        { w: 2.60, d: 3.46, y: 0.01, c: "#EFE4CC" },
        { w: 2.56, d: 3.42, y: 0.08, c: pageStackColor },
      ].map((layer, idx) => (
        <RoundedBox
          key={`r-${idx}`}
          args={[layer.w, 0.055, layer.d]}
          radius={0.01}
          position={[layer.w / 2 + 0.02, layer.y, 0]}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color={layer.c} roughness={0.84} />
        </RoundedBox>
      ))}

      {/* LEFT SIDE: Opened Base Stepped Page Stack + Left Page Artwork (always warm ivory!) */}
      {bookState !== "cover" && (
        <>
          {[
            { w: 2.72, d: 3.58, y: -0.14, c: "#CBB78F" },
            { w: 2.68, d: 3.54, y: -0.09, c: "#DAC9A6" },
            { w: 2.64, d: 3.50, y: -0.04, c: "#E7D9BC" },
            { w: 2.60, d: 3.46, y: 0.01, c: "#EFE4CC" },
            { w: 2.56, d: 3.42, y: 0.07, c: pageStackColor },
          ].map((layer, idx) => (
            <RoundedBox
              key={`l-${idx}`}
              args={[layer.w, 0.055, layer.d]}
              radius={0.01}
              position={[-(layer.w / 2 + 0.02), layer.y, 0]}
              receiveShadow
              castShadow
            >
              <meshStandardMaterial color={layer.c} roughness={0.86} />
            </RoundedBox>
          ))}
          {leftTexture && (
            <mesh position={[-1.30, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[2.52, 3.38]} />
              <meshStandardMaterial map={leftTexture} roughness={0.8} />
            </mesh>
          )}
        </>
      )}

      {/* RIGHT TOP PAGE FACE (Event Details / Contents Index) */}
      {bookState !== "cover" && rightTexture && (
        <mesh position={[1.30, 0.115, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[2.52, 3.38]} />
          <meshStandardMaterial map={rightTexture} roughness={0.8} />
        </mesh>
      )}

      {/* CENTER SPINE & GOLD BOOKMARK RIBBON */}
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 3.74, 20, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.125, 1.82]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.09, 0.02, 0.55]} />
        <meshStandardMaterial color={goldTrim} roughness={0.35} metalness={0.6} />
      </mesh>

      {/* ANIMATED FRONT HARDCOVER (Hinged at Spine x = 0, rotating around Z so it rests UNDER left page when open!) */}
      <group
        ref={coverPivotRef}
        position={[0, bookState === "cover" ? 0.15 : -0.22, 0]}
        onClick={(e) => {
          if (bookState === "cover") {
            e.stopPropagation();
            onOpenFromCover();
          }
        }}
      >
        <RoundedBox args={[2.84, 0.08, 3.74]} radius={0.02} position={[1.42, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={coverColor} roughness={0.55} metalness={0.22} />
        </RoundedBox>
        <mesh position={[1.42, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.72, 3.62]} />
          <meshStandardMaterial map={coverTexture} roughness={0.5} metalness={0.18} />
        </mesh>
      </group>

      {/* CURVED 3D TURNING PAGE SHEET */}
      <TurningPageMesh flipDir={flipDir} flipTrigger={flipTrigger} isDarkTheme={isDarkTheme} />
    </group>
  );
}

/**
 * Smoothly transitions camera between:
 * - Diagonal 3D showcase on Cover
 * - Clean top-down reading angle when viewing Event spreads
 */
function CameraRig({ bookState, controlsRef }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const isUserInteracting = useRef(false);
  const autoMoveUntil = useRef(0);

  useEffect(() => {
    // Allow smooth auto-transition for 1.2s whenever bookState changes
    autoMoveUntil.current = performance.now() + 1200;
  }, [bookState]);

  useFrame((_, delta) => {
    if (isUserInteracting.current || performance.now() > autoMoveUntil.current) return;

    if (bookState === "cover") {
      targetPos.set(0.35, 4.15, 4.35);
    } else if (bookState === "contents") {
      targetPos.set(0.1, 5.45, 2.35);
    } else {
      // Slightly zoomed-out top-down reading angle so outer book margins & stepped edges stay clearly visible
      targetPos.set(0, 6.15, 0.85);
    }

    camera.position.lerp(targetPos, Math.min(1, delta * 4.2));
    if (controlsRef.current) {
      controlsRef.current.update();
    }
  });

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const onStart = () => {
      isUserInteracting.current = true;
    };
    const onEnd = () => {
      isUserInteracting.current = false;
    };
    ctrl.addEventListener("start", onStart);
    ctrl.addEventListener("end", onEnd);
    return () => {
      ctrl.removeEventListener("start", onStart);
      ctrl.removeEventListener("end", onEnd);
    };
  }, [controlsRef]);

  return null;
}

class BookWebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 border rounded-2xl" style={{ borderColor: "rgba(198, 161, 91, 0.35)", background: "rgba(36, 37, 33, 0.85)", color: "#F2EDE2" }}>
          <span className="font-serif italic text-xl mb-1" style={{ color: "#C6A15B" }}>AAC Events Chronicle</span>
          <span className="font-mono text-xs opacity-75">Use the Controls below to browse event records.</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function GarcyBook3DCanvas({
  bookState,
  items,
  activeIdx,
  photoUrl,
  photoIdx,
  photoCount,
  flipTrigger,
  flipDir,
  onOpenFromCover,
}) {
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [inView, setInView] = useState(true);
  const containerRef = useRef(null);
  const controlsRef = useRef(null);

  useEffect(() => {
    const checkTheme = () => {
      setIsDarkTheme(document.documentElement.getAttribute("data-theme") === "dark");
    };
    checkTheme();
    const obs = new MutationObserver(checkTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries[0]?.isIntersecting !== false),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-[480px] sm:h-[560px] lg:h-[620px] rounded-2xl overflow-hidden relative">
      <BookWebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          gl={{ powerPreference: "low-power", antialias: true }}
          camera={{ position: [0.35, 4.0, 4.2], fov: 38 }}
        >
        <ambientLight intensity={isDarkTheme ? 0.72 : 0.9} />
        <directionalLight
          position={[4, 8, 5]}
          intensity={isDarkTheme ? 1.4 : 1.65}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[-4, 4, -2]} intensity={0.55} color="#E5A93C" />

        <PhysicalBookModel
          bookState={bookState}
          items={items}
          activeIdx={activeIdx}
          photoUrl={photoUrl}
          photoIdx={photoIdx}
          photoCount={photoCount}
          flipTrigger={flipTrigger}
          flipDir={flipDir}
          isDarkTheme={isDarkTheme}
          onOpenFromCover={onOpenFromCover}
        />

        <ContactShadows
          frames={1}
          position={[0, -0.32, 0]}
          opacity={isDarkTheme ? 0.65 : 0.35}
          scale={11}
          blur={2.4}
          far={4}
        />

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={0.05}
          maxPolarAngle={Math.PI / 2.4}
          minAzimuthAngle={-Math.PI / 6}
          maxAzimuthAngle={Math.PI / 6}
        />
        <CameraRig bookState={bookState} controlsRef={controlsRef} />
        </Canvas>
      </BookWebGLErrorBoundary>
    </div>
  );
}
