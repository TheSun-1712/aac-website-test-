import React, { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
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
 * Folded Front Masthead Texture (visible when broadsheet is folded in half)
 */
function createFoldedMastheadTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 620;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#E8DFCC";
  ctx.fillRect(0, 0, 1400, 620);

  ctx.fillStyle = "rgba(41,37,31,0.03)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(Math.random() * 1400, Math.random() * 620, 2, 1);
  }

  // Editorial Masthead Rules (Paper Ink #29251F & Burgundy #8D343B)
  ctx.strokeStyle = "#29251F";
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 1328, 548);
  ctx.strokeStyle = "#8D343B";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, 1304, 524);

  ctx.fillStyle = "#A17A37";
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "center";
  ctx.fillText("GRIET HYDERABAD  •  ADVANCED ACADEMIC CENTER  •  PRESS ARCHIVE", 700, 110);

  ctx.strokeStyle = "#8D343B";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(90, 136);
  ctx.lineTo(1310, 136);
  ctx.stroke();

  ctx.fillStyle = "#29251F";
  ctx.font = "italic bold 86px Georgia, serif";
  ctx.fillText("THE AAC GAZETTE", 700, 245);

  ctx.strokeStyle = "#8D343B";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(90, 280);
  ctx.lineTo(1310, 280);
  ctx.stroke();

  ctx.fillStyle = "#756B5C";
  ctx.font = "bold 26px monospace";
  ctx.fillText("RESEARCH DISPATCHES  •  HACKATHON VICTORIES  •  STRATEGIC MOUS", 700, 345);

  ctx.fillStyle = "#8D343B";
  ctx.font = "bold 24px monospace";
  ctx.fillText("SELECT ANY DISPATCH FROM THE INDEX TO READ", 700, 495);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Full Broadsheet Spread Texture (Top Half = Masthead + Dateline + Headline; Bottom Half = Photo + Story)
 * Rendered across two halves so the top half folds cleanly along z = 0!
 */
function createBroadsheetHalfTextures({ item, index, total }) {
  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";

  const dateStr = item?.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
    : item?.date || "2024";

  // TOP HALF (1400 x 620): Masthead Bar + Category + Big Bold Headline
  const topCanvas = document.createElement("canvas");
  topCanvas.width = 1400;
  topCanvas.height = 620;
  const tCtx = topCanvas.getContext("2d");

  tCtx.fillStyle = "#FAF3E3";
  tCtx.fillRect(0, 0, 1400, 620);

  // Subtle bottom fold shadow
  const topFoldGrad = tCtx.createLinearGradient(0, 540, 0, 620);
  topFoldGrad.addColorStop(0, "rgba(0,0,0,0)");
  topFoldGrad.addColorStop(1, "rgba(40,28,10,0.22)");
  tCtx.fillStyle = topFoldGrad;
  tCtx.fillRect(0, 540, 1400, 80);

  tCtx.strokeStyle = "rgba(154,116,20,0.45)";
  tCtx.lineWidth = 2;
  tCtx.strokeRect(36, 36, 1328, 566);

  // Mini Masthead Header
  tCtx.fillStyle = ink;
  tCtx.font = "italic bold 42px Georgia, serif";
  tCtx.fillText("THE AAC GAZETTE", 72, 100);

  tCtx.fillStyle = gold;
  tCtx.font = "bold 22px monospace";
  tCtx.textAlign = "right";
  tCtx.fillText(
    `DISPATCH ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}  •  ${dateStr.toUpperCase()}`,
    1328,
    98
  );
  tCtx.textAlign = "left";

  tCtx.strokeStyle = ink;
  tCtx.lineWidth = 3;
  tCtx.beginPath();
  tCtx.moveTo(72, 126);
  tCtx.lineTo(1328, 126);
  tCtx.stroke();

  // Category stamp
  tCtx.fillStyle = gold;
  tCtx.font = "bold 24px monospace";
  tCtx.fillText((item?.categories || item?.category || "PRESS DISPATCH").toUpperCase(), 72, 182);

  // Bold Newspaper Headline
  tCtx.fillStyle = ink;
  tCtx.font = "bold 56px sans-serif";
  drawWrappedText(tCtx, item?.title || "AAC Press Dispatch", 72, 260, 1250, 68, 4);

  const topTex = new THREE.CanvasTexture(topCanvas);
  topTex.colorSpace = THREE.SRGBColorSpace;
  topTex.anisotropy = 8;

  // BOTTOM HALF (1400 x 620): Left Story Photo + Right Editorial Body Copy
  const botCanvas = document.createElement("canvas");
  botCanvas.width = 1400;
  botCanvas.height = 620;
  const bCtx = botCanvas.getContext("2d");

  bCtx.fillStyle = "#FAF3E3";
  bCtx.fillRect(0, 0, 1400, 620);

  const botFoldGrad = bCtx.createLinearGradient(0, 0, 0, 75);
  botFoldGrad.addColorStop(0, "rgba(40,28,10,0.22)");
  botFoldGrad.addColorStop(1, "rgba(0,0,0,0)");
  bCtx.fillStyle = botFoldGrad;
  bCtx.fillRect(0, 0, 1400, 75);

  bCtx.strokeStyle = "rgba(154,116,20,0.45)";
  bCtx.lineWidth = 2;
  bCtx.strokeRect(36, 18, 1328, 566);

  // Left: Story Photo Box
  const px = 72;
  const py = 54;
  const pw = 530;
  const ph = 490;
  bCtx.fillStyle = "#E7D9BC";
  bCtx.fillRect(px, py, pw, ph);
  bCtx.strokeStyle = gold;
  bCtx.lineWidth = 3;
  bCtx.strokeRect(px, py, pw, ph);

  // Right: Article Body Columns
  const rx = 648;
  const rw = 670;
  bCtx.fillStyle = ink;
  bCtx.font = "600 31px sans-serif";
  drawWrappedText(
    bCtx,
    item?.content || item?.description || "Official press announcement from the Advanced Academic Center at GRIET.",
    rx,
    98,
    rw,
    46,
    9
  );

  bCtx.fillStyle = muted;
  bCtx.font = "bold 20px monospace";
  bCtx.fillText("ADVANCED ACADEMIC CENTER • GRIET PRESS OFFICE", rx, 542);

  const botTex = new THREE.CanvasTexture(botCanvas);
  botTex.colorSpace = THREE.SRGBColorSpace;
  botTex.anisotropy = 8;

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
      bCtx.drawImage(img, sx, sy, sw, sh, px + 3, py + 3, pw - 6, ph - 6);
      botTex.needsUpdate = true;
    } catch {
      // ignore
    }
  };
  img.src = item?.image || item?.mainImageUrl || "/images/pic.webp";

  return { topTex, botTex };
}

