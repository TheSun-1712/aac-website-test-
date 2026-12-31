import React, { useRef, useMemo, useEffect, useState, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const LOGICAL_W = 1000;
const LOGICAL_H = 1340;
const LEFT_CANVAS_SCALE = 1.25;
const RIGHT_CANVAS_SCALE = 1.15;
const PAGE_W = 2.72;
const PAGE_H = 3.64;

let activeCanvasInvalidate = null;
function notifyCanvasInvalidate() {
  try {
    activeCanvasInvalidate?.();
  } catch {
    // ignore invalidation errors
  }
}

function getBookFontFamily() {
  if (typeof window === "undefined") {
    return "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif";
  }
  try {
    const target = document.querySelector("main") || document.documentElement;
    const mw = getComputedStyle(target).getPropertyValue("--font-merriweather").trim();
    return mw
      ? `${mw}, 'Palatino Linotype', 'Book Antiqua', Georgia, serif`
      : "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif";
  } catch {
    return "'Palatino Linotype', 'Book Antiqua', Georgia, serif";
  }
}

/**
 * Draw wrapped headline text onto 2D canvas and return final Y
 */
function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 12) {
  const words = String(text || "").split(/\s+/);
  let line = "";
  let linesDrawn = 0;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    if (ctx.measureText(testLine).width > maxWidth && n > 0) {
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
 * Draw crisp book narrative paragraphs inside [startY, maxBottomY] with clean drop-cap alignment
 */
function drawFullStoryText(ctx, text, x, startY, maxWidth, maxBottomY) {
  const cleanText =
    String(text || "").trim() ||
    "Official event hosted by the Advanced Academic Center at GRIET.";
  const paragraphs = cleanText
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const availH = Math.max(200, maxBottomY - startY);
  const fontSizes = [35, 32, 29, 27, 24, 22];
  const bookSerif = getBookFontFamily();

  const firstPara = paragraphs[0] || "";
  const hasDropCap = /^[A-Za-z]/.test(firstPara) && firstPara.length >= 45;
  const dropChar = hasDropCap ? firstPara[0].toUpperCase() : "";
  const restFirstPara = hasDropCap ? firstPara.slice(1) : firstPara;

  let chosenSize = 22;
  let chosenBlocks = [];
  let chosenDropIndent = 0;

  for (const size of fontSizes) {
    const lineH = Math.round(size * 1.46);
    const paraGap = Math.round(size * 0.54);
    const dropPx = Math.round(lineH * 1.72);
    let dropIndent = 0;
    if (hasDropCap) {
      ctx.font = `bold ${dropPx}px ${bookSerif}`;
      dropIndent = Math.ceil(ctx.measureText(dropChar).width) + 3;
    }

    ctx.font = `400 ${size}px ${bookSerif}`;
    const blocks = [];
    let totalH = 0;

    for (let pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      const rawPara = pIdx === 0 && hasDropCap ? restFirstPara : paragraphs[pIdx];
      const words = rawPara.split(/\s+/).filter(Boolean);
      let line = "";
      const pLines = [];
      for (let i = 0; i < words.length; i++) {
        const lineIdx = pLines.length;
        const availLineW =
          pIdx === 0 && hasDropCap && lineIdx < 2
            ? Math.max(160, maxWidth - dropIndent)
            : maxWidth;
        const test = line ? `${line} ${words[i]}` : words[i];
        if (ctx.measureText(test).width > availLineW && line) {
          pLines.push(line);
          line = words[i];
        } else {
          line = test;
        }
      }
      if (line) pLines.push(line);
      if (pIdx === 0 && hasDropCap && pLines.length < 2) pLines.push("");
      blocks.push(pLines);
      totalH +=
        pLines.length * lineH + (pIdx < paragraphs.length - 1 ? paraGap : 0);
    }

    chosenSize = size;
    chosenBlocks = blocks;
    chosenDropIndent = dropIndent;
    if (totalH <= availH) break;
  }

  const lineH = Math.round(chosenSize * 1.46);
  const paraGap = Math.round(chosenSize * 0.54);
  const dropPx = Math.round(lineH * 1.72);

  let y = startY;
  for (let bIdx = 0; bIdx < chosenBlocks.length; bIdx++) {
    const pLines = chosenBlocks[bIdx];
    if (bIdx === 0 && hasDropCap) {
      ctx.save();
      ctx.fillStyle = "#7F1D2B";
      ctx.font = `bold ${dropPx}px ${bookSerif}`;
      ctx.fillText(dropChar, x, y + Math.round(lineH * 1.24));
      ctx.restore();
    }

    ctx.font = `400 ${chosenSize}px ${bookSerif}`;
    for (let lIdx = 0; lIdx < pLines.length; lIdx++) {
      const lineX =
        bIdx === 0 && hasDropCap && lIdx < 2 ? x + chosenDropIndent : x;
      if (
        y + lineH > maxBottomY &&
        (bIdx < chosenBlocks.length - 1 || lIdx < pLines.length - 1)
      ) {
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

// =============================================================================
// MATERIAL MAPS: LEATHER BUMP/ROUGHNESS, CRUMPLED PAPER RELIEF, OAK WOOD
// =============================================================================
let cachedCoverTexture = null;
let cachedLeatherMaps = null;
let cachedPaperReliefMaps = null;
let cachedPageEdgeTexture = null;
let cachedOakDeskTexture = null;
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
    notifyCanvasInvalidate();
  };
  img.onerror = () => {
    inFlightImageLoaders.delete(url);
  };
  img.src = url;
}

function createOakDeskTexture() {
  if (cachedOakDeskTexture) return cachedOakDeskTexture;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#1D130D";
  ctx.fillRect(0, 0, 512, 512);

  let seed = 8241;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const plankH = 128;
  for (let p = 0; p < 4; p++) {
    const y0 = p * plankH;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + plankH);
    g.addColorStop(0, p % 2 === 0 ? "#251911" : "#1F140E");
    g.addColorStop(0.5, "#2D1E14");
    g.addColorStop(1, "#180F0A");
    ctx.fillStyle = g;
    ctx.fillRect(0, y0, 512, plankH);

    for (let i = 0; i < 180; i++) {
      const fy = y0 + rand() * plankH;
      const fh = 1 + rand() * 2.2;
      ctx.fillStyle =
        rand() > 0.45
          ? `rgba(10, 6, 3, ${0.1 + rand() * 0.18})`
          : `rgba(98, 63, 36, ${0.05 + rand() * 0.12})`;
      ctx.fillRect(0, fy, 512, fh);
    }

    ctx.fillStyle = "rgba(6, 4, 2, 0.78)";
    ctx.fillRect(0, y0, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.2, 2.2);
  tex.anisotropy = 2;
  cachedOakDeskTexture = tex;
  return tex;
}

function createLeatherDetailMaps() {
  if (cachedLeatherMaps) return cachedLeatherMaps;
  const size = 256;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  bCtx.fillStyle = "#7C7C7C";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#A2A2A2";
  rCtx.fillRect(0, 0, size, size);

  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Multi-scale pebbled hide pores + faint hide crease veins
  for (let i = 0; i < 3600; i++) {
    const x = nextRand() * size;
    const y = nextRand() * size;
    const r = 0.8 + nextRand() * 1.8;
    const v = Math.floor(74 + nextRand() * 112);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();

    const rv = Math.floor(135 + nextRand() * 75);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, r, r);
  }

  for (let k = 0; k < 24; k++) {
    bCtx.strokeStyle = "rgba(48,48,48,0.28)";
    bCtx.lineWidth = 1.0 + nextRand() * 1.2;
    const x1 = nextRand() * size;
    const y1 = nextRand() * size;
    bCtx.beginPath();
    bCtx.moveTo(x1, y1);
    bCtx.quadraticCurveTo(
      x1 + (nextRand() - 0.5) * 60,
      y1 + (nextRand() - 0.5) * 60,
      x1 + (nextRand() - 0.5) * 90,
      y1 + (nextRand() - 0.5) * 90
    );
    bCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 5);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 5);

  cachedLeatherMaps = { bumpMap, roughnessMap };
  return cachedLeatherMaps;
}

/**
 * Tactile subtly crumpled cotton-rag paper bump + roughness maps
 */
function createPaperReliefMaps() {
  if (cachedPaperReliefMaps) return cachedPaperReliefMaps;
  const size = 256;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#D4D4D4";
  rCtx.fillRect(0, 0, size, size);

  let seed = 6841;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft low-frequency paper crumples & undulating waves
  for (let i = 0; i < 32; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 18 + rand() * 48;
    const bright = rand() > 0.5 ? 162 : 98;
    const grad = bCtx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, `rgba(${bright},${bright},${bright},0.22)`);
    grad.addColorStop(1, "rgba(128,128,128,0)");
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Subtle folded paper crease lines
  for (let c = 0; c < 14; c++) {
    bCtx.strokeStyle =
      rand() > 0.5 ? "rgba(175,175,175,0.22)" : "rgba(85,85,85,0.20)";
    bCtx.lineWidth = 1.2 + rand() * 1.8;
    const sx = rand() * size;
    const sy = rand() * size;
    bCtx.beginPath();
    bCtx.moveTo(sx, sy);
    bCtx.quadraticCurveTo(
      sx + (rand() - 0.5) * 100,
      sy + (rand() - 0.5) * 100,
      sx + (rand() - 0.5) * 150,
      sy + (rand() - 0.5) * 150
    );
    bCtx.stroke();
  }

  // Fine cotton rag grain
  for (let g = 0; g < 1800; g++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand() > 0.5 ? 148 : 108;
    bCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.fillRect(x, y, 1.2, 1.2);

    const rv = Math.floor(195 + rand() * 50);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, y, 1.5, 1.5);
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2.5);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2.5);

  cachedPaperReliefMaps = { bumpMap, roughnessMap };
  return cachedPaperReliefMaps;
}

