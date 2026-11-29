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

function createFolioCoverTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1400, 960);
  grad.addColorStop(0, "#1C1712");
  grad.addColorStop(0.5, "#110E0A");
  grad.addColorStop(1, "#0B0907");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1400, 960);

  ctx.strokeStyle = "#C59B27";
  ctx.lineWidth = 5;
  ctx.strokeRect(48, 48, 1304, 864);
  ctx.strokeStyle = "rgba(197,155,39,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(66, 66, 1268, 828);

  ctx.fillStyle = "#C59B27";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ADVANCED ACADEMIC CENTER // ARCHIVAL FOLIO", 700, 190);

  ctx.fillStyle = "#FAF6ED";
  ctx.font = "bold 70px sans-serif";
  ctx.fillText("HONORS & PATENTS", 700, 420);

  ctx.fillStyle = "#C59B27";
  ctx.font = "italic 46px Georgia, serif";
  ctx.fillText("Desk Folio Edition", 700, 495);

  ctx.strokeStyle = "rgba(197,155,39,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 560);
  ctx.lineTo(980, 560);
  ctx.stroke();

  ctx.fillStyle = "#9E988A";
  ctx.font = "bold 22px monospace";
  ctx.fillText("CLICK FOLIO OR PRESS OPEN TO FLIP OVER BRASS RINGS", 700, 760);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createFolioCardTexture({ item, index, total }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 960;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#FAF3E3";
  ctx.fillRect(0, 0, 1400, 960);

  // Subtle top ring shadow
  const topGrad = ctx.createLinearGradient(0, 0, 0, 80);
  topGrad.addColorStop(0, "rgba(40,28,10,0.22)");
  topGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, 1400, 80);

  ctx.strokeStyle = "#9A7414";
  ctx.lineWidth = 3.5;
  ctx.strokeRect(38, 38, 1324, 884);

  const ink = "#16161A";
  const muted = "#4A4338";
  const gold = "#9A7414";

  // Left Photo Frame
  const px = 84;
  const py = 136;
  const pw = 500;
  const ph = 630;
  ctx.fillStyle = "#E7D9BC";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = gold;
  ctx.font = "bold 23px monospace";
  ctx.fillText(`FOLIO ${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`, 84, 104);

  ctx.fillStyle = muted;
  ctx.font = "bold 21px monospace";
  ctx.fillText((item?.tag || item?.category || "HONOR").toUpperCase(), 84, 825);

  // Right Citation Details
  const rx = 636;
  const rw = 670;

  ctx.fillStyle = gold;
  ctx.font = "bold 24px monospace";
  ctx.fillText((item?.category || "HONOR").toUpperCase(), rx, 104);

  ctx.fillStyle = muted;
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "right";
  ctx.fillText(String(item?.date || "AAC").toUpperCase(), 1306, 104);
  ctx.textAlign = "left";

  ctx.fillStyle = ink;
  ctx.font = "bold 48px sans-serif";
  let y = drawWrappedText(ctx, item?.title || "AAC Achievement", rx, 185, rw, 58, 3);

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
    y += 14;
  }

  ctx.fillStyle = ink;
  ctx.font = "600 30px sans-serif";
  drawWrappedText(
    ctx,
    item?.desc || item?.description || item?.content || "Distinguished milestone achieved by AAC fellows.",
    rx,
    y + 10,
    rw,
    45,
    8
  );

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

/**
 * Top-Hinged Flipping Card over the Brass Rings (rotates around X-axis at top edge)
 */
