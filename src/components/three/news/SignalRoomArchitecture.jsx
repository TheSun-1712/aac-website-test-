import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AAC_3D_PALETTE } from "@/components/three/AACThreeStage";

function CategoryHeaderPlaque({ label, count, position, rotationY, isActive }) {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#242521";
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = isActive ? AAC_3D_PALETTE.burgundyLight : AAC_3D_PALETTE.burgundy;
    ctx.fillRect(16, 10, 480, 4);
    ctx.fillRect(16, 114, 480, 2);

    ctx.fillStyle = isActive ? AAC_3D_PALETTE.burgundyLight : AAC_3D_PALETTE.textSecondary;
    ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`BAY // ${count} ${count === 1 ? "DISPATCH" : "DISPATCHES"}`, 256, 46);

    ctx.fillStyle = AAC_3D_PALETTE.textPrimary;
    ctx.font = "700 32px system-ui, -apple-system, sans-serif";
    ctx.fillText(String(label || "ARCHIVE").toUpperCase().slice(0, 26), 256, 92);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [label, count, isActive]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh>
        <boxGeometry args={[2.25, 0.56, 0.08]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.structuralMetal}
          metalness={0.62}
          roughness={0.34}
        />
      </mesh>
      <mesh position={[0, 0, 0.044]}>
        <planeGeometry args={[2.1, 0.46]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.4}
          metalness={0.12}
          emissive={isActive ? AAC_3D_PALETTE.burgundyDeep : "#1C1A18"}
          emissiveIntensity={isActive ? 0.42 : 0.14}
        />
      </mesh>
    </group>
  );
}

function ChronologicalArc({ fromPos, toPos, isHighlighted }) {
  const tubeGeo = useMemo(() => {
    const start = new THREE.Vector3(fromPos[0], fromPos[1] - 0.92, fromPos[2] - 0.04);
    const end = new THREE.Vector3(toPos[0], toPos[1] - 0.92, toPos[2] - 0.04);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const radial = new THREE.Vector2(mid.x, mid.z);
    if (radial.lengthSq() > 0.01) {
      radial.normalize().multiplyScalar(0.35);
      mid.x += radial.x;
      mid.z += radial.y;
    }
    mid.y = Math.min(start.y, end.y) - 0.22;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return new THREE.TubeGeometry(curve, 18, isHighlighted ? 0.024 : 0.014, 6, false);
  }, [fromPos, toPos, isHighlighted]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial
        color={isHighlighted ? AAC_3D_PALETTE.burgundyLight : AAC_3D_PALETTE.agedBronze}
        emissive={isHighlighted ? AAC_3D_PALETTE.burgundy : AAC_3D_PALETTE.agedBronze}
        emissiveIntensity={isHighlighted ? 0.55 : 0.16}
        metalness={0.62}
        roughness={0.32}
        transparent
        opacity={isHighlighted ? 0.95 : 0.52}
      />
    </mesh>
  );
}

