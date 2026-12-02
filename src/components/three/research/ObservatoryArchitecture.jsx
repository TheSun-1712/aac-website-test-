import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { AAC_3D_PALETTE } from "../AACThreeStage";
import { OBSERVATORY_CORE_ORIGIN } from "./observatoryLayout";

function createDomainHeaderTexture(domainName, count, isSelected) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 144;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isSelected ? "#2C3B35" : "#292A25";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = isSelected ? "#A8BFAE" : "#535448";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = isSelected ? "#A8BFAE" : "#719889";
  ctx.fillRect(20, 20, 10, canvas.height - 40);

  ctx.fillStyle = isSelected ? "#A8BFAE" : "#719889";
  ctx.font = "600 22px monospace";
  ctx.textAlign = "left";
  ctx.fillText(`DOMAIN CLUSTER • ${count} RECORD${count === 1 ? "" : "S"}`, 48, 52);

  ctx.fillStyle = "#F0EDE3";
  ctx.font = "700 34px sans-serif";
  ctx.fillText(String(domainName || "Research").slice(0, 28), 48, 104);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function DomainClusterPad({ cluster, isActive, onSelectDomain, shadowsEnabled }) {
  const tex = useMemo(
    () => createDomainHeaderTexture(cluster.domain, cluster.count, isActive),
    [cluster.domain, cluster.count, isActive]
  );

  useEffect(() => {
    return () => {
      if (tex) tex.dispose();
    };
  }, [tex]);

  const theta = (cluster.angleDeg * Math.PI) / 180;
  const distFromCore = Math.hypot(
    cluster.position[0] - OBSERVATORY_CORE_ORIGIN[0],
    cluster.position[2] - OBSERVATORY_CORE_ORIGIN[2]
  );

  return (
    <group name={`observatory-cluster-${cluster.domain}`}>
      {/* Floor conduit connecting Central Knowledge Core to Cluster Platform */}
      <group position={OBSERVATORY_CORE_ORIGIN} rotation={[0, -theta, 0]}>
        <mesh position={[0, 0.03, -(distFromCore * 0.5)]} receiveShadow={shadowsEnabled}>
          <boxGeometry args={[0.92, 0.06, Math.max(distFromCore - cluster.platformRadius - 1.5, 1.5)]} />
          <meshStandardMaterial color="#292A25" roughness={0.6} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0.065, -(distFromCore * 0.5)]}>
          <boxGeometry args={[0.14, 0.02, Math.max(distFromCore - cluster.platformRadius - 1.5, 1.5)]} />
          <meshStandardMaterial
            color={isActive ? AAC_3D_PALETTE.jadeLight : AAC_3D_PALETTE.jade}
            emissive={isActive ? AAC_3D_PALETTE.jade : AAC_3D_PALETTE.jadeDeep}
            emissiveIntensity={isActive ? 0.95 : 0.35}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Raised Polygonal Cluster Platform */}
      <group position={cluster.position} rotation={[0, -theta, 0]}>
        <mesh position={[0, 0.07, 0]} receiveShadow={shadowsEnabled}>
          <cylinderGeometry args={[cluster.platformRadius, cluster.platformRadius + 0.35, 0.14, 8]} />
          <meshStandardMaterial color="#36372F" roughness={0.68} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.15, 0]} receiveShadow={shadowsEnabled}>
          <cylinderGeometry args={[cluster.platformRadius - 0.18, cluster.platformRadius - 0.12, 0.03, 8]} />
          <meshStandardMaterial color="#2D2E28" roughness={0.62} metalness={0.22} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 8]} position={[0, 0.17, 0]}>
          <ringGeometry args={[cluster.platformRadius - 0.34, cluster.platformRadius - 0.24, 8]} />
          <meshStandardMaterial
            color={isActive ? AAC_3D_PALETTE.jadeLight : AAC_3D_PALETTE.jade}
            emissive={isActive ? AAC_3D_PALETTE.jade : AAC_3D_PALETTE.jadeDeep}
            emissiveIntensity={isActive ? 0.9 : 0.3}
          />
        </mesh>

        {/* Overhead Rear Arch Pylon & Clickable Domain Banner */}
        <group
          position={[0, 0, -(cluster.platformRadius - 0.3)]}
          onClick={(e) => {
            e.stopPropagation();
            if (onSelectDomain) onSelectDomain(cluster.domain);
          }}
          onPointerOver={() => {
            if (typeof document !== "undefined") document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (typeof document !== "undefined") document.body.style.cursor = "default";
          }}
        >
          {[-1.7, 1.7].map((px) => (
            <mesh key={px} position={[px, 2.0, 0]} castShadow={shadowsEnabled}>
              <boxGeometry args={[0.18, 3.9, 0.18]} />
              <meshStandardMaterial color="#292A25" roughness={0.55} metalness={0.4} />
            </mesh>
          ))}
          <mesh position={[0, 3.95, 0]} castShadow={shadowsEnabled}>
            <boxGeometry args={[3.9, 0.24, 0.28]} />
            <meshStandardMaterial color="#886B49" roughness={0.45} metalness={0.65} />
          </mesh>
          {tex && (
            <mesh position={[0, 3.45, 0.12]}>
              <planeGeometry args={[3.2, 0.72]} />
              <meshStandardMaterial map={tex} roughness={0.48} metalness={0.18} />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}

/**
 * Curved connection conduit between two verified related research papers.
 */
function VerifiedConnectionArc({ connection, highlighted }) {
  const tubeGeo = useMemo(() => {
    const start = new THREE.Vector3(...connection.fromPos);
    const end = new THREE.Vector3(...connection.toPos);
    const mid = start.clone().add(end).multiplyScalar(0.5);
    mid.y += connection.crossDomain ? 1.85 : 0.75;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    return new THREE.TubeGeometry(curve, 24, highlighted ? 0.032 : 0.016, 8, false);
  }, [connection.fromPos, connection.toPos, connection.crossDomain, highlighted]);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  return (
    <mesh geometry={tubeGeo}>
      <meshStandardMaterial
        color={highlighted ? AAC_3D_PALETTE.jadeLight : AAC_3D_PALETTE.jadeDeep}
        emissive={highlighted ? AAC_3D_PALETTE.jade : "#000000"}
        emissiveIntensity={highlighted ? 0.95 : 0}
        transparent
        opacity={highlighted ? 0.95 : 0.28}
        roughness={0.4}
      />
    </mesh>
  );
}

/**
 * ObservatoryArchitecture
 * Layered Knowledge Core, dome perimeter ribs, stepped floor meridian rings,
 * domain cluster platforms, and verified metadata connection tubes.
 */
export default function ObservatoryArchitecture({
  clusters = [],
  connections = [],
  activeDomain = null,
  selectedPaperId = null,
  onSelectDomain,
  shadowsEnabled = true,
  reducedMotion = false,
}) {
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const corePolyRef = useRef(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (outerRingRef.current) outerRingRef.current.rotation.y = t * 0.14;
    if (innerRingRef.current) innerRingRef.current.rotation.z = t * 0.22;
    if (corePolyRef.current) corePolyRef.current.rotation.y = -t * 0.18;
  });

  // 9 curved dome meridian ribs enclosing the scientific chamber
  const domeRibAngles = useMemo(() => {
    const arr = [];
    for (let deg = -80; deg <= 80; deg += 20) {
      arr.push((deg * Math.PI) / 180);
    }
    return arr;
  }, []);

  return (
    <group name="knowledge-observatory-architecture">
      {/* Main Warm Graphite Observatory Datum Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, -2.5]}
        receiveShadow={shadowsEnabled}
      >
        <circleGeometry args={[36, 64]} />
        <meshStandardMaterial color="#242521" roughness={0.74} metalness={0.12} />
      </mesh>

      {/* Graduated Brass Meridian Rings */}
      {[5.2, 8.8, 16.5].map((r, i) => (
        <mesh
          key={r}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[OBSERVATORY_CORE_ORIGIN[0], 0.01, OBSERVATORY_CORE_ORIGIN[2]]}
        >
          <ringGeometry args={[r, r + (i === 1 ? 0.14 : 0.09), 72]} />
          <meshStandardMaterial color="#886B49" roughness={0.48} metalness={0.62} />
        </mesh>
      ))}

      {/* ====================================================================
          CENTRAL LAYERED KNOWLEDGE CORE
          ==================================================================== */}
      <group position={OBSERVATORY_CORE_ORIGIN} name="central-knowledge-core">
        {/* Stepped Observatory Plinth */}
        <mesh position={[0, 0.1, 0]} receiveShadow={shadowsEnabled}>
          <cylinderGeometry args={[3.4, 3.8, 0.2, 32]} />
          <meshStandardMaterial color="#2D2E28" roughness={0.65} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow={shadowsEnabled} receiveShadow={shadowsEnabled}>
          <cylinderGeometry args={[1.95, 2.25, 0.36, 16]} />
          <meshStandardMaterial color="#36372F" roughness={0.6} metalness={0.22} />
        </mesh>
        <mesh position={[0, 0.85, 0]} castShadow={shadowsEnabled}>
          <cylinderGeometry args={[0.85, 1.15, 0.72, 12]} />
          <meshStandardMaterial color="#292A25" roughness={0.55} metalness={0.4} />
        </mesh>

        {/* Scientific Instrument Multi-Layer Assembly */}
        <group position={[0, 2.55, 0]}>
          {/* Inner Jade Geometric Core (Not uniform emissive—faceted chassis + restrained core) */}
          <mesh ref={corePolyRef} castShadow={shadowsEnabled}>
            <icosahedronGeometry args={[0.66, 0]} />
            <meshStandardMaterial
              color={AAC_3D_PALETTE.jade}
              emissive={AAC_3D_PALETTE.jadeDeep}
              emissiveIntensity={0.42}
              roughness={0.34}
              metalness={0.52}
            />
          </mesh>

          {/* Outer Aged Bronze Equatorial Ring */}
          <mesh ref={outerRingRef} rotation={[0.42, 0, 0.2]}>
            <torusGeometry args={[1.55, 0.055, 12, 56]} />
            <meshStandardMaterial color="#886B49" roughness={0.42} metalness={0.68} />
          </mesh>

          {/* Secondary Declination Arc */}
          <mesh ref={innerRingRef} rotation={[1.15, 0.35, 0]}>
            <torusGeometry args={[1.18, 0.042, 12, 48]} />
            <meshStandardMaterial
              color={AAC_3D_PALETTE.jadeLight}
              roughness={0.38}
              metalness={0.58}
            />
          </mesh>

          {/* Brushed Dark Structural Meridian Cradle */}
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <torusGeometry args={[1.82, 0.05, 10, 48, Math.PI]} />
            <meshStandardMaterial color="#292A25" roughness={0.58} metalness={0.38} />
          </mesh>
        </group>

        {/* Subtle Core Compass Beacon Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.21, 0]}>
          <ringGeometry args={[2.55, 2.66, 48]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.jade}
            emissive={AAC_3D_PALETTE.jade}
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* ====================================================================
          DISTANT OBSERVATORY CHAMBER RIBS & ARCHED CANOPY RING
          ==================================================================== */}
      <group position={OBSERVATORY_CORE_ORIGIN} name="observatory-dome-framing">
        {domeRibAngles.map((ang, i) => {
          const r = 20.5;
          const x = Math.sin(ang) * r;
          const z = -Math.cos(ang) * r;
          return (
            <group key={i} position={[x, 0, z]} rotation={[0, -ang, 0]}>
              <mesh position={[0, 3.8, 0]}>
                <boxGeometry args={[0.55, 7.6, 0.72]} />
                <meshStandardMaterial color="#292A25" roughness={0.65} metalness={0.32} />
              </mesh>
              <mesh position={[0, 7.65, 1.1]} rotation={[-0.42, 0, 0]}>
                <boxGeometry args={[0.42, 0.48, 3.2]} />
                <meshStandardMaterial color="#292A25" roughness={0.62} metalness={0.35} />
              </mesh>
            </group>
          );
        })}
        {/* Upper Chamber Ring Beam */}
        <mesh position={[0, 7.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[20.2, 0.35, 10, 64, Math.PI]} />
          <meshStandardMaterial color="#36372F" roughness={0.62} metalness={0.28} />
        </mesh>
      </group>

      {/* Domain Cluster Platforms */}
      {clusters.map((cluster) => (
        <DomainClusterPad
          key={cluster.domain}
          cluster={cluster}
          isActive={activeDomain === cluster.domain}
          onSelectDomain={onSelectDomain}
          shadowsEnabled={shadowsEnabled}
        />
      ))}

      {/* Verified Knowledge Connection Tubes */}
      {connections.map((conn) => {
        const isRelated =
          selectedPaperId &&
          (conn.fromId === selectedPaperId || conn.toId === selectedPaperId);
        return (
          <VerifiedConnectionArc
            key={conn.id}
            connection={conn}
            highlighted={Boolean(isRelated)}
          />
        );
      })}
    </group>
  );
}
