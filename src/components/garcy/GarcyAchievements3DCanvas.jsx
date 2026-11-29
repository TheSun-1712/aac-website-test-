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
 * Embossed Crest Texture for initial closed/hero state of the Plaque
 */
function createCrestTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1400, 960);
  grad.addColorStop(0, "#1A1610");
  grad.addColorStop(0.5, "#110E0A");
  grad.addColorStop(1, "#0B0907");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 960);

  // Double gold engraved border
  ctx.strokeStyle = "#C59B27";
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 1304, 864);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(197,155,39,0.55)";
  ctx.strokeRect(66, 66, 1268, 828);

  // Crest rings
  ctx.strokeStyle = "rgba(197,155,39,0.45)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(700, 340, 130, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(700, 340, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#E5A93C";
  ctx.font = "italic bold 76px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("AAC", 700, 365);

  ctx.fillStyle = "#FAF6ED";
  ctx.font = "bold 62px sans-serif";
  ctx.fillText("HALL OF HONORS", 700, 565);

  ctx.fillStyle = "#C59B27";
  ctx.font = "bold 24px monospace";
  ctx.fillText("NATIONAL AWARDS  •  INDIAN PATENTS  •  SCOPUS PUBLICATIONS  •  MOUS", 700, 635);

  ctx.strokeStyle = "rgba(197,155,39,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 685);
  ctx.lineTo(980, 685);
  ctx.stroke();

  ctx.fillStyle = "#C59B27";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CLICK PLAQUE OR SELECT AN HONOR TO INSPECT", 700, 790);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Constant Warm-Ivory & Gold Plaque Face Texture (independent of Light/Dark mode)
 */
