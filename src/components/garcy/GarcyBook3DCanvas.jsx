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

/**
 * Lay out paragraphs and draw the entire story inside [y, maxBottomY],
 * stepping down font size cleanly so long Neon DB narratives fit without truncation.
 */
function drawFullStoryText(ctx, text, x, startY, maxWidth, maxBottomY) {
  const cleanText = String(text || "").trim() || "Official event hosted by the Advanced Academic Center at GRIET.";
  const paragraphs = cleanText.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const availH = Math.max(180, maxBottomY - startY);
  const fontSizes = [33, 30, 27, 24, 21, 19];

  const firstPara = paragraphs[0] || "";
  const hasDropCap = /^[A-Za-z]/.test(firstPara) && firstPara.length >= 60;
  const dropChar = hasDropCap ? firstPara[0].toUpperCase() : "";
  const restFirstPara = hasDropCap ? firstPara.slice(1) : firstPara;

  let chosenSize = 19;
  let chosenBlocks = [];
  let chosenDropIndent = 0;

  for (const size of fontSizes) {
    const lineH = Math.round(size * 1.38);
    const paraGap = Math.round(size * 0.42);
    const dropPx = Math.round(lineH * 1.78);
    let dropIndent = 0;
    if (hasDropCap) {
      ctx.font = `bold ${dropPx}px Georgia, serif`;
      dropIndent = Math.ceil(ctx.measureText(dropChar).width) + 6;
    }

    ctx.font = `600 ${size}px sans-serif`;
    const blocks = [];
    let totalH = 0;

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const words = (pIdx === 0 && hasDropCap ? restFirstPara : paragraphs[pIdx]).split(/\s+/).filter(Boolean);
      let line = "";
      const pLines = [];
      for (let i = 0; i < words.length; i++) {
        const lineIdx = pLines.length;
        const availLineW = pIdx === 0 && hasDropCap && lineIdx < 2 ? Math.max(140, maxWidth - dropIndent) : maxWidth;
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > availLineW && line) {
          pLines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) pLines.push(line);
      if (pIdx === 0 && hasDropCap && pLines.length < 2) {
        pLines.push("");
      }
      blocks.push(pLines);
      totalH += pLines.length * lineH + (pIdx < paragraphs.length - 1 ? paraGap : 0);
    }

    chosenSize = size;
    chosenBlocks = blocks;
    chosenDropIndent = dropIndent;
    if (totalH <= availH) {
      break;
    }
  }

  const lineH = Math.round(chosenSize * 1.38);
  const paraGap = Math.round(chosenSize * 0.42);
  const dropPx = Math.round(lineH * 1.78);

  let y = startY;
  for (let bIdx = 0; bIdx < chosenBlocks.length; bIdx++) {
    const pLines = chosenBlocks[bIdx];
    if (bIdx === 0 && hasDropCap) {
      ctx.save();
      ctx.fillStyle = "#8D343B";
      ctx.font = `bold ${dropPx}px Georgia, serif`;
      ctx.fillText(dropChar, x, y + Math.round(lineH * 1.34));
      ctx.restore();
    }

    ctx.font = `600 ${chosenSize}px sans-serif`;
    for (let lIdx = 0; lIdx < pLines.length; lIdx++) {
      const lineX = bIdx === 0 && hasDropCap && lIdx < 2 ? x + chosenDropIndent : x;
      if (y + lineH > maxBottomY && (bIdx < chosenBlocks.length - 1 || lIdx < pLines.length - 1)) {
        ctx.fillText((pLines[lIdx] || "").slice(0, -3) + "...", lineX, y);
        return y + lineH;
      }
      if (pLines[lIdx]) {
        ctx.fillText(pLines[lIdx], lineX, y);
      }
      y += lineH;
    }
    y += paraGap;
  }
  return y;
}

let cachedCoverTexture = null;
let cachedLeatherBumpTexture = null;
let cachedPageEdgeTexture = null;
const cachedPaperTemplates = {};
const loadedImageCache = new Map();
const inFlightImageLoaders = new Map();

function loadSharedCachedImage(rawUrl, onReady) {
  const url = rawUrl || "/images/pic.webp";
  const cached = loadedImageCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    if (onReady) onReady(cached, true);
    return;
  }

  let listeners = inFlightImageLoaders.get(url);
  if (listeners) {
    if (onReady) listeners.add(onReady);
    return;
  }

  listeners = new Set();
  if (onReady) listeners.add(onReady);
  inFlightImageLoaders.set(url, listeners);

  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    loadedImageCache.set(url, img);
    const cbs = Array.from(inFlightImageLoaders.get(url) || []);
    inFlightImageLoaders.delete(url);
    cbs.forEach((cb) => {
      try {
        cb(img, false);
      } catch {
        // ignore callback draw errors
      }
    });
  };
  img.onerror = () => {
    inFlightImageLoaders.delete(url);
  };
  img.src = url;
}

