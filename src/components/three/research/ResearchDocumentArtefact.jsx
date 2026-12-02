import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AAC_3D_PALETTE, useCoverTextureWithFallback } from "../AACThreeStage";
import { extractResearchDomain, extractResearchYear } from "./observatoryLayout";

function createDocumentMetaStripTexture(title, authors, year, status, isSelected) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isSelected ? "#2C3B35" : "#292A25";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = isSelected ? "#A8BFAE" : "#535448";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = isSelected ? "#A8BFAE" : "#719889";
  ctx.font = "600 20px monospace";
  ctx.textAlign = "left";
  const topLine = [year, status].filter(Boolean).join("  •  ").toUpperCase();
  ctx.fillText(topLine || "RESEARCH ARCHIVE", 22, 42);

  ctx.fillStyle = "#F0EDE3";
  ctx.font = "700 24px sans-serif";
  ctx.fillText(String(title || "Research Paper").slice(0, 32), 22, 88);

  ctx.fillStyle = "#C0BBAE";
  ctx.font = "500 18px monospace";
  ctx.fillText(String(authors || "AAC Research Fellows").slice(0, 38), 22, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * ResearchDocumentArtefact
 * Physical scientific document display standing on a dark machined metal pedestal:
 * - Framed upright document plate with actual paper cover or typographic cover fallback
 * - Frosted protective glass overlay
 * - Readable identifier plaque strip (Title, Authors/Team, Year, Status when supported)
 * - Highlights in pale jade (#A8BFAE) when selected or explicitly related to the active paper
 */
export default function ResearchDocumentArtefact({
  placement,
  isSelected = false,
  isRelatedHighlight = false,
  onSelect,
  shadowsEnabled = true,
}) {
  const { id, item, position, rotationY } = placement;
  const [hovered, setHovered] = useState(false);

  const domain = extractResearchDomain(item);
  const year = extractResearchYear(item);
  const authorsText = Array.isArray(item?.authors)
    ? item.authors.join(", ")
    : item?.authors || item?.participants || "";
  const statusText = item?.status || "";

  const coverTex = useCoverTextureWithFallback(item?.image || item?.cover, {
    title: item?.title,
    topMeta: `${domain} • ${year}`,
    bottomMeta: item?.venue || item?.publication || authorsText || "AAC Research Archive",
    accentColor: isSelected ? AAC_3D_PALETTE.jadeLight : AAC_3D_PALETTE.jade,
    paperMode: true,
    width: 512,
    height: 640,
  });

  const stripTex = useMemo(
    () =>
      createDocumentMetaStripTexture(
        item?.title,
        authorsText,
        year,
        statusText,
        isSelected || isRelatedHighlight
      ),
    [item?.title, authorsText, year, statusText, isSelected, isRelatedHighlight]
  );

  useEffect(() => {
    return () => {
      if (stripTex) stripTex.dispose();
    };
  }, [stripTex]);

  const highlight = isSelected || hovered || isRelatedHighlight;
  const ringColor = isSelected
    ? AAC_3D_PALETTE.jadeLight
    : isRelatedHighlight
    ? AAC_3D_PALETTE.jade
    : hovered
    ? AAC_3D_PALETTE.jadeHover
    : "#535448";

  return (
    <group
      position={[position[0], position[1] + (isSelected ? 0.14 : 0), position[2]]}
      rotation={[0, rotationY, 0]}
      scale={1.26}
      onClick={(e) => {
        e.stopPropagation();
        if (onSelect) onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        if (typeof document !== "undefined") document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        if (typeof document !== "undefined") document.body.style.cursor = "default";
      }}
    >
      {/* Floor Base Collar */}
      <mesh position={[0, 0.02, 0]} receiveShadow={shadowsEnabled}>
        <cylinderGeometry args={[0.74, 0.82, 0.04, 8]} />
        <meshStandardMaterial
          color={ringColor}
          emissive={highlight ? ringColor : "#000000"}
          emissiveIntensity={isSelected ? 0.9 : isRelatedHighlight ? 0.55 : hovered ? 0.35 : 0}
          roughness={0.45}
          metalness={0.55}
        />
      </mesh>

      {/* Machined Dark Metal Stand Column */}
      <mesh position={[0, 0.44, 0]} castShadow={shadowsEnabled} receiveShadow={shadowsEnabled}>
        <boxGeometry args={[0.88, 0.82, 0.62]} />
        <meshStandardMaterial color="#292A25" roughness={0.6} metalness={0.35} />
      </mesh>

      {/* Document Identification Strip */}
      {stripTex && (
        <mesh position={[0, 0.46, 0.32]}>
          <planeGeometry args={[0.8, 0.28]} />
          <meshStandardMaterial
            map={stripTex}
            emissive="#FFFFFF"
            emissiveMap={stripTex}
            emissiveIntensity={0.26}
            roughness={0.44}
            metalness={0.12}
          />
        </mesh>
      )}

      {/* Angled Bronze Cradle & Upright Document Frame */}
      <group position={[0, 0.88, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow={shadowsEnabled}>
          <boxGeometry args={[1.06, 0.08, 0.72]} />
          <meshStandardMaterial color="#886B49" roughness={0.45} metalness={0.65} />
        </mesh>

        {/* Physical Framed Paper Artefact */}
        <group position={[0, 0.68, -0.02]} rotation={[-0.12, 0, 0]}>
          <mesh castShadow={shadowsEnabled}>
            <boxGeometry args={[1.02, 1.24, 0.07]} />
            <meshStandardMaterial
              color={isSelected ? "#A8BFAE" : "#886B49"}
              roughness={0.42}
              metalness={0.65}
            />
          </mesh>

          {coverTex && (
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[0.9, 1.12]} />
              <meshStandardMaterial
                map={coverTex}
                emissive="#FFFFFF"
                emissiveMap={coverTex}
                emissiveIntensity={isSelected ? 0.38 : 0.26}
                roughness={0.62}
                metalness={0.04}
              />
            </mesh>
          )}

          {/* Frosted Glass Plate Overlay */}
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.92, 1.14]} />
            <meshPhysicalMaterial
              color="#D2D2BE"
              transparent
              opacity={0.08}
              roughness={0.18}
              metalness={0.08}
            />
          </mesh>
        </group>
      </group>

      {/* Selected Overhead Scientific Jade Locator Ring */}
      {isSelected && (
        <mesh position={[0, 2.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.38, 0.022, 10, 32]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.jadeLight}
            emissive={AAC_3D_PALETTE.jadeLight}
            emissiveIntensity={1.0}
          />
        </mesh>
      )}
    </group>
  );
}