/**
 * 3D Sliding/Peeling Newsprint Sheet when switching dispatches
 */
function TurningSheetMesh({ flipTrigger }) {
  const sheetRef = useRef();
  const progressRef = useRef(0);
  const activeRef = useRef(false);

  useEffect(() => {
    if (!flipTrigger) return;
    progressRef.current = 0;
    activeRef.current = true;
  }, [flipTrigger]);

  useFrame((_, delta) => {
    if (!sheetRef.current) return;
    if (!activeRef.current) {
      sheetRef.current.visible = false;
      return;
    }
    sheetRef.current.visible = true;
    progressRef.current = Math.min(1, progressRef.current + delta * 1.9);
    const t = progressRef.current;
    const eased = -(Math.cos(Math.PI * t) - 1) / 2;
    sheetRef.current.position.x = -eased * 4.2;
    sheetRef.current.position.y = 0.24 + Math.sin(eased * Math.PI) * 0.28;
    sheetRef.current.rotation.z = Math.sin(eased * Math.PI) * 0.14;
    if (t >= 1) {
      activeRef.current = false;
      sheetRef.current.visible = false;
    }
  });

  return (
    <mesh ref={sheetRef} position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
      <planeGeometry args={[4.4, 3.6]} />
      <meshStandardMaterial color="#FAF3E3" roughness={0.82} transparent opacity={0.92} />
    </mesh>
  );
}