function createLeatherBumpTexture() {
  if (cachedLeatherBumpTexture) return cachedLeatherBumpTexture;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#7D7D7D";
  ctx.fillRect(0, 0, size, size);

  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 3600; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const r = 1.2 + nextRand() * 2.6;
    const v = Math.floor(86 + nextRand() * 88);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  cachedLeatherBumpTexture = tex;
  return tex;
}

function createPageEdgeTexture() {
  if (cachedPageEdgeTexture) return cachedPageEdgeTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#E5D8BC";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    const shade = y % 6 === 0 ? "rgba(110, 88, 52, 0.16)" : "rgba(255, 250, 238, 0.28)";
    ctx.fillStyle = shade;
    ctx.fillRect(0, y, size, 1.5);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "rgba(120, 96, 58, 0.08)" : "rgba(255, 250, 240, 0.12)";
    ctx.fillRect(x, 0, 1.5, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  cachedPageEdgeTexture = tex;
  return tex;
}

function buildCurvedPageGeometry(width, height, isLeft, segX = 24) {
  const geo = new THREE.PlaneGeometry(width, height, segX, 2);
  geo.rotateX(-Math.PI / 2); // Lay flat in XZ plane facing +Y, preserving 0..1 UVs
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const localX = pos.getX(i);
    // t = 0 at spine crease, t = 1 at outer page edge
    const t = isLeft ? (width / 2 - localX) / width : (localX + width / 2) / width;
    const clampedT = Math.max(0, Math.min(1, t));
    const archY = Math.sin(Math.pow(clampedT, 0.72) * Math.PI) * 0.085;
    const spineDip = (1 - Math.min(1, clampedT * 5.2)) * -0.036;
    pos.setY(i, archY + spineDip);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

const LEFT_CANVAS_SCALE = 2;
const LOGICAL_PAGE_W = 900;
const LOGICAL_PAGE_H = 1200;

function getLeftGalleryLayout(count) {
  const showThumbs = count > 1;
  const mainFrame = {
    x: 48,
    y: 54,
    w: 804,
    h: showThumbs ? 902 : 1092,
  };
  const thumbSlots = [];
  if (showThumbs) {
    const gap = 14;
    const tw = Math.floor((mainFrame.w - gap * (count - 1)) / count);
    const th = 156;
    const ty = mainFrame.y + mainFrame.h + 18;
    for (let i = 0; i < count; i++) {
      thumbSlots.push({
        index: i,
        x: mainFrame.x + i * (tw + gap),
        y: ty,
        w: tw,
        h: th,
      });
    }
  }
  const arrowY = mainFrame.y + mainFrame.h / 2;
  const leftArrowHit = {
    x: mainFrame.x,
    y: Math.max(mainFrame.y, arrowY - 260),
    w: 175,
    h: 520,
    cx: mainFrame.x + 52,
    cy: arrowY,
  };
  const rightArrowHit = {
    x: mainFrame.x + mainFrame.w - 175,
    y: Math.max(mainFrame.y, arrowY - 260),
    w: 175,
    h: 520,
    cx: mainFrame.x + mainFrame.w - 52,
    cy: arrowY,
  };
  return { showThumbs, mainFrame, thumbSlots, leftArrowHit, rightArrowHit };
}

function hitTestLeftPage(uv, galleryCount) {
  if (!uv || galleryCount <= 1) return null;
  const cx = uv.x * LOGICAL_PAGE_W;
  const cy = (1 - uv.y) * LOGICAL_PAGE_H;
  const { thumbSlots, leftArrowHit, rightArrowHit } = getLeftGalleryLayout(galleryCount);

  for (const slot of thumbSlots) {
    if (cx >= slot.x - 6 && cx <= slot.x + slot.w + 6 && cy >= slot.y - 10 && cy <= slot.y + slot.h + 10) {
      return { type: "thumb", index: slot.index };
    }
  }
  if (
    cx >= leftArrowHit.x &&
    cx <= leftArrowHit.x + leftArrowHit.w &&
    cy >= leftArrowHit.y &&
    cy <= leftArrowHit.y + leftArrowHit.h
  ) {
    return { type: "prev" };
  }
  if (
    cx >= rightArrowHit.x &&
    cx <= rightArrowHit.x + rightArrowHit.w &&
    cy >= rightArrowHit.y &&
    cy <= rightArrowHit.y + rightArrowHit.h
  ) {
    return { type: "next" };
  }
  return null;
}

function drawTranslucentArrow(ctx, cx, cy, dir) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(18, 16, 14, 0.34)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "rgba(255, 248, 232, 0.52)";
  ctx.stroke();

  ctx.beginPath();
  const s = 11;
  if (dir === "prev") {
    ctx.moveTo(cx + s * 0.45, cy - s);
    ctx.lineTo(cx - s * 0.55, cy);
    ctx.lineTo(cx + s * 0.45, cy + s);
  } else {
    ctx.moveTo(cx - s * 0.45, cy - s);
    ctx.lineTo(cx + s * 0.55, cy);
    ctx.lineTo(cx - s * 0.45, cy + s);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = "rgba(255, 250, 240, 0.92)";
  ctx.stroke();
  ctx.restore();
}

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
function makePaperBase(isLeft, scale = 1) {
  const key = `${isLeft ? "left" : "right"}_${scale}`;
  const W = LOGICAL_PAGE_W * scale;
  const H = LOGICAL_PAGE_H * scale;
  if (!cachedPaperTemplates[key]) {
    const tpl = document.createElement("canvas");
    tpl.width = W;
    tpl.height = H;
    const tCtx = tpl.getContext("2d");
    tCtx.save();
    tCtx.scale(scale, scale);

    // Subtle cotton-vellum paper radial gradient (warm cream center -> softly aged edge)
    const paperGrad = tCtx.createRadialGradient(
      LOGICAL_PAGE_W * 0.5,
      LOGICAL_PAGE_H * 0.48,
      140,
      LOGICAL_PAGE_W * 0.5,
      LOGICAL_PAGE_H * 0.5,
      780
    );
    paperGrad.addColorStop(0, "#FCF8EE");
    paperGrad.addColorStop(0.7, "#F7EEDC");
    paperGrad.addColorStop(1, "#EDE0C5");
    tCtx.fillStyle = paperGrad;
    tCtx.fillRect(0, 0, LOGICAL_PAGE_W, LOGICAL_PAGE_H);

    // Faint laid-paper vertical micro-lines
    tCtx.fillStyle = "rgba(115, 86, 44, 0.022)";
    for (let x = 24; x < LOGICAL_PAGE_W; x += 22) {
      tCtx.fillRect(x, 0, 1, LOGICAL_PAGE_H);
    }

    // Subtle deterministic cotton fiber speckles
    let seed = isLeft ? 7919 : 6553;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2200; i++) {
      const fx = rand() * LOGICAL_PAGE_W;
      const fy = rand() * LOGICAL_PAGE_H;
      tCtx.fillStyle = rand() > 0.5 ? "rgba(120, 92, 52, 0.032)" : "rgba(255, 255, 255, 0.06)";
      tCtx.fillRect(fx, fy, 1.5, 1.5);
    }

    // Multi-stop center spine gutter crease shadow
    const spineGrad = isLeft
      ? tCtx.createLinearGradient(760, 0, 900, 0)
      : tCtx.createLinearGradient(0, 0, 140, 0);
    if (isLeft) {
      spineGrad.addColorStop(0, "rgba(0,0,0,0)");
      spineGrad.addColorStop(0.65, "rgba(48,32,14,0.08)");
      spineGrad.addColorStop(0.88, "rgba(38,24,10,0.26)");
      spineGrad.addColorStop(1, "rgba(24,14,6,0.48)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(760, 0, 140, LOGICAL_PAGE_H);
    } else {
      spineGrad.addColorStop(0, "rgba(24,14,6,0.48)");
      spineGrad.addColorStop(0.12, "rgba(38,24,10,0.26)");
      spineGrad.addColorStop(0.35, "rgba(48,32,14,0.08)");
      spineGrad.addColorStop(1, "rgba(0,0,0,0)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(0, 0, 140, LOGICAL_PAGE_H);
    }

    // Delicate binding thread stitch marks right inside gutter margin
    tCtx.strokeStyle = "rgba(92, 68, 38, 0.25)";
    tCtx.lineWidth = 1.5;
    const stitchX = isLeft ? 888 : 12;
    for (let sy = 90; sy < LOGICAL_PAGE_H - 90; sy += 44) {
      tCtx.beginPath();
      tCtx.moveTo(stitchX, sy);
      tCtx.lineTo(stitchX, sy + 16);
      tCtx.stroke();
    }

    // Subtle outer edge aging & double brass archival border rules
    tCtx.strokeStyle = "rgba(154, 116, 20, 0.36)";
    tCtx.lineWidth = 2;
    tCtx.strokeRect(36, 36, 828, 1128);
    tCtx.strokeStyle = "rgba(154, 116, 20, 0.16)";
    tCtx.lineWidth = 1;
    tCtx.strokeRect(43, 43, 814, 1114);

    tCtx.restore();
    cachedPaperTemplates[key] = tpl;
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(cachedPaperTemplates[key], 0, 0);
  if (scale !== 1) {
    ctx.scale(scale, scale);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

function drawPhotoMountCorners(ctx, x, y, w, h) {
  const c = 18;
  ctx.save();
  ctx.fillStyle = "#3B2F23";
  ctx.strokeStyle = "rgba(198, 161, 91, 0.65)";
  ctx.lineWidth = 1.2;

  const corners = [
    [[x, y], [x + c, y], [x, y + c]],
    [[x + w, y], [x + w - c, y], [x + w, y + c]],
    [[x, y + h], [x + c, y + h], [x, y + h - c]],
    [[x + w, y + h], [x + w - c, y + h], [x + w, y + h - c]],
  ];
  for (const pts of corners) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    ctx.lineTo(pts[1][0], pts[1][1]);
    ctx.lineTo(pts[2][0], pts[2][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Create Left Page texture: Contents intro OR Mounted Archival Gallery
 */
function createLeftPageTexture({ mode, photoUrl, photoIdx, galleryUrls = [] }) {
  const scale = mode === "event" ? LEFT_CANVAS_SCALE : 1;
  const { canvas, ctx } = makePaperBase(true, scale);
  const ink = "#1C1712";
  const muted = "#4A4338";
  const gold = "#9A7414";

  if (mode === "contents") {
    ctx.fillStyle = gold;
    ctx.font = "bold 28px monospace";
    ctx.fillText("AAC // ARCHIVE EDITION", 64, 110);

    ctx.fillStyle = ink;
    ctx.font = "italic bold 84px Georgia, serif";
    ctx.fillText("Table of", 64, 268);
    ctx.fillStyle = gold;
    ctx.fillText("Contents", 64, 362);

    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(64, 410);
    ctx.lineTo(350, 410);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = "600 34px sans-serif";
    drawWrappedText(
      ctx,
      "Explore flagship symposiums, national hackathons, research lab inaugurations, and technical conclaves hosted by the Advanced Academic Center at GRIET.",
      64,
      492,
      770,
      50,
      8
    );

    ctx.fillStyle = gold;
    ctx.font = "bold 24px monospace";
    ctx.fillText("CLICK AN EVENT IN THE SIDE BOOK OR PRESS NEXT", 64, 1110);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Event Left Page: Archival Mounted Photo + Translucent Arrows + Clickable Mounted Thumbnails
  const rawGallery = Array.isArray(galleryUrls) ? galleryUrls.filter(Boolean) : [];
  const activeUrl = photoUrl || rawGallery[0] || "/images/pic.webp";
  const uniquePhotos = Array.from(new Set([activeUrl, ...rawGallery])).filter(Boolean);
  const galleryList = (rawGallery.length > 1 ? rawGallery : uniquePhotos).slice(0, 6);

  const { showThumbs, mainFrame, thumbSlots, leftArrowHit, rightArrowHit } = getLeftGalleryLayout(galleryList.length);

  // Subtle recessed gallery mat border on the cotton paper
  ctx.fillStyle = "rgba(228, 214, 186, 0.42)";
  ctx.fillRect(mainFrame.x, mainFrame.y, mainFrame.w, mainFrame.h);
  ctx.strokeStyle = "rgba(154, 116, 20, 0.34)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mainFrame.x, mainFrame.y, mainFrame.w, mainFrame.h);

  const drawMainOverlayArrows = () => {
    if (!showThumbs) return;
    drawTranslucentArrow(ctx, leftArrowHit.cx, leftArrowHit.cy, "prev");
    drawTranslucentArrow(ctx, rightArrowHit.cx, rightArrowHit.cy, "next");
  };

  if (showThumbs) {
    thumbSlots.forEach((slot, i) => {
      const isCurrent = galleryList[i] === activeUrl || (photoIdx % galleryList.length === i && !galleryList.includes(activeUrl));
      ctx.fillStyle = "rgba(232, 218, 190, 0.5)";
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.strokeStyle = isCurrent ? "#C87F32" : "rgba(154, 116, 20, 0.35)";
      ctx.lineWidth = isCurrent ? 5 : 1.5;
      ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const drawMountedContainImage = (img, dx, dy, dw, dh, { withCorners = false, mountPad = 7, afterDraw } = {}) => {
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const innerW = dw - mountPad * 2;
    const innerH = dh - mountPad * 2;
    const imgAspect = iw / ih;
    const boxAspect = innerW / innerH;
    let rw = innerW;
    let rh = innerH;
    if (imgAspect > boxAspect) {
      rh = innerW / imgAspect;
    } else {
      rw = innerH * imgAspect;
    }
    const rx = dx + (dw - rw) / 2;
    const ry = dy + (dh - rh) / 2;

    // Reset slot matte cleanly before shadow + cream museum mount frame + uncropped image
    ctx.fillStyle = "#F0E5CC";
    ctx.fillRect(dx, dy, dw, dh);

    const mx = rx - mountPad;
    const my = ry - mountPad;
    const mw = rw + mountPad * 2;
    const mh = rh + mountPad * 2;

    ctx.save();
    ctx.shadowColor = "rgba(32, 22, 10, 0.28)";
    ctx.shadowBlur = withCorners ? 18 : 10;
    ctx.shadowOffsetX = withCorners ? 2 : 1;
    ctx.shadowOffsetY = withCorners ? 6 : 3;
    ctx.fillStyle = "#FAF6EC";
    ctx.fillRect(mx, my, mw, mh);
    ctx.restore();

    ctx.strokeStyle = "rgba(110, 86, 48, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(mx, my, mw, mh);

    ctx.drawImage(img, 0, 0, iw, ih, rx, ry, rw, rh);

    if (withCorners) {
      drawPhotoMountCorners(ctx, mx - 2, my - 2, mw + 4, mh + 4);
    }
    if (afterDraw) afterDraw();
  };

  const paintContainWithCache = (srcUrl, dx, dy, dw, dh, opts) => {
    loadSharedCachedImage(srcUrl, (img) => {
      drawMountedContainImage(img, dx, dy, dw, dh, opts);
      tex.needsUpdate = true;
    });
  };

  drawMainOverlayArrows();
  paintContainWithCache(activeUrl, mainFrame.x + 6, mainFrame.y + 6, mainFrame.w - 12, mainFrame.h - 12, {
    withCorners: true,
    mountPad: 8,
    afterDraw: drawMainOverlayArrows,
  });

  thumbSlots.forEach((slot, i) => {
    const isCurrent = galleryList[i] === activeUrl || (photoIdx % galleryList.length === i && !galleryList.includes(activeUrl));
    paintContainWithCache(galleryList[i], slot.x + 4, slot.y + 4, slot.w - 8, slot.h - 8, {
      withCorners: false,
      mountPad: 4,
      afterDraw: () => {
        if (isCurrent) {
          ctx.strokeStyle = "#C87F32";
          ctx.lineWidth = 5;
          ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
        }
      },
    });
  });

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
    ctx.font = "bold 28px monospace";
    ctx.fillText("INDEX // CHAPTERS", 68, 102);

    let y = 182;
    items.slice(0, 8).forEach((ev, idx) => {
      ctx.fillStyle = gold;
      ctx.font = "bold 30px monospace";
      ctx.fillText(String(idx + 1).padStart(2, "0"), 68, y);

      ctx.fillStyle = ink;
      ctx.font = "bold 34px sans-serif";
      const title = (ev.title || ev.event || "Event").slice(0, 30);
      ctx.fillText(title, 138, y);

      ctx.fillStyle = muted;
      ctx.font = "bold 23px monospace";
      ctx.fillText(ev.date || "AAC EVENT", 138, y + 36);

      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(68, y + 56);
      ctx.lineTo(836, y + 56);
      ctx.stroke();

      y += 106;
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Event Right Page: Commemorative Monograph Typography & Drop Cap Layout
  ctx.fillStyle = muted;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`FOLIO ${String(eventIdx + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`, 836, 90);
  ctx.textAlign = "left";

  ctx.fillStyle = "#1C1712";
  ctx.font = "bold 52px Georgia, serif";
  let y = drawWrappedText(ctx, eventItem?.title || eventItem?.event || "AAC Event", 68, 148, 768, 60, 2);

  // Ornamental gold diamond rule under headline
  y += 10;
  ctx.strokeStyle = "rgba(154, 116, 20, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(68, y);
  ctx.lineTo(436, y);
  ctx.moveTo(468, y);
  ctx.lineTo(836, y);
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(452, y - 6);
  ctx.lineTo(459, y);
  ctx.lineTo(452, y + 6);
  ctx.lineTo(445, y);
  ctx.closePath();
  ctx.fill();

  y += 40;
  ctx.fillStyle = "#8D343B";
  ctx.font = "bold 26px monospace";
  ctx.fillText(`DATE:   ${eventItem?.date || "2024–2025"}`, 68, y);
  y += 38;
  if (eventItem?.venue || eventItem?.location) {
    ctx.fillStyle = muted;
    ctx.font = "bold 25px monospace";
    ctx.fillText(`VENUE:  ${eventItem.venue || eventItem.location}`, 68, y);
    y += 38;
  }
  if (eventItem?.participants) {
    ctx.fillStyle = muted;
    ctx.font = "bold 25px monospace";
    ctx.fillText(`TEAM:   ${eventItem.participants}`, 68, y);
    y += 38;
  }

  y += 12;
  const summaryText = String(eventItem?.description || eventItem?.content || "").trim();
  const detailText = String(eventItem?.detailedDescription || "").trim();
  let storyBody = detailText;
  if (summaryText && detailText && detailText !== summaryText && !detailText.toLowerCase().includes(summaryText.toLowerCase().slice(0, 40))) {
    if (summaryText.length < 70) {
      ctx.fillStyle = "#5A4A36";
      ctx.font = "italic bold 25px Georgia, serif";
      ctx.fillText(summaryText, 68, y + 6);
      y += 38;
    } else {
      storyBody = `${summaryText}\n\n${detailText}`;
    }
  } else if (!detailText) {
    storyBody = summaryText || "Official event hosted by the Advanced Academic Center at GRIET.";
  }

  ctx.fillStyle = "#231E18";
  drawFullStoryText(ctx, storyBody, 68, y, 768, 1076);

  // Subtle running folio hairline rule & footer
  ctx.strokeStyle = "rgba(154, 116, 20, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(68, 1096);
  ctx.lineTo(836, 1096);
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.font = "bold 22px monospace";
  ctx.fillText("ADVANCED ACADEMIC CENTER • GRIET HYDERABAD", 68, 1128);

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
    const geo = new THREE.PlaneGeometry(2.54, 3.44, 28, 1);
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
      <mesh ref={meshRef} geometry={geometry} visible={false} raycast={() => null} castShadow>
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
  galleryUrls,
  photoIdx,
  photoCount,
  flipTrigger,
  flipDir,
  isDarkTheme,
  onOpenFromCover,
  onSelectPhoto,
  onStepPhoto,
}) {
  const bookGroupRef = useRef();
  const coverPivotRef = useRef();
  // Rotate around Z axis (+PI = opened flat onto left side, underneath the Left Page!)
  const coverOpenTarget = bookState === "cover" ? 0 : Math.PI;

  const coverTexture = useMemo(() => createCoverTexture(), []);
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);
  const pageEdgeTex = useMemo(() => createPageEdgeTexture(), []);
  const leftPageGeo = useMemo(() => buildCurvedPageGeometry(2.72, 3.50, true, 24), []);
  const rightPageGeo = useMemo(() => buildCurvedPageGeometry(2.54, 3.44, false, 24), []);

  useEffect(() => {
    return () => {
      leftPageGeo.dispose();
      rightPageGeo.dispose();
    };
  }, [leftPageGeo, rightPageGeo]);

  useEffect(() => {
    if (!Array.isArray(galleryUrls)) return;
    galleryUrls.slice(0, 6).forEach((url) => {
      if (url) loadSharedCachedImage(url);
    });
  }, [galleryUrls]);

  const leftTexture = useMemo(() => {
    if (bookState === "cover") return null;
    return createLeftPageTexture({
      mode: bookState === "contents" ? "contents" : "event",
      photoUrl,
      galleryUrls,
      photoIdx,
    });
  }, [bookState, photoUrl, galleryUrls, photoIdx]);

  useEffect(() => {
    return () => {
      if (leftTexture) leftTexture.dispose();
    };
  }, [leftTexture]);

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

  useEffect(() => {
    return () => {
      if (rightTexture) rightTexture.dispose();
    };
  }, [rightTexture]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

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
  const brassTrim = "#C6A15B";

  const visibleGalleryCount = useMemo(() => {
    if (!Array.isArray(galleryUrls)) return Math.max(1, photoCount || 1);
    return Math.min(6, Math.max(1, galleryUrls.filter(Boolean).length));
  }, [galleryUrls, photoCount]);

  return (
    <group ref={bookGroupRef} rotation={[0.04, 0, 0]}>
      {/* RIGHT SIDE: Leather Back Hardcover + Brass Corner Caps + Striated Stacked Page Block */}
      <RoundedBox args={[2.98, 0.08, 3.86]} radius={0.025} position={[1.49, -0.22, 0]} receiveShadow castShadow>
        <meshStandardMaterial color={coverColor} roughness={0.68} metalness={0.14} bumpMap={leatherBump} bumpScale={0.015} />
      </RoundedBox>
      {/* Back Cover Outer Brass Corner Protectors (flush mitered fit) */}
      {[-1.835, 1.835].map((cz) => (
        <mesh key={`bc-${cz}`} position={[2.885, -0.22, cz]}>
          <boxGeometry args={[0.195, 0.088, 0.195]} />
          <meshStandardMaterial color={brassTrim} metalness={0.78} roughness={0.28} />
        </mesh>
      ))}

      {/* Stepped Page Layers on Right Side with Fine Paper Sheet Edge Texture */}
      {[
        { w: 2.74, d: 3.64, y: -0.14, c: "#CBB78F" },
        { w: 2.70, d: 3.60, y: -0.09, c: "#DAC9A6" },
        { w: 2.66, d: 3.56, y: -0.04, c: "#E7D9BC" },
        { w: 2.62, d: 3.52, y: 0.01, c: "#EFE4CC" },
        { w: 2.58, d: 3.48, y: 0.08, c: pageStackColor },
      ].map((layer, idx) => (
        <RoundedBox
          key={`r-${idx}`}
          args={[layer.w, 0.055, layer.d]}
          radius={0.01}
          position={[layer.w / 2 + 0.02, layer.y, 0]}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial map={pageEdgeTex} color={layer.c} roughness={0.86} />
        </RoundedBox>
      ))}

      {/* LEFT SIDE: Striated Left Page Stack & Gently Arched Interactive Gallery Page */}
      {bookState !== "cover" && (
        <>
          {[
            { w: 2.90, d: 3.68, y: -0.14, c: "#CBB78F" },
            { w: 2.86, d: 3.64, y: -0.09, c: "#DAC9A6" },
            { w: 2.82, d: 3.60, y: -0.04, c: "#E7D9BC" },
            { w: 2.78, d: 3.56, y: 0.01, c: "#EFE4CC" },
            { w: 2.74, d: 3.52, y: 0.07, c: pageStackColor },
          ].map((layer, idx) => (
            <RoundedBox
              key={`l-${idx}`}
              args={[layer.w, 0.055, layer.d]}
              radius={0.01}
              position={[-(layer.w / 2 + 0.02), layer.y, 0]}
              receiveShadow
              castShadow
            >
              <meshStandardMaterial map={pageEdgeTex} color={layer.c} roughness={0.86} />
            </RoundedBox>
          ))}
          {leftTexture && (
            <mesh
              geometry={leftPageGeo}
              position={[-1.40, 0.125, 0]}
              receiveShadow
              onPointerMove={(e) => {
                if (bookState !== "event") return;
                const hit = hitTestLeftPage(e.uv, visibleGalleryCount);
                document.body.style.cursor = hit ? "pointer" : "auto";
              }}
              onPointerOut={() => {
                document.body.style.cursor = "auto";
              }}
              onClick={(e) => {
                if (bookState !== "event" || e.delta > 6) return;
                const hit = hitTestLeftPage(e.uv, visibleGalleryCount);
                if (!hit) return;
                e.stopPropagation();
                if (hit.type === "prev") {
                  onStepPhoto?.(-1);
                } else if (hit.type === "next") {
                  onStepPhoto?.(1);
                } else if (hit.type === "thumb") {
                  onSelectPhoto?.(hit.index);
                }
              }}
            >
              <meshStandardMaterial map={leftTexture} roughness={0.84} side={THREE.DoubleSide} />
            </mesh>
          )}
        </>
      )}

      {/* RIGHT TOP ARCHED PAGE FACE (Event Story / Contents Index) */}
      {bookState !== "cover" && rightTexture && (
        <mesh geometry={rightPageGeo} position={[1.31, 0.125, 0]} receiveShadow>
          <meshStandardMaterial map={rightTexture} roughness={0.84} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* CENTER SPINE WITH LEATHER TEXTURE, RAISED RIBS, WOVEN HEADBANDS & BOOKMARK RIBBON */}
      <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.2, 3.86, 20, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={coverColor} roughness={0.62} metalness={0.2} bumpMap={leatherBump} bumpScale={0.014} />
      </mesh>
      {[-1.35, -0.48, 0.48, 1.35].map((rz) => (
        <mesh key={`rib-${rz}`} position={[0, -0.075, rz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.212, 0.212, 0.055, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#181512" roughness={0.5} metalness={0.28} />
        </mesh>
      ))}
      {[-1.82, 1.82].map((hz) => (
        <mesh key={`hb-${hz}`} position={[0, 0.085, hz]}>
          <boxGeometry args={[0.16, 0.035, 0.06]} />
          <meshStandardMaterial color={goldTrim} roughness={0.65} />
        </mesh>
      ))}
      <mesh position={[0, 0.115, 1.88]} rotation={[0.26, 0, 0]} castShadow>
        <boxGeometry args={[0.095, 0.018, 0.62]} />
        <meshStandardMaterial color={goldTrim} roughness={0.45} metalness={0.35} />
      </mesh>

      {/* ANIMATED FRONT HARDCOVER (Leather Grain + Brass Corners hinged at Spine x = 0) */}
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
        <RoundedBox args={[2.98, 0.08, 3.86]} radius={0.025} position={[1.49, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={coverColor} roughness={0.66} metalness={0.16} bumpMap={leatherBump} bumpScale={0.015} />
        </RoundedBox>
        {[-1.835, 1.835].map((cz) => (
          <mesh key={`fc-${cz}`} position={[2.885, 0, cz]}>
            <boxGeometry args={[0.195, 0.088, 0.195]} />
            <meshStandardMaterial color={brassTrim} metalness={0.78} roughness={0.28} />
          </mesh>
        ))}
        <mesh position={[1.49, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.84, 3.72]} />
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
    // Allow smooth auto-transition whenever bookState changes
    autoMoveUntil.current = performance.now() + 2600;
  }, [bookState]);

  useFrame((_, delta) => {
    if (isUserInteracting.current) return;

    if (bookState === "cover") {
      targetPos.set(0.24, 3.98, 4.02);
    } else if (bookState === "contents") {
      targetPos.set(0, 5.45, 1.62);
    } else {
      // Full-width canvas lets open spread zoom closer while keeping all 4 book borders unclipped
      targetPos.set(0, 5.78, 0.84);
    }

    if (performance.now() > autoMoveUntil.current && camera.position.distanceTo(targetPos) < 0.02) {
      return;
    }

    camera.position.lerp(targetPos, Math.min(1, delta * 5.0));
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
  galleryUrls,
  photoIdx,
  photoCount,
  flipTrigger,
  flipDir,
  onOpenFromCover,
  onSelectPhoto,
  onStepPhoto,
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

  const initialCameraPos = useMemo(
    () => (bookState === "cover" ? [0.24, 3.98, 4.02] : bookState === "contents" ? [0, 5.45, 1.62] : [0, 5.78, 0.84]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <div ref={containerRef} className="w-full h-[620px] sm:h-[760px] lg:h-[860px] rounded-2xl overflow-hidden relative">
      <BookWebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 1.5]}
          frameloop={inView ? "always" : "never"}
          gl={{ powerPreference: "low-power", antialias: true }}
          camera={{ position: initialCameraPos, fov: 43 }}
        >
        <ambientLight intensity={isDarkTheme ? 0.68 : 0.86} />
        <directionalLight
          position={[4.5, 8.5, 4.5]}
          intensity={isDarkTheme ? 1.55 : 1.75}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />
        <pointLight position={[-4.5, 4.8, 1.8]} intensity={0.65} color="#E8B968" />

        <PhysicalBookModel
          bookState={bookState}
          items={items}
          activeIdx={activeIdx}
          photoUrl={photoUrl}
          galleryUrls={galleryUrls}
          photoIdx={photoIdx}
          photoCount={photoCount}
          flipTrigger={flipTrigger}
          flipDir={flipDir}
          isDarkTheme={isDarkTheme}
          onOpenFromCover={onOpenFromCover}
          onSelectPhoto={onSelectPhoto}
          onStepPhoto={onStepPhoto}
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