function FlippingTopCard({ flipTrigger, flipDir }) {
  const pivotRef = useRef();
  const meshRef = useRef();
  const progressRef = useRef(0);
  const activeRef = useRef(false);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(4.32, 2.92, 1, 20);
    g.translate(0, -2.92 / 2, 0); // Pivot at top edge (y = 0)
    return g;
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
    progressRef.current = Math.min(1, progressRef.current + delta * 1.75);
    const t = progressRef.current;
    const eased = -(Math.cos(Math.PI * t) - 1) / 2;
    const angle = flipDir === "next" ? -eased * Math.PI * 0.92 : -(1 - eased) * Math.PI * 0.92;
    pivotRef.current.rotation.x = angle;

    const pos = geo.attributes.position;
    const arch = Math.sin(eased * Math.PI) * 0.3;
    for (let i = 0; i < pos.count; i++) {
      const y = -pos.getY(i);
      const u = y / 2.92;
      pos.setZ(i, Math.sin(u * Math.PI) * arch);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();

    if (t >= 1) {
      activeRef.current = false;
      meshRef.current.visible = false;
    }
  });

  return (
    <group ref={pivotRef} position={[0, 1.46, 0.06]}>
      <mesh ref={meshRef} geometry={geo} castShadow>
        <meshStandardMaterial color="#FAF3E3" roughness={0.78} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function BrassFolioModel({ viewState, items, activeIdx, flipTrigger, flipDir, onOpen }) {
  const coverTex = useMemo(() => createFolioCoverTexture(), []);
  const cardTex = useMemo(() => {
    if (viewState === "cover" || !items[activeIdx]) return null;
    return createFolioCardTexture({ item: items[activeIdx], index: activeIdx, total: items.length });
  }, [viewState, items, activeIdx]);

  const activeTex = viewState === "cover" ? coverTex : cardTex || coverTex;

  return (
    <group rotation={[-0.36, 0, 0]} position={[0, 0.12, 0]}>
      {/* Dark Leather Easel Backing */}
      <RoundedBox args={[4.6, 3.2, 0.12]} radius={0.04} position={[0, 0, -0.18]} castShadow receiveShadow>
        <meshStandardMaterial color="#16120D" roughness={0.55} metalness={0.25} />
      </RoundedBox>

      {/* Easel Kickstand Foot */}
      <RoundedBox args={[3.8, 0.14, 1.3]} radius={0.03} position={[0, -1.56, -0.55]} rotation={[0.36, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1C1712" roughness={0.55} metalness={0.3} />
      </RoundedBox>

      {/* Stepped Warm-Ivory Card Stack Layers */}
      {[
        { w: 4.46, h: 3.06, z: -0.10, c: "#CBB78F" },
        { w: 4.40, h: 3.00, z: -0.05, c: "#E7D9BC" },
        { w: 4.34, h: 2.94, z: 0.0, c: "#FAF3E3" },
      ].map((l, i) => (
        <RoundedBox key={i} args={[l.w, l.h, 0.045]} radius={0.02} position={[0, 0, l.z]} castShadow receiveShadow>
          <meshStandardMaterial color={l.c} roughness={0.78} />
        </RoundedBox>
      ))}

      {/* Active Front Card Face */}
      <mesh
        position={[0, 0, 0.028]}
        onClick={(e) => {
          if (viewState === "cover") {
            e.stopPropagation();
            onOpen();
          }
        }}
      >
        <planeGeometry args={[4.28, 2.88]} />
        <meshStandardMaterial map={activeTex} roughness={0.68} />
      </mesh>

      {/* Twin Top Brass Binder Rings */}
      {[-1.15, 1.15].map((rx, idx) => (
        <mesh key={idx} position={[rx, 1.52, -0.02]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.16, 0.032, 16, 32]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.28} metalness={0.85} />
        </mesh>
      ))}

      <FlippingTopCard flipTrigger={flipTrigger} flipDir={flipDir} />
    </group>
  );
}

function GoldDustMotes() {
  const pointsRef = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 6.5;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 3.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.0;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.06;
    pointsRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={70} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#E5A93C" transparent opacity={0.55} sizeAttenuation />
    </points>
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
    if (viewState === "cover") {
      targetPos.set(0.65, 2.1, 4.95);
    } else {
      targetPos.set(0, 1.75, 4.75);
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

export default function GarcyAchievementsFolio3DCanvas({
  viewState,
  items,
  activeIdx,
  flipTrigger,
  flipDir,
  onOpen,
}) {
  const controlsRef = useRef(null);

  return (
    <div className="w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-2xl overflow-hidden relative">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [0.65, 2.1, 4.95], fov: 38 }}>
        <ambientLight intensity={0.88} />
        <directionalLight position={[4, 7, 6]} intensity={1.5} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
        <pointLight position={[-4, 3, 2]} intensity={0.55} color="#E5A93C" />

        <BrassFolioModel
          viewState={viewState}
          items={items}
          activeIdx={activeIdx}
          flipTrigger={flipTrigger}
          flipDir={flipDir}
          onOpen={onOpen}
        />

        <GoldDustMotes />

        <ContactShadows position={[0, -1.48, 0]} opacity={0.42} scale={11} blur={2.4} far={4} />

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