function BroadsheetModel({
  viewState, // "folded" | "article"
  items,
  activeIdx,
  flipTrigger,
  onUnfold,
}) {
  const groupRef = useRef();
  const topPivotRef = useRef();
  // Folded = +PI (top half folded down over bottom half, showing back masthead); Unfolded = 0
  const foldTarget = viewState === "folded" ? Math.PI : 0;

  const mastheadTex = useMemo(() => createFoldedMastheadTexture(), []);
  const { topTex, botTex } = useMemo(() => {
    if (!items[activeIdx]) return { topTex: null, botTex: null };
    return createBroadsheetHalfTextures({
      item: items[activeIdx],
      index: activeIdx,
      total: items.length,
    });
  }, [items, activeIdx]);

  useFrame((_, delta) => {
    if (topPivotRef.current) {
      topPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        topPivotRef.current.rotation.x,
        foldTarget,
        Math.min(1, delta * 5.0)
      );
    }
    if (groupRef.current) {
      const targetZ = viewState === "folded" ? -0.9 : 0;
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        targetZ,
        Math.min(1, delta * 4.5)
      );
    }
  });

  return (
    <group ref={groupRef}>
      {/* STEPPED NEWSPRINT STACK BASE (Always warm ivory, visible in both Light & Dark modes) */}
      {[
        { w: 4.72, d: 3.92, y: -0.14, c: "#CBB78F" },
        { w: 4.66, d: 3.86, y: -0.09, c: "#DAC9A6" },
        { w: 4.60, d: 3.80, y: -0.04, c: "#E7D9BC" },
        { w: 4.54, d: 3.74, y: 0.02, c: "#F5ECDA" },
      ].map((l, idx) => (
        <RoundedBox key={idx} args={[l.w, 0.05, l.d]} radius={0.01} position={[0, l.y, 0]} receiveShadow castShadow>
          <meshStandardMaterial color={l.c} roughness={0.86} />
        </RoundedBox>
      ))}

      {/* BOTTOM HALF BROADSHEET (Photo + Article Copy, z = 0 to +1.85) */}
      {viewState !== "folded" && botTex && (
        <mesh position={[0, 0.055, 0.925]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.46, 1.82]} />
          <meshStandardMaterial map={botTex} roughness={0.82} />
        </mesh>
      )}

      {/* TOP HALF BROADSHEET HINGED AT HORIZONTAL CENTER CREASE (z = 0) */}
      <group
        ref={topPivotRef}
        position={[0, viewState === "folded" ? 0.14 : 0.06, 0]}
        onClick={(e) => {
          if (viewState === "folded") {
            e.stopPropagation();
            onUnfold();
          }
        }}
      >
        {/* Thin newsprint top leaf */}
        <RoundedBox args={[4.48, 0.03, 1.84]} radius={0.008} position={[0, 0, -0.92]} castShadow receiveShadow>
          <meshStandardMaterial color="#FAF3E3" roughness={0.84} />
        </RoundedBox>

        {/* Inner Top Page (Masthead + Headline when unfolded) */}
        {topTex && (
          <mesh position={[0, 0.018, -0.92]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.44, 1.80]} />
            <meshStandardMaterial map={topTex} roughness={0.82} />
          </mesh>
        )}

        {/* Outer Back Face (Folded Gazette Cover visible when folded!) */}
        <mesh position={[0, -0.018, -0.92]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.44, 1.80]} />
          <meshStandardMaterial map={mastheadTex} roughness={0.78} />
        </mesh>
      </group>

      <TurningSheetMesh flipTrigger={flipTrigger} />
    </group>
  );
}

function ShimmerLight() {
  const lightRef = useRef();
  useFrame((state) => {
    if (!lightRef.current) return;
    lightRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.7) * 3.5;
  });
  return <pointLight ref={lightRef} position={[-2, 4.2, 1]} intensity={0.65} color="#E5A93C" />;
}

function CameraRig({ viewState, controlsRef }) {
  const { camera } = useThree();
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const isInteracting = useRef(false);
  const autoMoveUntil = useRef(0);

  useEffect(() => {
    autoMoveUntil.current = performance.now() + 1200;
  }, [viewState]);

  useFrame((_, delta) => {
    if (isInteracting.current || performance.now() > autoMoveUntil.current) return;
    if (viewState === "folded") {
      targetPos.set(0.35, 3.6, 3.65);
    } else {
      targetPos.set(0, 5.45, 0.85);
    }
    camera.position.lerp(targetPos, Math.min(1, delta * 4.5));
    if (controlsRef.current) controlsRef.current.update();
  });

  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const onStart = () => { isInteracting.current = true; };
    const onEnd = () => { isInteracting.current = false; };
    ctrl.addEventListener("start", onStart);
    ctrl.addEventListener("end", onEnd);
    return () => {
      ctrl.removeEventListener("start", onStart);
      ctrl.removeEventListener("end", onEnd);
    };
  }, [controlsRef]);

  return null;
}

export default function GarcyNews3DCanvas({
  viewState,
  items,
  activeIdx,
  flipTrigger,
  onUnfold,
}) {
  const controlsRef = useRef(null);

  return (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-2xl overflow-hidden relative">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0.35, 3.6, 3.65], fov: 38 }}>
        <ambientLight intensity={0.88} />
        <directionalLight
          position={[4, 8, 5]}
          intensity={1.55}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <ShimmerLight />

        <BroadsheetModel
          viewState={viewState}
          items={items}
          activeIdx={activeIdx}
          flipTrigger={flipTrigger}
          onUnfold={onUnfold}
        />

        <ContactShadows position={[0, -0.22, 0]} opacity={0.4} scale={11} blur={2.4} far={4} />

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={0.05}
          maxPolarAngle={Math.PI / 2.4}
          minAzimuthAngle={-Math.PI / 6}
          maxAzimuthAngle={Math.PI / 6}
        />
        <CameraRig viewState={viewState} controlsRef={controlsRef} />
      </Canvas>
    </div>
  );
}
