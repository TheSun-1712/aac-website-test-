import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { extractNewsCategory, formatNewsDate } from "@/components/archive/newsMetadata";
import { optimizeImageUrl } from "@/lib/placeholders";

const PRESS_GLB_PATH = "/models/news/rotary-press.glb";
const PRESS_DURATION_SEC = 3.25;

function canCreatePressWebGL() {
  if (typeof document === "undefined") return false;
  try {
    const c = document.createElement("canvas");
    const gl =
      c.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      c.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      c.getContext("experimental-webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class PressWebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const test = current ? `${current} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

/**
 * Generates an authentic high-DPI newsprint CanvasTexture featuring today's live AAC stories.
 */
function createBroadsheetTexture({ leadStory, secondaryStories = [], editionCount = 1 }) {
  const W = 1024;
  const H = 1280;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#F7F1E5");
  bg.addColorStop(0.55, "#F2EAD9");
  bg.addColorStop(1, "#EAE0CC");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 1800; i++) {
    const gx = (i * 197) % W;
    const gy = (i * 313) % H;
    ctx.fillStyle = i % 2 === 0 ? "rgba(31,27,22,0.03)" : "rgba(255,255,255,0.07)";
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Double border frame
  ctx.strokeStyle = "#1E1A16";
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.lineWidth = 1;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Masthead metadata bar
  ctx.fillStyle = "#5B5044";
  ctx.font = "bold 16px monospace";
  ctx.textAlign = "left";
  ctx.fillText(`VOL. XXII  ·  NO. ${editionCount}`, 58, 72);
  ctx.textAlign = "center";
  ctx.fillStyle = "#9E2A2B";
  ctx.fillText("LATEST PRINT EDITION  ·  GRIET HYDERABAD", W / 2, 72);
  ctx.textAlign = "right";
  ctx.fillStyle = "#5B5044";
  ctx.fillText(leadStory ? formatNewsDate(leadStory).toUpperCase() : "CURRENT", W - 58, 72);

  // Masthead Title
  ctx.textAlign = "center";
  ctx.fillStyle = "#161310";
  ctx.font = "bold 74px Georgia, 'Times New Roman', serif";
  ctx.fillText("THE AAC CHRONICLE", W / 2, 148);

  ctx.strokeStyle = "#161310";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(56, 172);
  ctx.lineTo(W - 56, 172);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, 178);
  ctx.lineTo(W - 56, 178);
  ctx.stroke();

  // Lead Story Headline Banner
  ctx.textAlign = "left";
  if (leadStory) {
    ctx.fillStyle = "#9E2A2B";
    ctx.font = "bold 18px monospace";
    ctx.fillText(
      `${extractNewsCategory(leadStory).toUpperCase()}  //  FRONT PAGE DISPATCH`,
      58,
      216
    );

    ctx.fillStyle = "#161310";
    ctx.font = "bold 46px Georgia, serif";
    const headlineLines = wrapLines(ctx, leadStory.title || "AAC Latest News", W - 120, 2);
    let hy = 272;
    headlineLines.forEach((line) => {
      ctx.fillText(line, 58, hy);
      hy += 54;
    });

    const photoX = 58;
    const photoY = hy + 12;
    const photoW = 470;
    const photoH = 330;

    ctx.fillStyle = "#E4D9C4";
    ctx.fillRect(photoX, photoY, photoW, photoH);
    ctx.strokeStyle = "#9A8B74";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(photoX, photoY, photoW, photoH);

    const copyX = 556;
    const copyW = W - copyX - 58;
    ctx.fillStyle = "#221D18";
    ctx.font = "22px Georgia, serif";
    const bodyText =
      leadStory.content ||
      leadStory.rawBody ||
      "Official field dispatch from the Advanced Academic Center at GRIET Hyderabad.";
    const copyLines = wrapLines(ctx, bodyText, copyW, 9);
    let cy = photoY + 26;
    copyLines.forEach((ln) => {
      ctx.fillText(ln, copyX, cy);
      cy += 34;
    });
  }

  // Horizontal Fold Divider + 3 Columns Below
  const foldY = 790;
  ctx.strokeStyle = "#1E1A16";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(56, foldY);
  ctx.lineTo(W - 56, foldY);
  ctx.stroke();

  const cols = secondaryStories.slice(0, 3);
  const colW = (W - 112 - 48) / 3;
  cols.forEach((st, cIdx) => {
    const cx = 56 + cIdx * (colW + 24);
    if (cIdx > 0) {
      ctx.strokeStyle = "rgba(30,26,22,0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 12, foldY + 20);
      ctx.lineTo(cx - 12, H - 64);
      ctx.stroke();
    }

    ctx.fillStyle = "#9E2A2B";
    ctx.font = "bold 14px monospace";
    ctx.fillText(formatNewsDate(st).toUpperCase(), cx, foldY + 42);

    ctx.fillStyle = "#161310";
    ctx.font = "bold 23px Georgia, serif";
    const sTitle = wrapLines(ctx, st.title || "Dispatch", colW, 3);
    let sy = foldY + 74;
    sTitle.forEach((ln) => {
      ctx.fillText(ln, cx, sy);
      sy += 28;
    });

    ctx.fillStyle = "#E4D9C4";
    ctx.fillRect(cx, sy + 8, colW, 132);
    ctx.strokeStyle = "#B8A992";
    ctx.strokeRect(cx, sy + 8, colW, 132);

    ctx.fillStyle = "#3E362E";
    ctx.font = "17px Georgia, serif";
    const snippetLines = wrapLines(ctx, st.content || st.rawBody || "", colW, 3);
    let sby = sy + 168;
    snippetLines.forEach((ln) => {
      ctx.fillText(ln, cx, sby);
      sby += 24;
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const drawContained = (img, dx, dy, dw, dh) => {
    try {
      const iw = img.naturalWidth || img.width || 1;
      const ih = img.naturalHeight || img.height || 1;
      const aspect = iw / ih;
      const boxAspect = dw / Math.max(1, dh);
      let rw = dw;
      let rh = dh;
      if (aspect > boxAspect) rh = dw / aspect;
      else rw = dh * aspect;
      const fx = dx + (dw - rw) / 2;
      const fy = dy + (dh - rh) / 2;
      ctx.drawImage(img, 0, 0, iw, ih, fx, fy, rw, rh);
      tex.needsUpdate = true;
    } catch {
      // Ignore CORS tainting on external URLs
    }
  };

  if (leadStory && (leadStory.mainImageUrl || leadStory.image)) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const headlineLines = wrapLines(ctx, leadStory.title || "AAC Latest News", W - 120, 2);
      const hy = 272 + headlineLines.length * 54;
      drawContained(img, 64, hy + 18, 458, 318);
    };
    img.src = optimizeImageUrl(leadStory.mainImageUrl || leadStory.image, 720);
  }

  cols.forEach((st, cIdx) => {
    const raw = st?.mainImageUrl || st?.image;
    if (!raw) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const cx = 56 + cIdx * (colW + 24);
      ctx.font = "bold 23px Georgia, serif";
      const sTitle = wrapLines(ctx, st.title || "Dispatch", colW, 3);
      const sy = foldY + 74 + sTitle.length * 28;
      drawContained(img, cx + 4, sy + 12, colW - 8, 124);
    };
    img.src = optimizeImageUrl(raw, 480);
  });

  return tex;
}

/**
 * Procedural Walnut Grain Texture for the full-screen 3D press delivery bed.
 */
function createWalnutBedTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#3d2413");
  grad.addColorStop(0.5, "#2b180c");
  grad.addColorStop(1, "#1e1007");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal plank seams + warm wood fibers
  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.14) * 0.5 + Math.cos(y * 0.043) * 0.5;
    ctx.fillStyle = wave > 0.25 ? "rgba(180,115,62,0.065)" : "rgba(12,6,2,0.09)";
    ctx.fillRect(0, y, 512, 1);
    if (y % 128 === 0) {
      ctx.fillStyle = "rgba(8,4,1,0.55)";
      ctx.fillRect(0, y, 512, 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/**
 * Instant procedural backup chassis shown only during the brief GLB fetch/parse (<30ms)
 * so the 3D scene NEVER suspends to an empty blank screen.
 */
function ProceduralPressBackup({ spinRefs }) {
  return (
    <group>
      {[-2.08, 2.08].map((sx) => (
        <group key={sx}>
          <mesh position={[sx, -0.58, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.24, 2.05]} />
            <meshStandardMaterial color="#2b2724" metalness={0.48} roughness={0.44} />
          </mesh>
          <mesh position={[sx, 0.12, -0.45]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 1.32, 0.34]} />
            <meshStandardMaterial color="#2b2724" metalness={0.48} roughness={0.44} />
          </mesh>
          <mesh position={[sx, 0.1, 0.42]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 1.24, 0.32]} />
            <meshStandardMaterial color="#2b2724" metalness={0.48} roughness={0.44} />
          </mesh>
          <mesh position={[sx, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.22, 1.22]} />
            <meshStandardMaterial color="#2b2724" metalness={0.48} roughness={0.44} />
          </mesh>
        </group>
      ))}
      <mesh
        ref={(el) => {
          spinRefs.current.drum = el;
        }}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.38, 0.38, 3.76, 32]} />
        <meshStandardMaterial color="#aeb6c2" metalness={0.65} roughness={0.28} />
      </mesh>
      <mesh
        ref={(el) => {
          spinRefs.current.plate = el;
        }}
        position={[0, 0.68, -0.14]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.28, 0.28, 3.76, 28]} />
        <meshStandardMaterial color="#242936" metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh
        ref={(el) => {
          spinRefs.current.spool = el;
        }}
        position={[0, 0.22, -0.92]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.32, 0.32, 3.68, 28]} />
        <meshStandardMaterial color="#EFE6D3" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.96, -0.14]} castShadow>
        <boxGeometry args={[3.84, 0.14, 0.34]} />
        <meshStandardMaterial color="#D6A146" metalness={0.65} roughness={0.28} />
      </mesh>
    </group>
  );
}