function createPageEdgeTexture() {
  if (cachedPageEdgeTexture) return cachedPageEdgeTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ECE7DC";
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle =
      y % 6 === 0 ? "rgba(86, 78, 66, 0.18)" : "rgba(255, 255, 252, 0.34)";
    ctx.fillRect(0, y, size, 1.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  cachedPageEdgeTexture = tex;
  return tex;
}

/**
 * Curved static page mesh with subtle organic paper ripple along outer margins
 */
function buildCurvedPageGeometry(width, height, isLeft, segX = 32, segZ = 12) {
  const geo = new THREE.PlaneGeometry(width, height, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const localX = pos.getX(i);
    const localZ = pos.getZ(i);
    const t = isLeft ? (width / 2 - localX) / width : (localX + width / 2) / width;
    const ct = Math.max(0, Math.min(1, t));
    const archY = Math.sin(Math.pow(ct, 0.72) * Math.PI) * 0.09;
    const spineDip = (1 - Math.min(1, ct * 4.8)) * -0.045;
    // Gentle organic edge wave so pages feel softly hand-turned rather than plastic slabs
    const ripple =
      Math.sin(localX * 3.1 + localZ * 2.2) *
      Math.cos(localZ * 1.9) *
      0.0065 *
      ct;
    pos.setY(i, archY + spineDip + ripple);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// =============================================================================
// HIT-TESTING HELPERS
// =============================================================================
function getLeftGalleryLayout(count) {
  const showThumbs = count > 1;
  const mainFrame = {
    x: 68,
    y: 78,
    w: 864,
    h: showThumbs ? 884 : 1146,
  };
  const thumbSlots = [];
  if (showThumbs) {
    const visibleCount = Math.min(5, count);
    const gap = 16;
    const tw = Math.floor(
      (mainFrame.w - gap * (visibleCount - 1)) / visibleCount
    );
    const th = 190;
    const ty = mainFrame.y + mainFrame.h + 44;
    for (let i = 0; i < visibleCount; i++) {
      thumbSlots.push({
        index: i,
        x: mainFrame.x + i * (tw + gap),
        y: ty,
        w: tw,
        h: th,
      });
    }
  }
  const arrowY = mainFrame.y + (mainFrame.h - 46) / 2;
  const leftArrowHit = {
    x: mainFrame.x,
    y: Math.max(mainFrame.y, arrowY - 210),
    w: 130,
    h: 420,
    cx: mainFrame.x + 60,
    cy: arrowY,
  };
  const rightArrowHit = {
    x: mainFrame.x + mainFrame.w - 130,
    y: Math.max(mainFrame.y, arrowY - 210),
    w: 130,
    h: 420,
    cx: mainFrame.x + mainFrame.w - 60,
    cy: arrowY,
  };
  return { showThumbs, mainFrame, thumbSlots, leftArrowHit, rightArrowHit };
}

function hitTestLeftPage(uv, galleryCount) {
  if (!uv) return null;
  const cx = uv.x * LOGICAL_W;
  const cy = (1 - uv.y) * LOGICAL_H;

  if (cx <= 170 && cy >= LOGICAL_H - 170) {
    return { type: "flip-prev" };
  }

  const { showThumbs, mainFrame, thumbSlots, leftArrowHit, rightArrowHit } =
    getLeftGalleryLayout(galleryCount);

  if (showThumbs) {
    for (const slot of thumbSlots) {
      if (
        cx >= slot.x - 6 &&
        cx <= slot.x + slot.w + 6 &&
        cy >= slot.y - 10 &&
        cy <= slot.y + slot.h + 10
      ) {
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
  }

  if (
    cx >= mainFrame.x &&
    cx <= mainFrame.x + mainFrame.w &&
    cy >= mainFrame.y &&
    cy <= mainFrame.y + mainFrame.h
  ) {
    return { type: "inspect" };
  }

  return null;
}

function getContentsRowHits(itemCount) {
  const count = Math.min(16, Math.max(0, itemCount));
  const rows = [];
  if (count <= 8) {
    const startY = 235;
    const step = 122;
    for (let i = 0; i < count; i++) {
      rows.push({
        index: i,
        col: 0,
        x: 78,
        y: startY + i * step,
        w: 844,
        h: step - 14,
      });
    }
  } else {
    const leftCount = Math.ceil(count / 2);
    const startY = 235;
    const step = 124;
    for (let i = 0; i < count; i++) {
      const col = i < leftCount ? 0 : 1;
      const rowInCol = col === 0 ? i : i - leftCount;
      rows.push({
        index: i,
        col,
        x: col === 0 ? 72 : 522,
        y: startY + rowInCol * step,
        w: 416,
        h: step - 14,
      });
    }
  }
  return rows;
}

function hitTestRightPage(uv, mode, itemCount) {
  if (!uv) return null;
  const cx = uv.x * LOGICAL_W;
  const cy = (1 - uv.y) * LOGICAL_H;

  if (cx >= LOGICAL_W - 170 && cy >= LOGICAL_H - 170) {
    return { type: "flip-next" };
  }

  if (mode === "contents") {
    const rows = getContentsRowHits(itemCount);
    for (const r of rows) {
      if (
        cx >= r.x &&
        cx <= r.x + r.w &&
        cy >= r.y - 40 &&
        cy <= r.y + r.h - 28
      ) {
        return { type: "select-event", index: r.index };
      }
    }
  }

  return null;
}

function drawTranslucentArrow(ctx, cx, cy, dir) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(20, 25, 35, 0.62)";
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "rgba(200, 158, 70, 0.88)";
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
  ctx.lineWidth = 4.4;
  ctx.strokeStyle = "#FAF8F3";
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// ORNATE CHARCOAL-NAVY LEATHER & GOLD FILIGREE COVER
// =============================================================================
function drawCornerScrollwork(ctx, ox, oy, sx, sy) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = "#C89E46";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(0, 125);
  ctx.bezierCurveTo(6, 55, 22, 22, 125, 0);
  ctx.stroke();

  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, 92);
  ctx.bezierCurveTo(24, 52, 52, 24, 92, 14);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(42, 42, 16, Math.PI * 0.15, Math.PI * 1.65);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(74, 24, 9, 0, Math.PI * 1.4);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(24, 74, 9, Math.PI * 0.5, Math.PI * 1.9);
  ctx.stroke();

  ctx.fillStyle = "#C89E46";
  ctx.beginPath();
  ctx.arc(16, 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function createCoverTexture() {
  if (cachedCoverTexture) return cachedCoverTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1020;
  const ctx = canvas.getContext("2d");
  ctx.scale(0.75, 0.75);
  const bookSerif = getBookFontFamily();

  const grad = ctx.createLinearGradient(0, 0, 1024, 1360);
  grad.addColorStop(0, "#1A202D");
  grad.addColorStop(0.55, "#141923");
  grad.addColorStop(1, "#0B0E15");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1360);

  const sheen = ctx.createRadialGradient(240, 220, 40, 260, 240, 860);
  sheen.addColorStop(0, "rgba(255, 250, 240, 0.10)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0.22)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1024, 1360);

  ctx.strokeStyle = "#C89E46";
  ctx.lineWidth = 5.5;
  ctx.strokeRect(52, 52, 920, 1256);
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = "rgba(200, 158, 70, 0.62)";
  ctx.strokeRect(72, 72, 880, 1216);

  drawCornerScrollwork(ctx, 76, 76, 1, 1);
  drawCornerScrollwork(ctx, 948, 76, -1, 1);
  drawCornerScrollwork(ctx, 76, 1284, 1, -1);
  drawCornerScrollwork(ctx, 948, 1284, -1, -1);

  ctx.textAlign = "center";

  // Centered club emblem medallion
  ctx.strokeStyle = "rgba(200, 158, 70, 0.72)";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(512, 540, 174, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#F4EFE6";
  ctx.beginPath();
  ctx.arc(512, 540, 148, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#7F1D2B";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(512, 540, 148, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#C89E46";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(290, 774);
  ctx.lineTo(474, 774);
  ctx.moveTo(550, 774);
  ctx.lineTo(734, 774);
  ctx.stroke();
  ctx.fillStyle = "#7F1D2B";
  ctx.beginPath();
  ctx.arc(512, 774, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#F6F1E7";
  ctx.font = `bold 84px ${bookSerif}`;
  ctx.fillText("AAC EVENTS", 512, 892);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  loadSharedCachedImage("/images/logo.png", (logoImg) => {
    const iw = logoImg.naturalWidth || logoImg.width || 1;
    const ih = logoImg.naturalHeight || logoImg.height || 1;
    const h = 178;
    const w = (iw / ih) * h;
    ctx.drawImage(logoImg, 512 - w / 2, 540 - h / 2, w, h);
    tex.needsUpdate = true;
  });

  cachedCoverTexture = tex;
  return tex;
}

/**
 * Neutral Archival Paper Base with crisp typography & zero yellow cast
 */
function makePaperBase(isLeft, scale = 1) {
  const key = `${isLeft ? "left" : "right"}_${scale}`;
  const W = Math.round(LOGICAL_W * scale);
  const H = Math.round(LOGICAL_H * scale);
  if (!cachedPaperTemplates[key]) {
    const tpl = document.createElement("canvas");
    tpl.width = W;
    tpl.height = H;
    const tCtx = tpl.getContext("2d");
    tCtx.save();
    tCtx.scale(scale, scale);

    const paperGrad = tCtx.createRadialGradient(
      LOGICAL_W * 0.5,
      LOGICAL_H * 0.48,
      160,
      LOGICAL_W * 0.5,
      LOGICAL_H * 0.5,
      860
    );
    paperGrad.addColorStop(0, "#FAF8F3");
    paperGrad.addColorStop(0.74, "#F5F2EB");
    paperGrad.addColorStop(1, "#EAE6DC");
    tCtx.fillStyle = paperGrad;
    tCtx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle fibrous paper tooth & light soft crease lines
    tCtx.fillStyle = "rgba(75, 70, 62, 0.018)";
    for (let x = 26; x < LOGICAL_W; x += 24) {
      tCtx.fillRect(x, 0, 1, LOGICAL_H);
    }

    let seed = isLeft ? 7919 : 6553;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2400; i++) {
      const fx = rand() * LOGICAL_W;
      const fy = rand() * LOGICAL_H;
      tCtx.fillStyle =
        rand() > 0.5 ? "rgba(80, 72, 60, 0.025)" : "rgba(255, 255, 255, 0.055)";
      tCtx.fillRect(fx, fy, 1.5, 1.5);
    }

    // Center spine gutter crease shadow
    const spineGrad = isLeft
      ? tCtx.createLinearGradient(LOGICAL_W - 140, 0, LOGICAL_W, 0)
      : tCtx.createLinearGradient(0, 0, 140, 0);
    if (isLeft) {
      spineGrad.addColorStop(0, "rgba(0,0,0,0)");
      spineGrad.addColorStop(0.65, "rgba(32,28,24,0.06)");
      spineGrad.addColorStop(0.9, "rgba(24,20,16,0.22)");
      spineGrad.addColorStop(1, "rgba(14,12,10,0.44)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(LOGICAL_W - 140, 0, 140, LOGICAL_H);
    } else {
      spineGrad.addColorStop(0, "rgba(14,12,10,0.44)");
      spineGrad.addColorStop(0.1, "rgba(24,20,16,0.22)");
      spineGrad.addColorStop(0.35, "rgba(32,28,24,0.06)");
      spineGrad.addColorStop(1, "rgba(0,0,0,0)");
      tCtx.fillStyle = spineGrad;
      tCtx.fillRect(0, 0, 140, LOGICAL_H);
    }

    tCtx.strokeStyle = "rgba(155, 134, 88, 0.28)";
    tCtx.lineWidth = 1.8;
    tCtx.strokeRect(42, 42, LOGICAL_W - 84, LOGICAL_H - 84);

    tCtx.restore();
    cachedPaperTemplates[key] = tpl;
  }

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(cachedPaperTemplates[key], 0, 0);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

// =============================================================================
// LEFT PAGE GENERATOR
// =============================================================================
function createLeftPageTexture({ mode, photoUrl, photoIdx, galleryUrls = [] }) {
  const scale = mode === "event" ? LEFT_CANVAS_SCALE : RIGHT_CANVAS_SCALE;
  const { canvas, ctx } = makePaperBase(true, scale);
  const ink = "#1D1916";
  const muted = "#4E4740";
  const crimson = "#7F1D2B";
  const brass = "#B58E3D";
  const bookSerif = getBookFontFamily();

  if (mode === "contents") {
    const centerX = LOGICAL_W / 2;
    const midY = LOGICAL_H / 2 - 20;

    ctx.textAlign = "center";
    ctx.fillStyle = ink;
    ctx.font = `bold 96px ${bookSerif}`;
    ctx.fillText("Table of", centerX, midY - 24);

    ctx.fillStyle = brass;
    ctx.font = `italic bold 96px ${bookSerif}`;
    ctx.fillText("Contents", centerX, midY + 76);

    ctx.strokeStyle = brass;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(centerX - 165, midY + 132);
    ctx.lineTo(centerX + 165, midY + 132);
    ctx.stroke();

    ctx.textAlign = "left";

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  const rawGallery = Array.isArray(galleryUrls)
    ? galleryUrls.filter((u) => u && !/coming[-_\s]?soon|placeholder/i.test(u))
    : [];
  const activeUrl = photoUrl || rawGallery[0] || "/images/pic.webp";
  const uniquePhotos = Array.from(new Set([activeUrl, ...rawGallery])).filter(Boolean);
  const galleryList = (rawGallery.length > 1 ? rawGallery : uniquePhotos).slice(0, 5);

  const { showThumbs, mainFrame, thumbSlots, leftArrowHit, rightArrowHit } =
    getLeftGalleryLayout(galleryList.length);

  const drawContainedPlate = (
    img,
    dx,
    dy,
    dw,
    dh,
    { isHero = false, isActiveThumb = false } = {}
  ) => {
    const padSide = isHero ? 18 : 9;
    const padTop = isHero ? 18 : 9;
    const padBottom = isHero ? 18 : 9;
    const innerW = dw - padSide * 2;
    const innerH = dh - padTop - padBottom;
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const imgAspect = iw / ih;
    const boxAspect = innerW / Math.max(1, innerH);
    let rw = innerW;
    let rh = innerH;
    if (imgAspect > boxAspect) rh = innerW / imgAspect;
    else rw = innerH * imgAspect;

    const frameW = rw + padSide * 2;
    const frameH = rh + padTop + padBottom;
    const fx = dx + (dw - frameW) / 2;
    const fy = dy + (dh - frameH) / 2;

    ctx.fillStyle = "#F5F2EB";
    ctx.fillRect(dx - 8, dy - 8, dw + 16, dh + 16);

    ctx.save();
    ctx.shadowColor = "rgba(18, 15, 12, 0.24)";
    ctx.shadowBlur = isHero ? 22 : 12;
    ctx.shadowOffsetX = isHero ? 3 : 2;
    ctx.shadowOffsetY = isHero ? 8 : 5;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(fx, fy, frameW, frameH);
    ctx.restore();

    ctx.strokeStyle = isActiveThumb ? crimson : "rgba(130, 118, 100, 0.34)";
    ctx.lineWidth = isActiveThumb ? 5 : 1.5;
    ctx.strokeRect(fx, fy, frameW, frameH);

    ctx.drawImage(img, 0, 0, iw, ih, fx + padSide, fy + padTop, rw, rh);
  };

  const drawMainOverlayControls = () => {
    if (showThumbs && leftArrowHit && rightArrowHit) {
      drawTranslucentArrow(ctx, leftArrowHit.cx, leftArrowHit.cy, "prev");
      drawTranslucentArrow(ctx, rightArrowHit.cx, rightArrowHit.cy, "next");
    }
    ctx.fillStyle = "rgba(127, 29, 43, 0.68)";
    ctx.font = `italic bold 22px ${bookSerif}`;
    ctx.fillText("<- drag / click prev", 68, LOGICAL_H - 64);
  };

  ctx.fillStyle = "rgba(220, 214, 202, 0.45)";
  ctx.fillRect(mainFrame.x + 12, mainFrame.y + 12, mainFrame.w - 24, mainFrame.h - 24);
  drawMainOverlayControls();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  loadSharedCachedImage(activeUrl, (img) => {
    drawContainedPlate(img, mainFrame.x, mainFrame.y, mainFrame.w, mainFrame.h, {
      isHero: true,
    });
    drawMainOverlayControls();
    tex.needsUpdate = true;
  });

  if (showThumbs) {
    thumbSlots.forEach((slot, i) => {
      const isCurrent =
        galleryList[i] === activeUrl ||
        (photoIdx % galleryList.length === i && !galleryList.includes(activeUrl));
      loadSharedCachedImage(galleryList[i], (img) => {
        drawContainedPlate(img, slot.x, slot.y, slot.w, slot.h, {
          isHero: false,
          isActiveThumb: isCurrent,
        });
        tex.needsUpdate = true;
      });
    });
  }

  return tex;
}

// =============================================================================
// RIGHT PAGE GENERATOR
// =============================================================================
function createRightPageTexture({ mode, items, eventItem, eventIdx }) {
  const { canvas, ctx } = makePaperBase(false, RIGHT_CANVAS_SCALE);
  const ink = "#1D1916";
  const muted = "#4E4740";
  const crimson = "#7F1D2B";
  const brass = "#B58E3D";
  const bookSerif = getBookFontFamily();

  const drawBottomCornerCue = () => {
    ctx.save();
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(127, 29, 43, 0.72)";
    ctx.font = `italic bold 22px ${bookSerif}`;
    ctx.fillText("drag / click to turn ->", LOGICAL_W - 68, LOGICAL_H - 64);
    ctx.textAlign = "left";
    ctx.restore();
  };

  if (mode === "contents") {
    ctx.fillStyle = crimson;
    ctx.font = "bold 24px monospace";
    ctx.fillText(`INDEX // ALL ${items.length} CHAPTERS`, 74, 128);

    const rows = getContentsRowHits(items.length);
    const twoCol = items.length > 8;

    rows.forEach((r) => {
      const ev = items[r.index];
      const titleRaw = ev?.title || ev?.event || "AAC Event";
      const maxChars = twoCol ? 23 : 36;
      const title =
        titleRaw.length > maxChars ? `${titleRaw.slice(0, maxChars - 1)}…` : titleRaw;

      ctx.fillStyle = brass;
      ctx.font = `bold ${twoCol ? 24 : 30}px ${bookSerif}`;
      ctx.fillText(String(r.index + 1).padStart(2, "0"), r.x, r.y);

      ctx.fillStyle = ink;
      ctx.font = `bold ${twoCol ? 26 : 33}px ${bookSerif}`;
      ctx.fillText(title, r.x + (twoCol ? 44 : 68), r.y);

      ctx.fillStyle = crimson;
      ctx.font = `italic ${twoCol ? 20 : 24}px ${bookSerif}`;
      ctx.fillText(
        ev?.date || "AAC EVENT",
        r.x + (twoCol ? 44 : 68),
        r.y + (twoCol ? 32 : 36)
      );

      ctx.strokeStyle = "rgba(155, 134, 88, 0.28)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y + (twoCol ? 54 : 58));
      ctx.lineTo(r.x + r.w, r.y + (twoCol ? 54 : 58));
      ctx.stroke();
    });

    drawBottomCornerCue();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  ctx.fillStyle = muted;
  ctx.font = `italic 24px ${bookSerif}`;
  ctx.textAlign = "right";
  ctx.fillText(
    `Folio ${String(eventIdx + 1).padStart(2, "0")} of ${String(items.length).padStart(2, "0")}`,
    LOGICAL_W - 72,
    100
  );
  ctx.textAlign = "left";

  ctx.fillStyle = ink;
  ctx.font = `bold 54px ${bookSerif}`;
  let y = drawWrappedText(
    ctx,
    eventItem?.title || eventItem?.event || "AAC Event",
    74,
    166,
    LOGICAL_W - 148,
    62,
    2
  );

  y += 12;
  ctx.strokeStyle = "rgba(181, 142, 61, 0.72)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(74, y);
  ctx.lineTo(LOGICAL_W - 74, y);
  ctx.stroke();

  y += 46;
  ctx.fillStyle = crimson;
  ctx.font = `italic bold 30px ${bookSerif}`;
  ctx.fillText(eventItem?.date || "AAC ARCHIVE", 74, y, LOGICAL_W - 148);

  const venueLine =
    eventItem?.venue || eventItem?.location || "GRIET Campus, Hyderabad";
  y += 40;
  ctx.fillStyle = muted;
  ctx.font = `italic 26px ${bookSerif}`;
  ctx.fillText(`Venue: ${venueLine}`, 74, y, LOGICAL_W - 148);

  if (eventItem?.participants) {
    y += 36;
    ctx.fillStyle = muted;
    ctx.font = `italic 25px ${bookSerif}`;
    ctx.fillText(`Cohort: ${eventItem.participants}`, 74, y, LOGICAL_W - 148);
  }

  y += 44;
  const summaryText = String(
    eventItem?.description || eventItem?.content || ""
  ).trim();
  const detailText = String(eventItem?.detailedDescription || "").trim();
  let storyBody = detailText;
  if (
    summaryText &&
    detailText &&
    detailText !== summaryText &&
    !detailText.toLowerCase().includes(summaryText.toLowerCase().slice(0, 40))
  ) {
    storyBody = `${summaryText}\n\n${detailText}`;
  } else if (!detailText) {
    storyBody =
      summaryText ||
      "Official event hosted by the Advanced Academic Center at GRIET.";
  }

  ctx.fillStyle = ink;
  drawFullStoryText(ctx, storyBody, 74, y, LOGICAL_W - 148, LOGICAL_H - 135);

  ctx.strokeStyle = "rgba(181, 142, 61, 0.35)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(74, LOGICAL_H - 108);
  ctx.lineTo(LOGICAL_W - 74, LOGICAL_H - 108);
  ctx.stroke();

  ctx.fillStyle = brass;
  ctx.font = "bold 21px monospace";
  ctx.fillText("ADVANCED ACADEMIC CENTER  •  GRIET", 74, LOGICAL_H - 64);

  drawBottomCornerCue();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// =============================================================================
// REAL-TIME INTERACTIVE S-CURVE FOLDING SHEET (BOTH PRINTED SIDES ALWAYS LIVE)
// =============================================================================
function InteractiveFoldingSheet({
  foldStateRef,
  frontTexture,
  backTexture,
  paperReliefMaps,
  yOffset,
  onAnimationCommit,
}) {
  const groupRef = useRef();
  const frontMatRef = useRef();
  const backMatRef = useRef();

  const { frontGeo, backGeo, frontOrig } = useMemo(() => {
    const segX = 20;
    const segZ = 8;
    const fGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segX, segZ);
    fGeo.rotateX(-Math.PI / 2);
    fGeo.translate(PAGE_W / 2, 0, 0);
    const fOrig = new Float32Array(fGeo.attributes.position.array);

    const bGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, segX, segZ);
    bGeo.rotateX(-Math.PI / 2);
    bGeo.translate(PAGE_W / 2, 0, 0);
    const uvAttr = bGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setX(i, 1 - uvAttr.getX(i));
    }
    uvAttr.needsUpdate = true;
    const idx = bGeo.index;
    for (let i = 0; i < idx.count; i += 3) {
      const b = idx.getX(i + 1);
      const c = idx.getX(i + 2);
      idx.setX(i + 1, c);
      idx.setX(i + 2, b);
    }
    idx.needsUpdate = true;

    return { frontGeo: fGeo, backGeo: bGeo, frontOrig: fOrig };
  }, []);

  useEffect(() => {
    return () => {
      frontGeo.dispose();
      backGeo.dispose();
    };
  }, [frontGeo, backGeo]);

  useFrame((state, delta) => {
    const fs = foldStateRef.current;
    if (!groupRef.current) return;

    if (!fs.active) {
      groupRef.current.visible = false;
      return;
    }

    state.invalidate();

    // Spring smoothly toward targetProgress when user releases mouse or clicks Next/Prev
    if (!fs.isDragging && fs.targetProgress !== null) {
      const speed = 4.6;
      const diff = fs.targetProgress - fs.progress;
      if (Math.abs(diff) <= delta * speed) {
        fs.progress = fs.targetProgress;
        const commitTarget =
          fs.targetProgress >= 0.5 ? fs.targetSpread : fs.fromSpread;
        fs.active = false;
        fs.targetProgress = null;
        groupRef.current.visible = false;
        onAnimationCommit?.(commitTarget);
        return;
      } else {
        fs.progress += Math.sign(diff) * delta * speed;
      }
    }

    groupRef.current.visible = true;
    const sheetAngleP = fs.dir === "next" ? fs.progress : 1 - fs.progress;

    const posF = frontGeo.attributes.position;
    const posB = backGeo.attributes.position;
    for (let i = 0; i < posF.count; i++) {
      const ox = frontOrig[i * 3];
      const oz = frontOrig[i * 3 + 2];
      const u = Math.max(0, Math.min(1, ox / PAGE_W));
      const v = (oz + PAGE_H / 2) / PAGE_H;

      const cornerLead = 0.20 * v * Math.sin(sheetAngleP * Math.PI);
      const localP = Math.max(
        0,
        Math.min(1, sheetAngleP + cornerLead * Math.pow(u, 1.3))
      );
      const angle = localP * Math.PI;

      const bendWave =
        Math.sin(u * Math.PI * 0.92) * Math.sin(localP * Math.PI) * 0.30;
      const cornerLift =
        Math.pow(u, 2.2) * (0.12 * v) * Math.sin(localP * Math.PI);
      // Subtle paper ripple on curving page
      const paperWave =
        Math.sin(ox * 2.8 + oz * 2.0) * 0.005 * Math.sin(localP * Math.PI);

      const rX =
        Math.cos(angle) * ox - Math.sin(angle) * (bendWave + cornerLift);
      const rY =
        Math.sin(angle) * ox + Math.cos(angle) * (bendWave + cornerLift);
      const cupY =
        Math.sin(u * Math.PI) * Math.sin(localP * Math.PI) * 0.25 + paperWave;

      posF.setXYZ(i, rX, rY + cupY, oz);
      posB.setXYZ(i, rX, rY + cupY - 0.0025, oz);
    }
    posF.needsUpdate = true;
    posB.needsUpdate = true;
    frontGeo.computeVertexNormals();
    backGeo.computeVertexNormals();

    if (frontMatRef.current && frontTexture && frontMatRef.current.map !== frontTexture) {
      frontMatRef.current.map = frontTexture;
      frontMatRef.current.needsUpdate = true;
    }
    if (backMatRef.current && backTexture && backMatRef.current.map !== backTexture) {
      backMatRef.current.map = backTexture;
      backMatRef.current.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[0, yOffset, 0]} visible={false}>
      <mesh geometry={frontGeo} raycast={() => null} castShadow>
        <meshStandardMaterial
          ref={frontMatRef}
          map={frontTexture}
          bumpMap={paperReliefMaps.bumpMap}
          bumpScale={0.011}
          roughnessMap={paperReliefMaps.roughnessMap}
          roughness={0.86}
          side={THREE.FrontSide}
        />
      </mesh>
      <mesh geometry={backGeo} raycast={() => null} castShadow>
        <meshStandardMaterial
          ref={backMatRef}
          map={backTexture}
          bumpMap={paperReliefMaps.bumpMap}
          bumpScale={0.011}
          roughnessMap={paperReliefMaps.roughnessMap}
          roughness={0.86}
          side={THREE.FrontSide}
        />
      </mesh>
    </group>
  );
}

// =============================================================================
// FULL-SCREEN STUDY DESK, UPPER-LEFT BRASS LAMP & CERAMIC MUG
// =============================================================================
function StudyDeskSurroundings() {
  const oakTex = useMemo(() => createOakDeskTexture(), []);
  const brassMat = useMemo(
    () => ({ color: "#C89E46", metalness: 0.84, roughness: 0.25 }),
    []
  );

  return (
    <group>
      {/* Full-viewport Oak Desk Planks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.34, -0.8]} receiveShadow>
        <planeGeometry args={[42, 28]} />
        <meshStandardMaterial map={oakTex} roughness={0.62} metalness={0.04} />
      </mesh>

      {/* Upper-Left Brushed Brass Architect Desk Lamp (clearly framed!) */}
      <group position={[-4.25, -0.33, -2.05]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.58, 0.11, 28]} />
          <meshStandardMaterial {...brassMat} />
        </mesh>
        <mesh position={[0, 1.32, 0]} rotation={[0, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 2.65, 14]} />
          <meshStandardMaterial color="#1B1918" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.7, 2.7, 0.56]} rotation={[0, -0.34, -1.25]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 1.6, 14]} />
          <meshStandardMaterial {...brassMat} />
        </mesh>
        <mesh position={[1.15, 2.58, 0.94]} rotation={[0.45, 0, -0.55]} castShadow>
          <coneGeometry args={[0.54, 0.62, 28, 1, true]} />
          <meshStandardMaterial {...brassMat} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[1.25, 2.42, 1.02]}>
          <sphereGeometry args={[0.14, 14, 14]} />
          <meshBasicMaterial color="#FFF4DC" />
        </mesh>
      </group>

      {/* Far Top-Left Ceramic Coffee Mug */}
      <group position={[-2.65, -0.02, -2.42]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.29, 0.6, 24]} />
          <meshStandardMaterial color="#272220" roughness={0.44} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.26, 0]}>
          <circleGeometry args={[0.28, 20]} />
          <meshStandardMaterial color="#2B160B" roughness={0.18} />
        </mesh>
        <mesh position={[0.31, 0.02, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.135, 0.032, 10, 18, Math.PI]} />
          <meshStandardMaterial color="#272220" roughness={0.44} />
        </mesh>
      </group>
    </group>
  );
}

// =============================================================================
// COMPLETE INTERACTIVE 3D PHYSICAL TOME WITH 3-SPREAD LIVE TEXTURE CACHE
// =============================================================================
function PhysicalBookModel({
  spreadIndex,
  items,
  photoIdx,
  galleryUrls,
  programTurn,
  controlsRef,
  onCommitSpread,
  onSelectPhoto,
  onStepPhoto,
  onInspectPhoto,
}) {
  const bookGroupRef = useRef();
  const coverPivotRef = useRef();
  const spreadCacheRef = useRef(new Map());
  const lastProgramTriggerRef = useRef(0);
  const [foldRenderTick, setFoldRenderTick] = useState(0);

  const foldStateRef = useRef({
    active: false,
    pendingDrag: false,
    dir: "next",
    progress: 0,
    targetProgress: null,
    isDragging: false,
    fromSpread: spreadIndex,
    targetSpread: spreadIndex,
    startX: 0,
    totalMovePx: 0,
    hitAction: null,
  });

  const bookState =
    spreadIndex === 0 ? "cover" : spreadIndex === 1 ? "contents" : "event";
  const activeIdx = Math.max(0, Math.min(items.length - 1, spreadIndex - 2));
  const coverOpenTarget = spreadIndex === 0 ? 0 : Math.PI;

  const coverTexture = useMemo(() => createCoverTexture(), []);
  const leatherMaps = useMemo(() => createLeatherDetailMaps(), []);
  const paperReliefMaps = useMemo(() => createPaperReliefMaps(), []);
  const pageEdgeTex = useMemo(() => createPageEdgeTexture(), []);
  const leftPageGeo = useMemo(
    () => buildCurvedPageGeometry(PAGE_W, PAGE_H, true, 20, 6),
    []
  );
  const rightPageGeo = useMemo(
    () => buildCurvedPageGeometry(PAGE_W, PAGE_H, false, 20, 6),
    []
  );

  // Continuous V-trough ivory center gutter bridge geo (eliminates spine gap forever!)
  const gutterBridgeGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.24, PAGE_H, 8, 2);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const u = Math.abs(lx) / 0.12;
      pos.setY(i, -0.044 + u * 0.015);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      leftPageGeo.dispose();
      rightPageGeo.dispose();
      gutterBridgeGeo.dispose();
    };
  }, [leftPageGeo, rightPageGeo, gutterBridgeGeo]);

  useEffect(() => {
    if (!Array.isArray(galleryUrls)) return;
    galleryUrls.slice(0, 6).forEach((url) => {
      if (url) loadSharedCachedImage(url);
    });
  }, [galleryUrls]);

  // Clear old spread textures whenever items array updates via Search / Filter
  const itemsSig = useMemo(
    () =>
      items
        .map((it) => it.id || it._id || it.title)
        .slice(0, 20)
        .join("|"),
    [items]
  );

  useEffect(() => {
    const cache = spreadCacheRef.current;
    cache.forEach((pair) => {
      pair.leftTex?.dispose();
      pair.rightTex?.dispose();
    });
    cache.clear();
  }, [itemsSig]);

  // Pre-bake & cache { leftTex, rightTex } for any spread index (1 = TOC, 2..N+1 = events)
  const getSpreadTextures = useCallback(
    (sIdx) => {
      if (sIdx < 1 || sIdx > items.length + 1) return null;
      const cache = spreadCacheRef.current;
      const activeEventIdx = Math.max(0, sIdx - 2);
      const pIdx = sIdx === spreadIndex ? photoIdx : 0;
      const key = `${sIdx}:${pIdx}`;

      if (!cache.has(key)) {
        if (sIdx === 1) {
          cache.set(key, {
            leftTex: createLeftPageTexture({ mode: "contents" }),
            rightTex: createRightPageTexture({ mode: "contents", items }),
          });
        } else {
          const ev = items[activeEventIdx];
          const evGallery =
            sIdx === spreadIndex && Array.isArray(galleryUrls) && galleryUrls.length > 0
              ? galleryUrls
              : Array.isArray(ev?.galleryImages) && ev.galleryImages.length > 0
                ? ev.galleryImages
                : [ev?.mainImageUrl || "/images/pic.webp"];
          const pUrl = evGallery[Math.min(pIdx, evGallery.length - 1)] || "/images/pic.webp";

          cache.set(key, {
            leftTex: createLeftPageTexture({
              mode: "event",
              photoUrl: pUrl,
              photoIdx: pIdx,
              galleryUrls: evGallery,
            }),
            rightTex: createRightPageTexture({
              mode: "event",
              items,
              eventItem: ev,
              eventIdx: activeEventIdx,
            }),
          });
        }

        // Bound cache cleanly to 6 spreads to minimize VRAM pressure
        if (cache.size > 6) {
          const oldestKey = cache.keys().next().value;
          const oldest = cache.get(oldestKey);
          cache.delete(oldestKey);
          setTimeout(() => {
            oldest?.leftTex?.dispose();
            oldest?.rightTex?.dispose();
          }, 900);
        }
      }
      return cache.get(key);
    },
    [items, spreadIndex, photoIdx, galleryUrls]
  );

  // Pre-warm adjacent spreads [spread - 1, spread, spread + 1] immediately!
  const currentPair = useMemo(
    () => (spreadIndex >= 1 ? getSpreadTextures(spreadIndex) : null),
    [spreadIndex, getSpreadTextures]
  );
  const nextPair = useMemo(
    () => (spreadIndex >= 1 && spreadIndex < items.length + 1 ? getSpreadTextures(spreadIndex + 1) : null),
    [spreadIndex, items.length, getSpreadTextures]
  );
  const prevPair = useMemo(
    () => (spreadIndex > 1 ? getSpreadTextures(spreadIndex - 1) : null),
    [spreadIndex, getSpreadTextures]
  );

  // Respond cleanly ONLY when programTurn.trigger advances (prevents snap-back after Index clicks)
  useEffect(() => {
    if (!programTurn?.trigger) return;
    if (programTurn.trigger === lastProgramTriggerRef.current) return;
    lastProgramTriggerRef.current = programTurn.trigger;
    if (programTurn.target === spreadIndex) return;
    const dir = programTurn.target > spreadIndex ? "next" : "prev";
    getSpreadTextures(programTurn.target);
    foldStateRef.current = {
      active: true,
      pendingDrag: false,
      dir,
      progress: 0.02,
      targetProgress: 1.0,
      isDragging: false,
      fromSpread: spreadIndex,
      targetSpread: programTurn.target,
      startX: 0,
      totalMovePx: 0,
      hitAction: null,
    };
    setFoldRenderTick((n) => n + 1);
    notifyCanvasInvalidate();
  }, [programTurn, spreadIndex, getSpreadTextures]);

  // Global mouse drag-and-hold page folding controller
  useEffect(() => {
    const onWinMove = (e) => {
      const fs = foldStateRef.current;
      if (!fs.isDragging) return;
      const movePx = Math.abs(e.clientX - fs.startX);
      fs.totalMovePx = Math.max(fs.totalMovePx, movePx);

      // Delay lifting the corner until drag crosses click threshold (14px over links, 7px elsewhere)
      const isControlHit =
        fs.hitAction &&
        fs.hitAction.type !== "flip-next" &&
        fs.hitAction.type !== "flip-prev";
      const dragThreshold = isControlHit ? 14 : 7;

      if (fs.pendingDrag) {
        if (movePx < dragThreshold) return;
        fs.pendingDrag = false;
        fs.active = true;
        getSpreadTextures(fs.targetSpread);
        setFoldRenderTick((n) => n + 1);
      }

      if (!fs.active) return;
      const dx = fs.dir === "next" ? fs.startX - e.clientX : e.clientX - fs.startX;
      // Hold smoothly anywhere 0.01..0.98 across 320px horizontal stroke
      fs.progress = Math.max(0.01, Math.min(0.98, dx / 320));
      notifyCanvasInvalidate();
    };

    const onWinUp = () => {
      const fs = foldStateRef.current;
      if (!fs.isDragging) return;
      fs.isDragging = false;
      fs.pendingDrag = false;
      if (controlsRef.current) controlsRef.current.enabled = true;

      // Short click (< 14px drag): execute click action reliably without snapping back
      if (fs.totalMovePx < 14) {
        if (fs.hitAction) {
          fs.active = false;
          fs.targetProgress = null;
          const act = fs.hitAction;
          fs.hitAction = null;
          if (act.type === "select-event") {
            const targetIdx = act.index + 2;
            getSpreadTextures(targetIdx);
            foldStateRef.current = {
              active: true,
              pendingDrag: false,
              dir: "next",
              progress: 0.02,
              targetProgress: 1.0,
              isDragging: false,
              fromSpread: spreadIndex,
              targetSpread: targetIdx,
              startX: 0,
              totalMovePx: 0,
              hitAction: null,
            };
            setFoldRenderTick((n) => n + 1);
            notifyCanvasInvalidate();
            return;
          } else if (act.type === "prev") {
            onStepPhoto?.(-1);
          } else if (act.type === "next") {
            onStepPhoto?.(1);
          } else if (act.type === "thumb") {
            onSelectPhoto?.(act.index);
          } else if (act.type === "inspect") {
            onInspectPhoto?.();
          } else if (act.type === "flip-next" || act.type === "flip-prev") {
            getSpreadTextures(fs.targetSpread);
            fs.active = true;
            fs.targetProgress = 1.0;
            fs.progress = Math.max(0.04, fs.progress);
            setFoldRenderTick((n) => n + 1);
          }
          notifyCanvasInvalidate();
          return;
        }
        // Clicked non-link open area of page -> spring cleanly back if lifted, else stay still
        if (fs.active) {
          fs.targetProgress = 0.0;
          notifyCanvasInvalidate();
        }
        return;
      }

      // Commit turn if dragged past 36%, else spring smoothly back without losing your spot!
      fs.targetProgress = fs.progress >= 0.36 ? 1.0 : 0.0;
      notifyCanvasInvalidate();
    };

    window.addEventListener("pointermove", onWinMove);
    window.addEventListener("pointerup", onWinUp);
    return () => {
      window.removeEventListener("pointermove", onWinMove);
      window.removeEventListener("pointerup", onWinUp);
    };
  }, [controlsRef, spreadIndex, getSpreadTextures, onStepPhoto, onSelectPhoto, onInspectPhoto]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  useFrame((state, delta) => {
    let needsMore = false;
    if (coverPivotRef.current) {
      const diff = Math.abs(coverPivotRef.current.rotation.z - coverOpenTarget);
      if (diff > 0.002) {
        coverPivotRef.current.rotation.z = THREE.MathUtils.lerp(
          coverPivotRef.current.rotation.z,
          coverOpenTarget,
          Math.min(1, delta * 5.2)
        );
        needsMore = true;
      } else {
        coverPivotRef.current.rotation.z = coverOpenTarget;
      }
    }
    if (bookGroupRef.current) {
      const targetX = spreadIndex === 0 ? -1.36 : 0;
      const diff = Math.abs(bookGroupRef.current.position.x - targetX);
      if (diff > 0.002) {
        bookGroupRef.current.position.x = THREE.MathUtils.lerp(
          bookGroupRef.current.position.x,
          targetX,
          Math.min(1, delta * 4.8)
        );
        needsMore = true;
      } else {
        bookGroupRef.current.position.x = targetX;
      }
    }
    if (needsMore) state.invalidate();
  });

  const leatherColor = "#141923";
  const crimsonRibbon = "#8E1B26";
  const brassTrim = "#C89E46";

  const progress =
    spreadIndex === 0
      ? 0
      : spreadIndex === 1
        ? 0.08
        : (activeIdx + 1) / Math.max(1, items.length);

  const rightRatio = Math.max(0.28, 1.08 - progress * 0.78);
  const leftRatio = Math.max(0.28, 0.28 + progress * 0.8);

  const layerColors = ["#D1C9BA", "#DDD7C9", "#E6E1D5", "#EFEBE1", "#F5F2EB"];
  const rightTopY = -0.18 + 4.2 * 0.045 * rightRatio;
  const leftTopY = -0.18 + 4.2 * 0.045 * leftRatio;
  // Both left and right bound spreads meet cleanly at the exact same spine crease level
  const seamAnchorY = 0.03;

  const visibleGalleryCount = useMemo(() => {
    if (!Array.isArray(galleryUrls)) return Math.max(1, galleryUrls?.length || 1);
    return Math.min(5, Math.max(1, galleryUrls.filter(Boolean).length));
  }, [galleryUrls]);

  // Determine exact live textures displayed on Left Under, Right Under, & Folding Sheet (front + back)
  void foldRenderTick;
  const fs = foldStateRef.current;
  const isFoldActive = fs.active && spreadIndex >= 1;
  const turnTargetPair = isFoldActive ? getSpreadTextures(fs.targetSpread) : null;

  let displayedLeftTex = currentPair?.leftTex || null;
  let displayedRightTex = currentPair?.rightTex || null;
  let foldingFrontTex = currentPair?.rightTex || null;
  let foldingBackTex = nextPair?.leftTex || currentPair?.leftTex || null;

  if (isFoldActive && turnTargetPair && currentPair) {
    if (fs.dir === "next") {
      displayedLeftTex = currentPair.leftTex;
      displayedRightTex = turnTargetPair.rightTex;
      foldingFrontTex = currentPair.rightTex;
      foldingBackTex = turnTargetPair.leftTex;
    } else {
      displayedLeftTex = turnTargetPair.leftTex;
      displayedRightTex = currentPair.rightTex;
      foldingFrontTex = turnTargetPair.rightTex;
      foldingBackTex = currentPair.leftTex;
    }
  } else if (prevPair && fs.dir === "prev") {
    // pre-bind reference smoothly
    void prevPair;
  }

  const startDragFold = (dir, e, hitAction) => {
    const targetSpread = dir === "next" ? spreadIndex + 1 : spreadIndex - 1;
    if (targetSpread < 1 || targetSpread > items.length + 1) {
      // Allow clicking Left page items even on first spread
      if (hitAction) {
        if (hitAction.type === "prev") onStepPhoto?.(-1);
        else if (hitAction.type === "next") onStepPhoto?.(1);
        else if (hitAction.type === "thumb") onSelectPhoto?.(hitAction.index);
        else if (hitAction.type === "inspect") onInspectPhoto?.();
      }
      return;
    }
    e.stopPropagation();
    if (controlsRef.current) controlsRef.current.enabled = false;
    foldStateRef.current = {
      active: false,
      pendingDrag: true,
      dir,
      progress: 0.01,
      targetProgress: null,
      isDragging: true,
      fromSpread: spreadIndex,
      targetSpread,
      startX: e.clientX,
      totalMovePx: 0,
      hitAction,
    };
  };

  return (
    <group ref={bookGroupRef} position={[-1.36, 0, 0]} rotation={[0.02, 0, 0]}>
      {/* Back Hardcover with Pebbled Leather Roughness + Brass Corners */}
      <mesh position={[1.51, -0.24, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.02, 0.085, 3.92]} />
        <meshStandardMaterial
          color={leatherColor}
          roughness={0.62}
          metalness={0.12}
          bumpMap={leatherMaps.bumpMap}
          bumpScale={0.022}
          roughnessMap={leatherMaps.roughnessMap}
        />
      </mesh>
      {[-1.87, 1.87].map((cz) => (
        <mesh key={`bc-${cz}`} position={[2.93, -0.24, cz]}>
          <boxGeometry args={[0.20, 0.095, 0.20]} />
          <meshStandardMaterial color={brassTrim} metalness={0.82} roughness={0.24} />
        </mesh>
      ))}

      {/* Dynamic Right Page Stack */}
      {layerColors.map((col, idx) => {
        const w = 2.82 - idx * 0.024;
        const d = 3.74 - idx * 0.026;
        return (
          <mesh
            key={`r-${idx}`}
            position={[w / 2 + 0.01, -0.17 + idx * 0.046 * rightRatio, 0]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[w, 0.052 * rightRatio, d]} />
            <meshStandardMaterial map={pageEdgeTex} color={col} roughness={0.86} />
          </mesh>
        );
      })}

      {/* Dynamic Left Page Stack & Interactive Photo Page */}
      {spreadIndex >= 1 && (
        <>
          {layerColors.map((col, idx) => {
            const w = 2.82 - idx * 0.024;
            const d = 3.74 - idx * 0.026;
            return (
              <mesh
                key={`l-${idx}`}
                position={[-(w / 2 + 0.01), -0.17 + idx * 0.046 * leftRatio, 0]}
                receiveShadow
                castShadow
              >
                <boxGeometry args={[w, 0.052 * leftRatio, d]} />
                <meshStandardMaterial map={pageEdgeTex} color={col} roughness={0.86} />
              </mesh>
            );
          })}

          {displayedLeftTex && (
            <mesh
              geometry={leftPageGeo}
              position={[-(PAGE_W / 2), seamAnchorY, 0]}
              receiveShadow
              onPointerDown={(e) => {
                if (!e.uv) return;
                const hit =
                  bookState === "event"
                    ? hitTestLeftPage(e.uv, visibleGalleryCount)
                    : e.uv.x <= 0.25 && e.uv.y <= 0.25
                      ? { type: "flip-prev" }
                      : null;
                if (spreadIndex > 1 || hit) {
                  startDragFold("prev", e, hit);
                }
              }}
              onPointerMove={(e) => {
                if (foldStateRef.current.isDragging) return;
                const hit =
                  bookState === "event"
                    ? hitTestLeftPage(e.uv, visibleGalleryCount)
                    : null;
                document.body.style.cursor =
                  hit || (e.uv && e.uv.x < 0.3 && spreadIndex > 1)
                    ? "pointer"
                    : "auto";
              }}
              onPointerOut={() => {
                if (!foldStateRef.current.isDragging) {
                  document.body.style.cursor = "auto";
                }
              }}
            >
              <meshStandardMaterial
                map={displayedLeftTex}
                bumpMap={paperReliefMaps.bumpMap}
                bumpScale={0.011}
                roughnessMap={paperReliefMaps.roughnessMap}
                roughness={0.86}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </>
      )}

      {/* Right Static Page Surface */}
      {spreadIndex >= 1 && displayedRightTex && (
        <mesh
          geometry={rightPageGeo}
          position={[PAGE_W / 2, seamAnchorY, 0]}
          receiveShadow
          onPointerDown={(e) => {
            if (!e.uv) return;
            const hit = hitTestRightPage(
              e.uv,
              bookState === "contents" ? "contents" : "event",
              items.length
            );
            startDragFold("next", e, hit);
          }}
          onPointerMove={(e) => {
            if (foldStateRef.current.isDragging) return;
            const hit = hitTestRightPage(
              e.uv,
              bookState === "contents" ? "contents" : "event",
              items.length
            );
            document.body.style.cursor =
              hit || (e.uv && e.uv.x > 0.68 && spreadIndex < items.length + 1)
                ? "grab"
                : "auto";
          }}
          onPointerOut={() => {
            if (!foldStateRef.current.isDragging) {
              document.body.style.cursor = "auto";
            }
          }}
        >
          <meshStandardMaterial
            map={displayedRightTex}
            bumpMap={paperReliefMaps.bumpMap}
            bumpScale={0.011}
            roughnessMap={paperReliefMaps.roughnessMap}
            roughness={0.86}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Continuous Paper Gutter Bridge (Eliminates Black Spine Boxes Forever!) */}
      {spreadIndex >= 1 && (
        <mesh
          geometry={gutterBridgeGeo}
          position={[0, seamAnchorY - 0.002, 0]}
          receiveShadow
        >
          <meshStandardMaterial color="#DFDAD0" roughness={0.92} />
        </mesh>
      )}

      {/* Tucked Leather Spine & Deeply Recessed Hubs (Always below paper gutter) */}
      <mesh
        position={[0, -0.25, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.17, 0.17, 3.92, 20, 1, false, 0, Math.PI]} />
        <meshStandardMaterial
          color={leatherColor}
          roughness={0.58}
          metalness={0.16}
          bumpMap={leatherMaps.bumpMap}
          bumpScale={0.018}
        />
      </mesh>

      {/* Continuous Crimson Silk Ribbon down center crease + overhanging tail */}
      {spreadIndex >= 1 && (
        <mesh position={[0, seamAnchorY - 0.03, 0]} castShadow>
          <boxGeometry args={[0.056, 0.009, 3.66]} />
          <meshStandardMaterial color={crimsonRibbon} roughness={0.55} />
        </mesh>
      )}
      <mesh position={[0, 0.02, 2.02]} rotation={[0.24, 0, 0]} castShadow>
        <boxGeometry args={[0.092, 0.012, 0.72]} />
        <meshStandardMaterial color={crimsonRibbon} roughness={0.52} />
      </mesh>

      {/* Animated Front Hardcover (Starts strictly closed at z = 0) */}
      <group
        ref={coverPivotRef}
        rotation={[0, 0, 0]}
        position={[0, spreadIndex === 0 ? 0.14 : -0.24, 0]}
        onClick={(e) => {
          if (spreadIndex === 0) {
            e.stopPropagation();
            onCommitSpread(1);
          }
        }}
      >
        <mesh position={[1.51, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.02, 0.085, 3.92]} />
          <meshStandardMaterial
            color={leatherColor}
            roughness={0.62}
            metalness={0.12}
            bumpMap={leatherMaps.bumpMap}
            bumpScale={0.022}
            roughnessMap={leatherMaps.roughnessMap}
          />
        </mesh>
        {[-1.87, 1.87].map((cz) => (
          <mesh key={`fc-${cz}`} position={[2.93, 0, cz]}>
            <boxGeometry args={[0.20, 0.095, 0.20]} />
            <meshStandardMaterial color={brassTrim} metalness={0.82} roughness={0.24} />
          </mesh>
        ))}
        <mesh position={[1.51, 0.046, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.86, 3.76]} />
          <meshStandardMaterial
            map={coverTexture}
            bumpMap={leatherMaps.bumpMap}
            bumpScale={0.012}
            roughness={0.48}
            metalness={0.16}
          />
        </mesh>
      </group>

      {/* Real-Time Dual-Sided S-Curve Folding Sheet */}
      <InteractiveFoldingSheet
        foldStateRef={foldStateRef}
        frontTexture={foldingFrontTex}
        backTexture={foldingBackTex}
        paperReliefMaps={paperReliefMaps}
        yOffset={seamAnchorY + 0.012}
        onAnimationCommit={(committed) => {
          onCommitSpread?.(committed);
          setFoldRenderTick((n) => n + 1);
        }}
      />
    </group>
  );
}

// =============================================================================
// RAISED FULL-DESK CAMERA FRAMING (LEAVES AMPLE ROOM FOR LAMP & FULL BOOK)
// =============================================================================
function CameraRig({ spreadIndex, controlsRef }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const isUserInteracting = useRef(false);
  const autoMoveUntil = useRef(0);

  useEffect(() => {
    autoMoveUntil.current = performance.now() + 2200;
    notifyCanvasInvalidate();
  }, [spreadIndex]);

  useFrame((state, delta) => {
    if (isUserInteracting.current) return;

    if (spreadIndex === 0) {
      targetPos.set(0.24, 4.75, 3.85);
      targetLook.set(0, -0.05, 0.14);
    } else if (spreadIndex === 1) {
      targetPos.set(0, 5.65, 1.85);
      targetLook.set(0, -0.05, 0.18);
    } else {
      // Shifted cleanly upward in screen Y (+0.18 Z look target) with whole bottom & lamp clearly visible
      targetPos.set(0, 5.48, 1.72);
      targetLook.set(0, -0.05, 0.18);
    }

    const posDist = camera.position.distanceTo(targetPos);
    const lookDist = controlsRef.current
      ? controlsRef.current.target.distanceTo(targetLook)
      : 0;

    if (
      (performance.now() > autoMoveUntil.current && posDist < 0.015) ||
      (posDist < 0.004 && lookDist < 0.004)
    ) {
      return;
    }

    camera.position.lerp(targetPos, Math.min(1, delta * 5.0));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(targetLook, Math.min(1, delta * 5.0));
      controlsRef.current.update();
    }
    state.invalidate();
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

function CanvasDemandBridge({ spreadIndex, photoIdx, itemsLength }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    activeCanvasInvalidate = invalidate;
    invalidate();
    return () => {
      if (activeCanvasInvalidate === invalidate) {
        activeCanvasInvalidate = null;
      }
    };
  }, [invalidate]);

  useEffect(() => {
    invalidate();
  }, [spreadIndex, photoIdx, itemsLength, invalidate]);

  return null;
}

function canCreateBookWebGLContext() {
  if (typeof document === "undefined") return false;
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      testCanvas.getContext("experimental-webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const BOOK_WEBGL_FALLBACK = (
  <div
    className="w-full h-full flex flex-col items-center justify-center text-center p-6"
    style={{
      background: "rgba(20, 25, 35, 0.92)",
      color: "#FAF8F3",
    }}
  >
    <span className="font-serif italic text-xl mb-1" style={{ color: "#C89E46" }}>
      AAC Events Chronicle
    </span>
    <span className="font-mono text-xs opacity-75">
      Use the controls below to browse event records.
    </span>
  </div>
);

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
      return BOOK_WEBGL_FALLBACK;
    }
    return this.props.children;
  }
}

export default function GarcyBook3DCanvas({
  spreadIndex = 0,
  items = [],
  photoIdx = 0,
  galleryUrls = [],
  programTurn,
  onCommitSpread,
  onSelectPhoto,
  onStepPhoto,
  onInspectPhoto,
}) {
  const [inView, setInView] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const containerRef = useRef(null);
  const controlsRef = useRef(null);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setWebglAvailable(canCreateBookWebGLContext());
      setMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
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
    () =>
      spreadIndex === 0
        ? [0.24, 4.75, 3.85]
        : spreadIndex === 1
          ? [0, 5.65, 1.85]
          : [0, 5.48, 1.72],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setIsHovering(true)}
      onPointerLeave={() => setIsHovering(false)}
      className="w-full h-screen min-h-[700px] overflow-hidden relative"
    >
      {mounted && !webglAvailable && BOOK_WEBGL_FALLBACK}
      {mounted && webglAvailable && (
      <BookWebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 1.35]}
          frameloop={inView ? "demand" : "never"}
          gl={{
            powerPreference: "default",
            antialias: true,
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          camera={{ position: initialCameraPos, fov: 38 }}
        >
          <CanvasDemandBridge
            spreadIndex={spreadIndex}
            photoIdx={photoIdx}
            itemsLength={items.length}
          />
          <color attach="background" args={["#0B0806"]} />
          <fog attach="fog" args={["#0B0806", 11, 22]} />

          {/* Clean Neutral Studio-Lamp Illumination (no yellow paper tint!) */}
          <ambientLight intensity={0.44} />
          <hemisphereLight args={["#F5F7FC", "#1A1512", 0.56]} />
          <directionalLight
            position={[-4.5, 8.2, 3.6]}
            intensity={1.58}
            color="#FFF9F2"
            castShadow
            shadow-mapSize-width={512}
            shadow-mapSize-height={512}
            shadow-camera-near={1}
            shadow-camera-far={22}
            shadow-camera-left={-6.5}
            shadow-camera-right={6.5}
            shadow-camera-top={5.5}
            shadow-camera-bottom={-5.5}
            shadow-bias={-0.0004}
          />
          <pointLight
            position={[-3.2, 2.7, -1.35]}
            intensity={3.0}
            distance={7.5}
            decay={2}
            color="#FFEBD2"
          />

          <StudyDeskSurroundings />

          <PhysicalBookModel
            spreadIndex={spreadIndex}
            items={items}
            photoIdx={photoIdx}
            galleryUrls={galleryUrls}
            programTurn={programTurn}
            controlsRef={controlsRef}
            onCommitSpread={onCommitSpread}
            onSelectPhoto={onSelectPhoto}
            onStepPhoto={onStepPhoto}
            onInspectPhoto={onInspectPhoto}
          />

          <OrbitControls
            ref={controlsRef}
            enableZoom={isHovering}
            enablePan={false}
            minDistance={3.9}
            maxDistance={7.6}
            minPolarAngle={0.22}
            maxPolarAngle={0.86}
            minAzimuthAngle={-0.32}
            maxAzimuthAngle={0.32}
            onChange={notifyCanvasInvalidate}
          />
          <CameraRig spreadIndex={spreadIndex} controlsRef={controlsRef} />
        </Canvas>
      </BookWebGLErrorBoundary>
      )}
    </div>
  );
}