function createPlaqueTexture({ item, index, total }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  // Warm ivory archival plaque face
  ctx.fillStyle = "#FAF3E3";
  ctx.fillRect(0, 0, 1400, 960);

  // Subtle parchment grain
  ctx.fillStyle = "rgba(120,90,40,0.025)";
  for (let i = 0; i < 1100; i++) {
    ctx.fillRect(Math.random() * 1400, Math.random() * 960, 2, 1);
  }

  // Engraved gold border
  ctx.strokeStyle = "#9A7414";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1328, 888);
  ctx.strokeStyle = "rgba(154,116,20,0.45)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 50, 1300, 860);

  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";

  // Left Side: Honor Photo / Seal Frame
  const px = 84;
  const py = 128;
  const pw = 500;
  const ph = 640;
  ctx.fillStyle = "#E7D9BC";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = gold;
  ctx.font = "bold 22px monospace";
  ctx.fillText(`HONOR NO. ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, 84, 102);

  ctx.fillStyle = muted;
  ctx.font = "bold 20px monospace";
  ctx.fillText((item?.tag || item?.category || "RECOGNITION").toUpperCase(), 84, 825);

  // Right Side: Citation & Details
  const rx = 636;
  const rw = 670;

  ctx.fillStyle = gold;
  ctx.font = "bold 24px monospace";
  ctx.fillText((item?.category || "HONOR").toUpperCase(), rx, 104);

  ctx.fillStyle = muted;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "right";
  ctx.fillText(String(item?.date || "AAC ARCHIVE").toUpperCase(), 1306, 104);
  ctx.textAlign = "left";

  ctx.fillStyle = ink;
  ctx.font = "bold 46px sans-serif";
  let y = drawWrappedText(ctx, item?.title || "AAC Achievement", rx, 185, rw, 56, 3);

  y += 14;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(rx, y);
  ctx.lineTo(1306, y);
  ctx.stroke();

  y += 44;
  if (item?.registry) {
    ctx.fillStyle = gold;
    ctx.font = "bold 22px monospace";
    y = drawWrappedText(ctx, `REGISTRY: ${item.registry}`, rx, y, rw, 30, 2);
    y += 16;
  }

  ctx.fillStyle = ink;
  ctx.font = "600 29px sans-serif";
  drawWrappedText(
    ctx,
    item?.desc || item?.description || item?.content || "Distinguished milestone achieved by Advanced Academic Center fellows.",
    rx,
    y + 10,
    rw,
    44,
    8
  );

  ctx.fillStyle = gold;
  ctx.font = "bold 20px monospace";
  ctx.fillText("ADVANCED ACADEMIC CENTER • HALL OF HONORS", rx, 868);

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
      // ignore
    }
  };
  img.src = item?.image || item?.mainImageUrl || "/images/AAC1.png";

  return tex;
}

function PlaqueMonolith({
  viewState, // "crest" | "honor"
  items,
  activeIdx,
  spinTrigger,
  spinDir,
  onOpenFromCrest,
}) {
  const plaqueGroupRef = useRef();
  const targetRotYRef = useRef(0);

  const crestTex = useMemo(() => createCrestTexture(), []);
  const plaqueTex = useMemo(() => {
    if (viewState === "crest" || !items[activeIdx]) return null;
    return createPlaqueTexture({
      item: items[activeIdx],
      index: activeIdx,
      total: items.length,
    });
  }, [viewState, items, activeIdx]);

  useEffect(() => {
    if (!spinTrigger) return;
    targetRotYRef.current += spinDir === "next" ? Math.PI * 2 : -Math.PI * 2;
  }, [spinTrigger, spinDir]);

  useFrame((state, delta) => {
    if (!plaqueGroupRef.current) return;
    // Smooth 360° ceremonial spin on switch + gentle levitation
    plaqueGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      plaqueGroupRef.current.rotation.y,
      targetRotYRef.current,
      Math.min(1, delta * 5.2)
    );
    const bob = Math.sin(state.clock.elapsedTime * 1.6) * 0.035;
    plaqueGroupRef.current.position.y = 0.22 + bob;
  });

  const activeTex = viewState === "crest" ? crestTex : plaqueTex || crestTex;

  return (
    <group>
      {/* STEPPED MARBLE & GOLD PEDESTAL BASE (constant contrast in both themes) */}
      <RoundedBox args={[4.4, 0.14, 2.8]} radius={0.03} position={[0, -0.58, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#16120D" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      <RoundedBox args={[3.9, 0.1, 2.35]} radius={0.025} position={[0, -0.46, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#C59B27" roughness={0.35} metalness={0.65} />
      </RoundedBox>
      <RoundedBox args={[3.5, 0.1, 1.95]} radius={0.02} position={[0, -0.36, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#1C1712" roughness={0.55} metalness={0.25} />
      </RoundedBox>

      {/* FLOATING COMMEMORATIVE PLAQUE MONOLITH */}
      <group
        ref={plaqueGroupRef}
        position={[0, 0.22, 0]}
        rotation={[viewState === "crest" ? -0.35 : -0.55, 0, 0]}
        onClick={(e) => {
          if (viewState === "crest") {
            e.stopPropagation();
            onOpenFromCrest();
          }
        }}
      >
        {/* Dark Leather / Obsidian Backing */}
        <RoundedBox args={[4.55, 3.15, 0.12]} radius={0.04} position={[0, 0, -0.14]} castShadow receiveShadow>
          <meshStandardMaterial color="#16120D" roughness={0.5} metalness={0.3} />
        </RoundedBox>

        {/* Stepped Ivory & Brass Depth Layers behind the main plaque face */}
        {[
          { w: 4.46, h: 3.06, z: -0.08, c: "#CBB78F" },
          { w: 4.40, h: 3.00, z: -0.04, c: "#E7D9BC" },
          { w: 4.34, h: 2.94, z: 0.0, c: "#FAF3E3" },
        ].map((l, i) => (
          <RoundedBox key={i} args={[l.w, l.h, 0.045]} radius={0.025} position={[0, 0, l.z]} castShadow receiveShadow>
            <meshStandardMaterial color={l.c} roughness={0.75} />
          </RoundedBox>
        ))}

        {/* Front Artwork Face */}
        <mesh position={[0, 0, 0.028]}>
          <planeGeometry args={[4.28, 2.88]} />
          <meshStandardMaterial map={activeTex} roughness={0.65} />
        </mesh>

        {/* 4 Brass Corner Pins */}
        {[
          [-2.02, 1.32],
          [2.02, 1.32],
          [-2.02, -1.32],
          [2.02, -1.32],
        ].map(([cx, cy], idx) => (
          <mesh key={idx} position={[cx, cy, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} />
            <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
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
    if (viewState === "crest") {
      targetPos.set(0.75, 2.4, 4.9);
    } else {
      targetPos.set(0, 2.6, 4.55);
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

export default function GarcyAchievements3DCanvas({
  viewState,
  items,
  activeIdx,
  spinTrigger,
  spinDir,
  onOpenFromCrest,
}) {
  const controlsRef = useRef(null);

  return (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-2xl overflow-hidden relative">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0.75, 2.4, 4.9], fov: 38 }}>
        <ambientLight intensity={0.88} />
        <directionalLight
          position={[4, 7, 6]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-4, 3, 2]} intensity={0.6} color="#E5A93C" />

        <PlaqueMonolith
          viewState={viewState}
          items={items}
          activeIdx={activeIdx}
          spinTrigger={spinTrigger}
          spinDir={spinDir}
          onOpenFromCrest={onOpenFromCrest}
        />

        <ContactShadows position={[0, -0.66, 0]} opacity={0.45} scale={11} blur={2.4} far={4} />

        <OrbitControls
          ref={controlsRef}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 5}
          maxPolarAngle={Math.PI / 2.2}
          minAzimuthAngle={-Math.PI / 5}
          maxAzimuthAngle={Math.PI / 5}
        />
        <CameraRig viewState={viewState} controlsRef={controlsRef} />
      </Canvas>
    </div>
  );
}