function RotaryPressAssembly({
  broadsheetTex,
  walnutTex,
  reprintKey,
  lampOn,
  onPrintingComplete,
}) {
  const [glbScene, setGlbScene] = useState(null);
  const groupRef = useRef(null);
  const spinRefs = useRef({ drum: null, plate: null, spool: null });
  const progressRef = useRef(0);
  const completedRef = useRef(false);

  // Load local GLB asynchronously WITHOUT React Suspense so Scene never blanks out
  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    loader.load(
      PRESS_GLB_PATH,
      (gltf) => {
        if (!active) return;
        gltf.scene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            // Tune metalness slightly so metals gleam cleanly under studio lights without external HDR
            if (child.material) {
              const mat = child.material.clone();
              if (mat.name === "CastIron") {
                mat.color.set("#36312d");
                mat.metalness = 0.48;
                mat.roughness = 0.42;
              } else if (mat.name === "BurnishedBrass") {
                mat.color.set("#DDA84E");
                mat.metalness = 0.62;
                mat.roughness = 0.26;
              } else if (mat.name === "BrushedSteel") {
                mat.color.set("#BCC4D0");
                mat.metalness = 0.68;
                mat.roughness = 0.25;
              } else if (mat.name === "InkedPlate") {
                mat.color.set("#252B3B");
                mat.metalness = 0.52;
                mat.roughness = 0.30;
              }
              child.material = mat;
            }
          }
        });
        setGlbScene(gltf.scene);
      },
      undefined,
      () => {
        // Keep procedural press visible if GLB ever fails to fetch
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Subdivided broadsheet plane curving cleanly out of the impression roller onto the desk
  const sheetWidth = 3.36;
  const sheetLength = 4.25;
  const { sheetGeo, origCoords } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(sheetWidth, sheetLength, 24, 52);
    const orig = new Float32Array(geo.attributes.position.array);
    return { sheetGeo: geo, origCoords: orig };
  }, []);

  useEffect(() => {
    return () => {
      sheetGeo.dispose();
    };
  }, [sheetGeo]);

  useEffect(() => {
    progressRef.current = 0;
    completedRef.current = false;
  }, [reprintKey]);

  useFrame(({ camera }, delta) => {
    const safeDelta = Math.min(delta, 0.08);
    if (progressRef.current < 1) {
      progressRef.current = Math.min(1, progressRef.current + safeDelta / PRESS_DURATION_SEC);
      // Smooth mechanical speed curve: steady roll with gentle slowdown as sheet settles
      const p = progressRef.current;
      const speed = p < 0.82 ? 5.6 : THREE.MathUtils.lerp(5.6, 1.4, (p - 0.82) / 0.18);

      if (glbScene) {
        const drum = glbScene.getObjectByName("ImpressionDrum");
        const plate = glbScene.getObjectByName("InkPlateRoller");
        const spool = glbScene.getObjectByName("PaperWebSpool");
        const gearL = glbScene.getObjectByName("DriveGearLeft");
        const gearU = glbScene.getObjectByName("DriveGearUpper");
        const wheel = glbScene.getObjectByName("Handwheel");

        if (drum) drum.rotation.x += safeDelta * speed;
        if (plate) plate.rotation.x -= safeDelta * speed * 1.35;
        if (spool) spool.rotation.x += safeDelta * speed * 0.9;
        if (gearL) gearL.rotation.x += safeDelta * speed;
        if (gearU) gearU.rotation.x -= safeDelta * speed * 1.35;
        if (wheel) wheel.rotation.x += safeDelta * speed;
      } else {
        if (spinRefs.current.drum) spinRefs.current.drum.rotation.x += safeDelta * speed;
        if (spinRefs.current.plate) spinRefs.current.plate.rotation.x -= safeDelta * speed * 1.35;
        if (spinRefs.current.spool) spinRefs.current.spool.rotation.x += safeDelta * speed * 0.9;
      }

      // Subtle camera glide down toward the unrolling broadsheet
      camera.position.y = THREE.MathUtils.lerp(2.45, 2.75, p * 0.65);
      camera.position.z = THREE.MathUtils.lerp(5.3, 4.95, p * 0.7);
      camera.lookAt(0, -0.05 - p * 0.18, 0.45 + p * 0.45);

      if (p >= 1 && !completedRef.current) {
        completedRef.current = true;
        onPrintingComplete?.();
      }
    }

    // Smoothly ease extrusion progress so last 10% lets the crisp printed sheet rest briefly
    const rawP = progressRef.current;
    const sheetProgress = Math.min(1, rawP / 0.92);
    const pos = sheetGeo.attributes.position;
    const nipRadius = 0.41;
    const deskY = -0.62;
    const extrudedLen = Math.max(0.18, sheetProgress * sheetLength);

    for (let i = 0; i < pos.count; i++) {
      const ox = origCoords[i * 3];
      const oy = origCoords[i * 3 + 1];
      const distFromTop = sheetLength * 0.5 - oy;
      const feedPos = distFromTop - (sheetLength - extrudedLen);

      if (feedPos < 0) {
        const backArc = Math.max(-Math.PI * 0.75, feedPos / nipRadius);
        const ny = Math.sin(backArc) * 0.24 + 0.04;
        const nz = -0.24 - Math.abs(Math.sin(backArc)) * 0.24;
        pos.setXYZ(i, ox, ny, nz);
      } else if (feedPos < 0.72) {
        const wrapT = feedPos / 0.72;
        const angle = (1 - wrapT) * (Math.PI * 0.48);
        const curveY = THREE.MathUtils.lerp(Math.sin(angle) * nipRadius + 0.12, deskY + 0.04, wrapT);
        const curveZ = wrapT * 0.72 + Math.cos(angle) * 0.14;
        pos.setXYZ(i, ox, curveY, curveZ);
      } else {
        const flatDist = feedPos - 0.72;
        const settleWave = Math.sin(flatDist * 2.2) * 0.018 * (1 - sheetProgress * 0.85);
        pos.setXYZ(i, ox, deskY + 0.01 + settleWave, 0.72 + flatDist * 0.94);
      }
    }
    pos.needsUpdate = true;
    sheetGeo.computeVertexNormals();
  });

  return (
    <group ref={groupRef} position={[0, 0.15, -0.55]}>
      {glbScene ? (
        <primitive object={glbScene} />
      ) : (
        <ProceduralPressBackup spinRefs={spinRefs} />
      )}

      {/* Live Inked Broadsheet Mesh Unrolling Out of the Roller */}
      <mesh geometry={sheetGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={broadsheetTex}
          roughness={0.82}
          metalness={0.02}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Expansive Dark Walnut Pressroom Delivery Table */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.66, 2.2]} receiveShadow>
        <planeGeometry args={[32, 24]} />
        <meshStandardMaterial map={walnutTex} roughness={0.78} metalness={0.06} />
      </mesh>

      {/* Warm Brass Architect Lamp Spotlight Pool */}
      <pointLight
        position={[-2.6, 2.8, 2.2]}
        intensity={lampOn ? 22 : 4}
        distance={16}
        decay={1.6}
        color="#FFE2AE"
      />
    </group>
  );
}