export default function SignalRoomArchitecture({
  layout,
  activeCategoryId = "all",
  selectedId = null,
  hoveredId = null,
  reducedMotion = false,
}) {
  const coreRef = useRef(null);
  const ringRef = useRef(null);

  const wallRadius = layout?.wallRadius || 7.5;
  const arcHalfSpan = layout?.arcHalfSpan || Math.PI * 0.36;
  const consoleZ = layout?.consoleZ ?? 0.65;
  const categories = layout?.categories || [];
  const chronologicalLinks = layout?.chronologicalLinks || [];

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.26;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.16;
    }
  });

  const backWallThetaStart = Math.PI - arcHalfSpan - 0.24;
  const backWallThetaLength = arcHalfSpan * 2 + 0.48;

  const studioRibAngles = useMemo(() => {
    const count = 7;
    const out = [];
    for (let i = 0; i < count; i += 1) {
      const f = i / (count - 1);
      out.push(-arcHalfSpan - 0.16 + f * (arcHalfSpan * 2 + 0.32));
    }
    return out;
  }, [arcHalfSpan]);

  return (
    <group>
      {/* Main Studio Architectural Graphite Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[wallRadius + 5.5, 64]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.elevated}
          metalness={0.22}
          roughness={0.78}
        />
      </mesh>

      {/* Recessed Concentric Floor Desk Apron */}
      <mesh position={[0, 0.03, consoleZ]} receiveShadow>
        <cylinderGeometry args={[2.95, 3.15, 0.08, 48]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.surface}
          metalness={0.32}
          roughness={0.56}
        />
      </mesh>

      {/* Concentric Aged Bronze Floor Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, consoleZ]}>
        <ringGeometry args={[1.65, 1.74, 64]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.agedBronze}
          metalness={0.78}
          roughness={0.28}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[wallRadius - 1.35, wallRadius - 1.24, 72]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.agedBronze}
          emissive={AAC_3D_PALETTE.agedBronze}
          emissiveIntensity={0.14}
          metalness={0.74}
          roughness={0.3}
        />
      </mesh>

      {/* Low Architectural Signal Console (kept below wall sightline) */}
      <group position={[0, 0.06, consoleZ]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.94, 0.48, 24]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.structuralMetal}
            metalness={0.58}
            roughness={0.38}
          />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.76, 0.76, 0.05, 32]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.burgundy}
            emissive={AAC_3D_PALETTE.burgundyDeep}
            emissiveIntensity={0.32}
            metalness={0.48}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.53, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.68, 32]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.frostedGlass}
            metalness={0.2}
            roughness={0.22}
            transparent
            opacity={0.75}
          />
        </mesh>
        <mesh ref={coreRef} position={[0, 0.98, 0]}>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.burgundyLight}
            emissive={AAC_3D_PALETTE.burgundy}
            emissiveIntensity={0.48}
            metalness={0.65}
            roughness={0.22}
          />
        </mesh>
        <mesh ref={ringRef} position={[0, 0.98, 0]} rotation={[Math.PI / 2.6, 0.22, 0]}>
          <torusGeometry args={[0.52, 0.018, 12, 48]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.agedBronze}
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>
      </group>

      {/* Curved Architectural Publication Media Wall Backing */}
      <mesh position={[0, 2.75, 0]} receiveShadow>
        <cylinderGeometry
          args={[
            wallRadius + 0.38,
            wallRadius + 0.38,
            5.5,
            48,
            1,
            true,
            backWallThetaStart,
            backWallThetaLength,
          ]}
        />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.surface}
          metalness={0.24}
          roughness={0.68}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Warm Illuminated Burgundy Cove Strip Along Upper Cornice */}
      <mesh position={[0, 5.28, 0]}>
        <cylinderGeometry
          args={[
            wallRadius + 0.24,
            wallRadius + 0.24,
            0.09,
            48,
            1,
            true,
            backWallThetaStart,
            backWallThetaLength,
          ]}
        />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.burgundyHover}
          emissive={AAC_3D_PALETTE.burgundy}
          emissiveIntensity={0.62}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Curved Top Cornice Header Beam & Lower Chronology Plinth */}
      <mesh position={[0, 5.45, 0]}>
        <cylinderGeometry
          args={[
            wallRadius + 0.12,
            wallRadius + 0.12,
            0.22,
            48,
            1,
            true,
            backWallThetaStart,
            backWallThetaLength,
          ]}
        />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.structuralMetal}
          metalness={0.62}
          roughness={0.34}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry
          args={[
            wallRadius - 0.12,
            wallRadius + 0.16,
            0.44,
            48,
            1,
            true,
            backWallThetaStart,
            backWallThetaLength,
          ]}
        />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.surfaceRaised}
          metalness={0.42}
          roughness={0.48}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Studio Structural Mullions & Overhead Cantilever Beams */}
      {studioRibAngles.map((theta, idx) => {
        const px = Math.sin(theta) * (wallRadius + 0.14);
        const pz = -Math.cos(theta) * (wallRadius + 0.14);
        return (
          <group key={`rib-${idx}`}>
            <mesh position={[px, 2.75, pz]} rotation={[0, -theta, 0]}>
              <boxGeometry args={[0.14, 5.5, 0.26]} />
              <meshStandardMaterial
                color={AAC_3D_PALETTE.structuralMetal}
                metalness={0.65}
                roughness={0.35}
              />
            </mesh>
            <mesh position={[px * 0.64, 5.65, pz * 0.64]} rotation={[0, -theta, 0]}>
              <boxGeometry args={[0.12, 0.12, wallRadius * 0.68]} />
              <meshStandardMaterial
                color={AAC_3D_PALETTE.surfaceRaised}
                metalness={0.5}
                roughness={0.42}
              />
            </mesh>
          </group>
        );
      })}

      {/* Category Bay Divider Columns & Overhead Signage */}
      {categories.map((cat) => {
        const isActive = activeCategoryId === "all" || activeCategoryId === cat.id;
        return (
          <group key={cat.id}>
            <CategoryHeaderPlaque
              label={cat.label}
              count={cat.count}
              position={cat.signPosition}
              rotationY={cat.signRotationY}
              isActive={isActive}
            />
            {cat.dividerAngleAfter !== null ? (
              <mesh
                position={[
                  Math.sin(cat.dividerAngleAfter) * wallRadius,
                  2.75,
                  -Math.cos(cat.dividerAngleAfter) * wallRadius,
                ]}
                rotation={[0, -cat.dividerAngleAfter, 0]}
              >
                <boxGeometry args={[0.09, 5.2, 0.34]} />
                <meshStandardMaterial
                  color={AAC_3D_PALETTE.agedBronze}
                  metalness={0.78}
                  roughness={0.28}
                />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {/* Chronological Connector Arcs between dated dispatches */}
      {chronologicalLinks.map((link) => {
        const activeId = selectedId || hoveredId;
        const isHighlighted = Boolean(
          activeId && (link.fromId === activeId || link.toId === activeId)
        );
        return (
          <ChronologicalArc
            key={link.id}
            fromPos={link.fromPos}
            toPos={link.toPos}
            isHighlighted={isHighlighted}
          />
        );
      })}
    </group>
  );
}
