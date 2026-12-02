import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  AAC_3D_PALETTE,
  useCoverTextureWithFallback,
} from "@/components/three/AACThreeStage";

/**
 * Architectural editorial publication screen mounted along the curved
 * Signal Room wall. Features machined bronze bezel, graphite chassis,
 * crisp illuminated article artwork, frosted glass lip, and engraved nameplate.
 */
export default function EditorialDisplayPanel({
  item,
  isSelected = false,
  isHovered = false,
  isFilteredOut = false,
  onSelect,
  onHoverChange,
}) {
  const groupRef = useRef(null);
  const offsetZRef = useRef(0);

  const raw = item.raw || item;
  const title = raw.title || "AAC Dispatch";
  const imageUrl = raw.mainImageUrl || raw.image || "";

  const coverTexture = useCoverTextureWithFallback(imageUrl, {
    title,
    topMeta: `${item.category.toUpperCase()} · ${item.formattedDate}`,
    bottomMeta: "AAC SIGNAL ROOM",
    accentColor: AAC_3D_PALETTE.burgundy,
    paperMode: true,
    width: 640,
    height: 440,
  });

  const captionTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#22231E";
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = isSelected
      ? AAC_3D_PALETTE.burgundyLight
      : AAC_3D_PALETTE.agedBronze;
    ctx.fillRect(0, 0, 512, 5);

    ctx.fillStyle = isSelected
      ? AAC_3D_PALETTE.burgundyLight
      : AAC_3D_PALETTE.burgundyHover;
    ctx.font = "600 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText(
      `${item.category.toUpperCase()} · ${item.formattedDate}`.slice(0, 42),
      20,
      38
    );

    ctx.fillStyle = AAC_3D_PALETTE.textPrimary;
    ctx.font = "700 23px system-ui, -apple-system, sans-serif";
    const clipped = title.length > 34 ? `${title.slice(0, 32)}…` : title;
    ctx.fillText(clipped, 20, 86);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [title, item.category, item.formattedDate, isSelected]);

  useEffect(() => {
    return () => {
      captionTexture?.dispose();
    };
  }, [captionTexture]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetForward = isSelected ? 0.42 : isHovered ? 0.18 : 0;
    offsetZRef.current = THREE.MathUtils.lerp(
      offsetZRef.current,
      targetForward,
      Math.min(1, delta * 8)
    );

    const facingX = -Math.sin(item.theta || 0);
    const facingZ = Math.cos(item.theta || 0);
    groupRef.current.position.set(
      item.position[0] + facingX * offsetZRef.current,
      item.position[1],
      item.position[2] + facingZ * offsetZRef.current
    );
  });

  const frameColor = isSelected
    ? AAC_3D_PALETTE.burgundyLight
    : isHovered
      ? AAC_3D_PALETTE.copperLight
      : AAC_3D_PALETTE.agedBronze;

  const opacityFactor = isFilteredOut && !isSelected ? 0.34 : 1;

  return (
    <group
      ref={groupRef}
      position={item.position}
      rotation={item.rotation}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(item.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
        onHoverChange?.(item.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "auto";
        onHoverChange?.(null);
      }}
    >
      {/* Rear Mounting Arm */}
      <mesh position={[0, 0, -0.22]}>
        <boxGeometry args={[0.45, 0.5, 0.36]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.structuralMetal}
          metalness={0.62}
          roughness={0.36}
        />
      </mesh>

      {/* Graphite Editorial Chassis */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.76, 1.92, 0.12]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.structuralMetal}
          metalness={0.54}
          roughness={0.38}
          transparent={opacityFactor < 1}
          opacity={opacityFactor}
        />
      </mesh>

      {/* Brushed Bronze Perimeter Bezel */}
      <mesh position={[0, 0.12, 0.045]}>
        <boxGeometry args={[2.64, 1.8, 0.045]} />
        <meshStandardMaterial
          color={frameColor}
          emissive={isSelected ? AAC_3D_PALETTE.burgundyDeep : "#1E1915"}
          emissiveIntensity={isSelected ? 0.45 : 0.16}
          metalness={0.78}
          roughness={0.26}
          transparent={opacityFactor < 1}
          opacity={opacityFactor}
        />
      </mesh>

      {/* Main Illuminated Editorial Cover Panel */}
      {coverTexture ? (
        <mesh position={[0, 0.12, 0.072]}>
          <planeGeometry args={[2.46, 1.64]} />
          <meshStandardMaterial
            map={coverTexture}
            emissive="#FFFFFF"
            emissiveMap={coverTexture}
            emissiveIntensity={isSelected ? 0.42 : 0.28}
            roughness={0.38}
            metalness={0.05}
            transparent={opacityFactor < 1}
            opacity={opacityFactor}
          />
        </mesh>
      ) : null}

      {/* Frosted Glass Side Accent Strip */}
      <mesh position={[-1.26, 0.12, 0.072]}>
        <boxGeometry args={[0.045, 1.58, 0.022]} />
        <meshStandardMaterial
          color={isSelected ? AAC_3D_PALETTE.burgundyHover : AAC_3D_PALETTE.frostedGlass}
          emissive={isSelected ? AAC_3D_PALETTE.burgundy : "#000000"}
          emissiveIntensity={isSelected ? 0.45 : 0}
          metalness={0.25}
          roughness={0.22}
          transparent
          opacity={0.82 * opacityFactor}
        />
      </mesh>

      {/* Engraved Lower Metadata Strip */}
      <mesh position={[0, -1.04, 0.03]}>
        <boxGeometry args={[2.68, 0.44, 0.075]} />
        <meshStandardMaterial
          color={AAC_3D_PALETTE.surfaceRaised}
          metalness={0.44}
          roughness={0.46}
          transparent={opacityFactor < 1}
          opacity={opacityFactor}
        />
      </mesh>
      {captionTexture ? (
        <mesh position={[0, -1.04, 0.072]}>
          <planeGeometry args={[2.52, 0.38]} />
          <meshStandardMaterial
            map={captionTexture}
            emissive="#FFFFFF"
            emissiveMap={captionTexture}
            emissiveIntensity={0.26}
            roughness={0.42}
            metalness={0.1}
            transparent={opacityFactor < 1}
            opacity={opacityFactor}
          />
        </mesh>
      ) : null}
    </group>
  );
}