/**
 * Rich animated 2D Press Fallback when WebGL is disabled or context drops mid-frame.
 */
function PressCssFallback({ leadStory, lampOn, onComplete }) {
  useEffect(() => {
    const t = setTimeout(() => onComplete?.(), Math.round(PRESS_DURATION_SEC * 1000));
    return () => clearTimeout(t);
  }, [onComplete]);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-12 overflow-hidden">
      <div className="relative w-full max-w-2xl flex flex-col items-center">
        {/* Rotary Roller Housing Bar */}
        <div className="relative z-20 w-full h-16 rounded-t-2xl bg-gradient-to-b from-[#2f2925] via-[#1c1714] to-[#0f0c0a] border-2 border-[#755333] shadow-2xl flex items-center justify-between px-6">
          <div className="w-8 h-8 rounded-full border-2 border-[#d8a24a] border-dashed animate-spin" />
          <div className="h-5 flex-1 mx-4 rounded-full bg-gradient-to-b from-[#b9c1cc] via-[#6d7480] to-[#393d45] shadow-inner" />
          <div className="w-8 h-8 rounded-full border-2 border-[#d8a24a] border-dashed animate-spin" />
        </div>

        {/* Unrolling Broadsheet Animation */}
        <div
          className="relative z-10 w-[92%] aac-newsprint-sheet rounded-b-sm p-6 sm:p-10 border-x-2 border-b-2 border-[#cbbda8] shadow-[0_30px_70px_rgba(0,0,0,0.85)] overflow-hidden"
          style={{
            animation: `aacPressSheetFeed ${PRESS_DURATION_SEC}s cubic-bezier(0.22, 1, 0.36, 1) forwards`,
            filter: lampOn ? "brightness(1)" : "brightness(0.75)",
          }}
        >
          <div className="text-center border-b-2 border-[#1f1b16] pb-4">
            <p className="font-mono text-xs uppercase tracking-widest text-[#9e2a2b] font-bold">
              Rotary Press Feed · Vol. XXII
            </p>
            <h2 className="aac-font-masthead text-4xl sm:text-5xl text-[#1f1b16] mt-1">
              The AAC Chronicle
            </h2>
          </div>
          <div className="py-6 text-center space-y-3">
            <span className="inline-block font-mono text-[11px] uppercase tracking-widest text-[#9e2a2b] font-bold">
              Front Page Dispatch
            </span>
            <h3 className="aac-font-editorial text-2xl sm:text-3xl text-[#1f1b16] font-extrabold leading-tight">
              {leadStory?.title || "Printing Latest AAC Dispatch..."}
            </h3>
            <p className="aac-font-prose text-base text-[#3b332b] max-w-lg mx-auto line-clamp-3">
              {leadStory?.content || "Typesetting the complete GRIET Advanced Academic Center print edition."}
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes aacPressSheetFeed {
          0% {
            max-height: 0px;
            opacity: 0.4;
            transform: translateY(-18px);
          }
          18% {
            opacity: 1;
            transform: translateY(0px);
          }
          100% {
            max-height: 460px;
            opacity: 1;
            transform: translateY(0px);
          }
        }
      `}</style>
    </div>
  );
}

export default function PrintingPress3D({
  leadStory,
  secondaryStories = [],
  editionCount = 1,
  reprintKey = 0,
  lampOn = true,
  onComplete,
}) {
  const [mounted, setMounted] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const broadsheetTex = useMemo(
    () =>
      createBroadsheetTexture({
        leadStory,
        secondaryStories,
        editionCount,
      }),
    [leadStory, secondaryStories, editionCount]
  );

  const walnutTex = useMemo(() => createWalnutBedTexture(), []);

  useEffect(() => {
    return () => {
      broadsheetTex?.dispose();
    };
  }, [broadsheetTex]);

  useEffect(() => {
    return () => {
      walnutTex?.dispose();
    };
  }, [walnutTex]);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setWebglOk(canCreatePressWebGL());
      setMounted(true);
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const fallbackUI = (
    <PressCssFallback leadStory={leadStory} lampOn={lampOn} onComplete={onComplete} />
  );

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {!mounted && (
        <div className="w-full h-full flex items-center justify-center">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#f5bb7e]/85">
            Warming Rotary Press Rollers...
          </div>
        </div>
      )}

      {mounted && !webglOk && fallbackUI}

      {mounted && webglOk && (
        <PressWebGLErrorBoundary fallback={fallbackUI}>
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [0.22, 2.45, 5.3], fov: 40 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "default",
              failIfMajorPerformanceCaveat: false,
            }}
            onCreated={({ gl }) => {
              const handleContextLost = (e) => {
                e.preventDefault();
                setWebglOk(false);
              };
              gl.domElement?.addEventListener("webglcontextlost", handleContextLost, false);
            }}
          >
            <color attach="background" args={["#180f08"]} />
            <fog attach="fog" args={["#180f08", 8.5, 22]} />

            {/* Studio Hemisphere + Key + Rim Illumination so brass/steel/iron pop clearly */}
            <hemisphereLight args={["#FFE7BF", "#2E1A0D", 1.35]} />
            <ambientLight intensity={lampOn ? 0.55 : 0.25} color="#FFF2DC" />
            <directionalLight
              position={[-3.2, 6.2, 4.4]}
              intensity={lampOn ? 2.4 : 0.85}
              color="#FFF0D6"
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[4.5, 3.8, 2.5]} intensity={1.15} color="#E6D2B5" />

            <RotaryPressAssembly
              broadsheetTex={broadsheetTex}
              walnutTex={walnutTex}
              reprintKey={reprintKey}
              lampOn={lampOn}
              onPrintingComplete={onComplete}
            />
          </Canvas>
        </PressWebGLErrorBoundary>
      )}
    </div>
  );
}
