import React, { useRef, useMemo, useEffect } from "react";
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

function createTrayCoverTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF3E3";
  ctx.fillRect(0, 0, 1400, 960);

  ctx.strokeStyle = "#16161A";
  ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 1316, 876);
  ctx.strokeStyle = "#9A7414";
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 58, 1284, 844);

  ctx.fillStyle = "#9A7414";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("AAC PRESS BUREAU // ARCHITECTURAL DESK", 700, 175);

  ctx.fillStyle = "#16161A";
  ctx.font = "italic bold 78px Georgia, serif";
  ctx.fillText("PRESS DISPATCH", 700, 420);

  ctx.fillStyle = "#4A4338";
  ctx.font = "bold 26px monospace";
  ctx.fillText("CURATED CLIPPINGS  •  INNOVATION BULLETINS  •  ALLIANCES", 700, 500);

  ctx.fillStyle = "#9A7414";
  ctx.font = "bold 24px monospace";
  ctx.fillText("CLICK CLIPPING OR PRESS INSPECT DISPATCH", 700, 760);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createClippingTexture({ item, index, total }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF3E3";
  ctx.fillRect(0, 0, 1400, 960);

  ctx.strokeStyle = "#16161A";
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 1328, 888);

  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";
  const dateStr = item?.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    : item?.date || "2024";

  // Top Header Strip
  ctx.fillStyle = gold;
  ctx.font = "bold 24px monospace";
  ctx.fillText(`CLIPPING ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}  •  ${(item?.categories || "PRESS").toUpperCase()}`, 76, 98);

  ctx.fillStyle = muted;
  ctx.font = "bold 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText(dateStr.toUpperCase(), 1324, 98);
  ctx.textAlign = "left";

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(76, 124);
  ctx.lineTo(1324, 124);
  ctx.stroke();

  // Headline
  ctx.fillStyle = ink;
  ctx.font = "bold 50px sans-serif";
  let y = drawWrappedText(ctx, item?.title || "AAC Press Dispatch", 76, 198, 1248, 60, 2);

  // Left Photo + Right Body
  const px = 76;
  const py = y + 20;
  const pw = 520;
  const ph = 520;
  ctx.fillStyle = "#E7D9BC";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  const rx = 640;
  const rw = 680;
  ctx.fillStyle = ink;
  ctx.font = "600 31px sans-serif";
  drawWrappedText(
    ctx,
    item?.content || item?.description || "Official press bulletin from the Advanced Academic Center at GRIET.",
    rx,
    py + 38,
    rw,
    46,
    10
  );

  ctx.fillStyle = gold;
  ctx.font = "bold 20px monospace";
  ctx.fillText("AAC PRESS BUREAU • GRIET HYDERABAD", rx, 880);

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
  img.src = item?.image || item?.mainImageUrl || "/images/pic.webp";

  return tex;
}

function PressDeskModel({ viewState, items, activeIdx, slideTrigger, onInspect }) {
  const clippingRef = useRef();
  const animProgressRef = useRef(1);

  const coverTex = useMemo(() => createTrayCoverTexture(), []);
  const clipTex = useMemo(() => {
    if (viewState === "tray" || !items[activeIdx]) return null;
    return createClippingTexture({ item: items[activeIdx], index: activeIdx, total: items.length });
  }, [viewState, items, activeIdx]);

  useEffect(() => {
    if (!slideTrigger) return;
    animProgressRef.current = 0;
  }, [slideTrigger]);

  useFrame((_, delta) => {
    if (!clippingRef.current) return;
    if (animProgressRef.current < 1) {
      animProgressRef.current = Math.min(1, animProgressRef.current + delta * 2.1);
      const t = animProgressRef.current;
      const eased = 1 - Math.pow(1 - t, 3);
      // Slide from right tray into center desk spotlight with gentle lift
      clippingRef.current.position.x = (1 - eased) * 1.9;
      clippingRef.current.position.y = 0.08 + Math.sin(eased * Math.PI) * 0.25;
      clippingRef.current.rotation.z = (1 - eased) * -0.06;
    } else {
      clippingRef.current.position.x = 0;
      clippingRef.current.position.y = 0.08;
      clippingRef.current.rotation.z = 0;
    }
  });

  const activeTex = viewState === "tray" ? coverTex : clipTex || coverTex;

  return (
    <group rotation={[0.04, 0, 0]}>
      {/* ARCHITECTURAL PRESS DESK SURFACE */}
      <RoundedBox args={[5.8, 0.14, 4.0]} radius={0.04} position={[0, -0.18, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#16120D" roughness={0.6} metalness={0.22} />
      </RoundedBox>
      {/* Gold Desk Blotter Trim */}
      <RoundedBox args={[5.45, 0.02, 3.65]} radius={0.02} position={[0, -0.1, 0]} receiveShadow>
        <meshStandardMaterial color="#231D14" roughness={0.7} />
      </RoundedBox>

      {/* SIDE STACKED CLIPPING TRAY (Visible stepped warm-ivory depth!) */}
      {[
        { x: 0.16, y: -0.06, c: "#CBB78F" },
        { x: 0.12, y: -0.03, c: "#DAC9A6" },
        { x: 0.08, y: 0.0, c: "#E7D9BC" },
        { x: 0.04, y: 0.03, c: "#F5ECDA" },
      ].map((l, i) => (
        <RoundedBox key={i} args={[4.45, 0.035, 3.05]} radius={0.01} position={[l.x, l.y, 0]} receiveShadow castShadow>
          <meshStandardMaterial color={l.c} roughness={0.85} />
        </RoundedBox>
      ))}

      {/* ACTIVE SPOTLIGHT CLIPPING WITH MAGNETIC GOLD CORNER CLIP */}
      <group
        ref={clippingRef}
        position={[0, 0.08, 0]}
        onClick={(e) => {
          if (viewState === "tray") {
            e.stopPropagation();
            onInspect();
          }
        }}
      >
        <RoundedBox args={[4.42, 0.04, 3.02]} radius={0.012} castShadow receiveShadow>
          <meshStandardMaterial color="#FAF3E3" roughness={0.8} />
        </RoundedBox>
        <mesh position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[4.38, 2.98]} />
          <meshStandardMaterial map={activeTex} roughness={0.78} />
        </mesh>
        {/* Magnetic Brass Clip at Top-Left */}
        <RoundedBox args={[0.42, 0.05, 0.16]} radius={0.01} position={[-1.8, 0.035, -1.42]} castShadow>
          <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.8} />
        </RoundedBox>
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
    if (viewState === "tray") {
      targetPos.set(0.45, 3.85, 3.85);
    } else {
      targetPos.set(0, 5.25, 0.85);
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

export default function GarcyNewsDesk3DCanvas({
  viewState,
  items,
  activeIdx,
  slideTrigger,
  onInspect,
}) {
  const controlsRef = useRef(null);

  return (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-2xl overflow-hidden relative">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0.45, 3.85, 3.85], fov: 38 }}>
        <ambientLight intensity={0.88} />
        <directionalLight position={[4, 8, 5]} intensity={1.55} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
        <pointLight position={[-4, 4, -2]} intensity={0.5} color="#E5A93C" />

        <PressDeskModel
          viewState={viewState}
          items={items}
          activeIdx={activeIdx}
          slideTrigger={slideTrigger}
          onInspect={onInspect}
        />

        <ContactShadows position={[0, -0.26, 0]} opacity={0.42} scale={12} blur={2.4} far={4} />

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
