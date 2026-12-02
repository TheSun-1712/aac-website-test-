import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AAC_3D_PALETTE } from "../AACThreeStage";
import { EXHIBITION_WINGS, ROTUNDA_ORIGIN } from "./hallLayout";

function createSignageTexture(topLabel, mainTitle, accentColor = "#C2A36B", isActive = false) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isActive ? "#342F26" : "#262722";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = isActive ? "#DDAF8D" : "#535448";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = accentColor;
  ctx.fillRect(20, 20, 10, canvas.height - 40);

  ctx.fillStyle = accentColor;
  ctx.font = "600 21px monospace";
  ctx.textAlign = "left";
  ctx.fillText(String(topLabel || "").toUpperCase(), 48, 52);

  ctx.fillStyle = "#F0EDE3";
  ctx.font = "700 32px sans-serif";
  ctx.fillText(String(mainTitle || "").slice(0, 28), 48, 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Unobstructed panoramic architectural Hall of Distinction matching the open
 * sightlines of Research's Observatory and News's Signal Room:
 * - Central stepped copper/bronze monument in foreground
 * - Illuminated pathway conduits fanning cleanly to the 4 Exhibition Bays
 * - Rear-mounted Wing Signage Arches behind bays (zero foreground occlusion)
 * - Outer perimeter dome ribs framing the architectural horizon
 */
export default function HallArchitectureGreybox({
  activeWingId = null,
  groupedCounts = {},
  onSelectWing,
  shadowsEnabled = true,
  reducedMotion = false,
}) {
  const crestRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (crestRef.current) crestRef.current.rotation.y += delta * 0.25;
    if (ringRef.current) ringRef.current.rotation.z -= delta * 0.16;
  });

  const mats = useMemo(() => {
    return {
      floorMain: new THREE.MeshStandardMaterial({
        color: "#242521",
        roughness: 0.74,
        metalness: 0.14,
      }),
      floorBay: new THREE.MeshStandardMaterial({
        color: "#2D2E28",
        roughness: 0.64,
        metalness: 0.18,
      }),
      plinthStone: new THREE.MeshStandardMaterial({
        color: "#36372F",
        roughness: 0.6,
        metalness: 0.2,
      }),
      columnMat: new THREE.MeshStandardMaterial({
        color: "#292A25",
        roughness: 0.56,
        metalness: 0.36,
      }),
      trimMat: new THREE.MeshStandardMaterial({
        color: "#886B49",
        roughness: 0.42,
        metalness: 0.68,
      }),
      copperGlow: new THREE.MeshStandardMaterial({
        color: AAC_3D_PALETTE.copperLight,
        emissive: AAC_3D_PALETTE.copper,
        emissiveIntensity: 0.55,
        roughness: 0.32,
        metalness: 0.72,
      }),
    };
  }, []);

  const signageTextures = useMemo(() => {
    const wings = {};
    EXHIBITION_WINGS.forEach((wing) => {
      const count = groupedCounts[wing.id] ?? 0;
      wings[wing.id] = createSignageTexture(
        `${wing.code} • ${count} EXHIBIT${count === 1 ? "" : "S"}`,
        wing.title,
        wing.accent,
        activeWingId === wing.id
      );
    });
    return wings;
  }, [groupedCounts, activeWingId]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  useEffect(() => {
    return () => {
      Object.values(signageTextures).forEach((t) => t && t.dispose());
    };
  }, [signageTextures]);

  const apseColumnAngles = useMemo(() => {
    const arr = [];
    for (let deg = -72; deg <= 72; deg += 18) {
      arr.push((deg * Math.PI) / 180);
    }
    return arr;
  }, []);

  return (
    <group name="hall-architecture-open">
      {/* Main Architectural Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, -2]}
        receiveShadow={shadowsEnabled}
        material={mats.floorMain}
      >
        <circleGeometry args={[34, 64]} />
      </mesh>

      {/* Graduated Aged Bronze Floor Meridian Rings */}
      {[3.8, 12.6].map((r, i) => (
        <mesh
          key={`floor-ring-${i}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[ROTUNDA_ORIGIN[0], 0.01, ROTUNDA_ORIGIN[2]]}
          material={mats.trimMat}
        >
          <ringGeometry args={[r, r + 0.09, 64]} />
        </mesh>
      ))}

      {/* Central Rotunda Dais & AAC Crest Monument (kept compact so bays behind stay open) */}
      <group position={ROTUNDA_ORIGIN} name="central-rotunda">
        <mesh position={[0, 0.07, 0]} receiveShadow={shadowsEnabled} material={mats.floorBay}>
          <cylinderGeometry args={[2.8, 3.1, 0.14, 32]} />
        </mesh>
        <mesh position={[0, 0.15, 0]} receiveShadow={shadowsEnabled} material={mats.plinthStone}>
          <cylinderGeometry args={[2.1, 2.3, 0.08, 32]} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]} material={mats.copperGlow}>
          <ringGeometry args={[1.6, 1.72, 48]} />
        </mesh>

        {/* Central Monument Pedestal & Orbiting Crest */}
        <group position={[0, 0.2, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow={shadowsEnabled} material={mats.columnMat}>
            <cylinderGeometry args={[0.72, 0.94, 0.56, 8]} />
          </mesh>
          <mesh position={[0, 0.6, 0]} material={mats.copperGlow}>
            <cylinderGeometry args={[0.78, 0.78, 0.06, 16]} />
          </mesh>
          <mesh ref={crestRef} position={[0, 1.28, 0]} castShadow={shadowsEnabled}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial
              color={AAC_3D_PALETTE.copperLight}
              emissive={AAC_3D_PALETTE.copper}
              emissiveIntensity={0.42}
              metalness={0.72}
              roughness={0.26}
            />
          </mesh>
          <mesh ref={ringRef} position={[0, 1.28, 0]} rotation={[Math.PI / 2.5, 0.25, 0]} material={mats.trimMat}>
            <torusGeometry args={[0.72, 0.025, 10, 48]} />
          </mesh>
        </group>
      </group>

      {/* Four Symmetrical Wing Platforms & Rear Header Portals */}
      {EXHIBITION_WINGS.map((wing, wIdx) => {
        const theta = (wing.angleDeg * Math.PI) / 180;
        const isWingActive = activeWingId === wing.id;
        const bayDist = 9.0 + (wIdx === 0 || wIdx === 3 ? 0.5 : 0);
        const tex = signageTextures[wing.id];

        return (
          <group
            key={wing.id}
            position={ROTUNDA_ORIGIN}
            rotation={[0, -theta, 0]}
            name={`wing-${wing.id}`}
          >
            {/* Floor Pathway Runner from Rotunda to Wing Bay */}
            <mesh position={[0, 0.03, -(bayDist * 0.5)]} receiveShadow={shadowsEnabled} material={mats.columnMat}>
              <boxGeometry args={[0.92, 0.06, Math.max(bayDist - 3.6, 2.0)]} />
            </mesh>
            <mesh position={[0, 0.065, -(bayDist * 0.5)]}>
              <boxGeometry args={[0.14, 0.02, Math.max(bayDist - 3.6, 2.0)]} />
              <meshStandardMaterial
                color={wing.accent}
                emissive={wing.accent}
                emissiveIntensity={isWingActive ? 1.05 : 0.42}
                roughness={0.35}
              />
            </mesh>

            {/* Polygonal Wing Exhibition Deck */}
            <group position={[0, 0, -bayDist]}>
              <mesh position={[0, 0.07, 0]} receiveShadow={shadowsEnabled} material={mats.plinthStone}>
                <cylinderGeometry args={[2.65, 2.95, 0.14, 8]} />
              </mesh>
              <mesh position={[0, 0.15, 0]} receiveShadow={shadowsEnabled} material={mats.floorBay}>
                <cylinderGeometry args={[2.46, 2.54, 0.03, 8]} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, Math.PI / 8]} position={[0, 0.17, 0]}>
                <ringGeometry args={[2.28, 2.38, 8]} />
                <meshStandardMaterial
                  color={isWingActive ? AAC_3D_PALETTE.copperLight : wing.accent}
                  emissive={wing.accent}
                  emissiveIntensity={isWingActive ? 0.95 : 0.35}
                />
              </mesh>

              {/* Rear-Mounted Clickable Wing Header Banner (never blocks front exhibits) */}
              <group
                position={[0, 0, -2.45]}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectWing?.(wing.id);
                }}
                onPointerOver={() => {
                  if (typeof document !== "undefined") document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  if (typeof document !== "undefined") document.body.style.cursor = "default";
                }}
              >
                {[-1.75, 1.75].map((px) => (
                  <mesh key={px} position={[px, 2.0, 0]} castShadow={shadowsEnabled} material={mats.columnMat}>
                    <boxGeometry args={[0.18, 3.9, 0.18]} />
                  </mesh>
                ))}
                <mesh position={[0, 3.95, 0]} castShadow={shadowsEnabled} material={mats.trimMat}>
                  <boxGeometry args={[3.9, 0.24, 0.26]} />
                </mesh>
                {tex && (
                  <mesh position={[0, 3.45, 0.12]}>
                    <planeGeometry args={[3.25, 0.74]} />
                    <meshStandardMaterial
                      map={tex}
                      emissive="#FFFFFF"
                      emissiveMap={tex}
                      emissiveIntensity={0.22}
                      roughness={0.44}
                      metalness={0.14}
                    />
                  </mesh>
                )}
              </group>
            </group>
          </group>
        );
      })}

      {/* Rear Perimeter Dome Colonnade Ribs Framing the Horizon */}
      <group position={ROTUNDA_ORIGIN} name="hall-perimeter-ribs">
        {apseColumnAngles.map((ang, i) => {
          const r = 15.8;
          const x = Math.sin(ang) * r;
          const z = -Math.cos(ang) * r;
          return (
            <group key={i} position={[x, 0, z]} rotation={[0, -ang, 0]}>
              <mesh position={[0, 3.4, 0]} material={mats.columnMat}>
                <boxGeometry args={[0.42, 6.8, 0.48]} />
              </mesh>
              <mesh position={[0, 6.6, 1.1]} rotation={[0.35, 0, 0]} material={mats.plinthStone}>
                <boxGeometry args={[0.36, 0.36, 2.4]} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
