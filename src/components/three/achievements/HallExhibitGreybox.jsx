import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AAC_3D_PALETTE, useCoverTextureWithFallback } from "../AACThreeStage";
import { extractExhibitYear } from "./hallLayout";

function createPlacardTexture(title, category, year, isSelected) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = isSelected ? "#3D352B" : "#292A25";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = isSelected ? "#DDAF8D" : "#535448";
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = isSelected ? "#DDAF8D" : "#C2A36B";
  ctx.font = "600 20px monospace";
  ctx.textAlign = "left";
  const topLine = [category || "Honor", year].filter(Boolean).join("  •  ").toUpperCase();
  ctx.fillText(topLine.slice(0, 34), 22, 42);

  ctx.fillStyle = "#F0EDE3";
  ctx.font = "700 24px sans-serif";
  ctx.fillText(String(title || "Achievement").slice(0, 32), 22, 90);

  ctx.fillStyle = "#C0BBAE";
  ctx.font = "500 18px monospace";
  ctx.fillText("SELECT EXHIBIT TO INSPECT", 22, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * HallExhibitGreybox
 * Upright framed museum photo/plaque artefact standing on a copper-trimmed
 * pedestal so achievement photographs, certificates, and titles are brightly
 * visible across Overview and crisp when zoomed in on click.
 */
export default function HallExhibitGreybox({
  placement,
  isSelected = false,
  onSelect,
  shadowsEnabled = true,
}) {
  const { id, item, wingAccent, position, rotationY } = placement;
  const [hovered, setHovered] = useState(false);
  const highlight = isSelected || hovered;
  const yearLabel = extractExhibitYear(item);

  const coverTex = useCoverTextureWithFallback(item?.image || item?.mainImageUrl, {
    title: item?.title,
    topMeta: `${item?.category || "HONOR"} • ${yearLabel}`,
    bottomMeta: item?.registry || item?.organization || "AAC HALL OF DISTINCTION",
    accentColor: isSelected ? AAC_3D_PALETTE.copperLight : wingAccent || AAC_3D_PALETTE.copper,
    paperMode: true,
    width: 560,
    height: 640,
  });

  const placardTex = useMemo(
    () =>
      createPlacardTexture(
        item?.title,
        item?.category || item?.type,
        yearLabel,
        isSelected
      ),
    [item?.title, item?.category, item?.type, yearLabel, isSelected]
  );

  useEffect(() => {
    return () => {
      if (placardTex) placardTex.dispose();
    };
  }, [placardTex]);

  const rimColor = isSelected
    ? AAC_3D_PALETTE.copperLight
    : hovered
      ? wingAccent || AAC_3D_PALETTE.copper
      : "#6A5D4D";

  return (
    <group
      position={[position[0], position[1] + (isSelected ? 0.14 : 0), position[2]]}
      rotation={[0, rotationY, 0]}
      scale={1.26}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(id);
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
      {/* Floor Base Contact Collar */}
      <mesh position={[0, 0.02, 0]} receiveShadow={shadowsEnabled}>
        <cylinderGeometry args={[0.74, 0.82, 0.04, 8]} />
        <meshStandardMaterial
          color={rimColor}
          emissive={highlight ? rimColor : "#000000"}
          emissiveIntensity={isSelected ? 0.85 : hovered ? 0.35 : 0}
          roughness={0.4}
          metalness={0.62}
        />
      </mesh>

      {/* Machined Dark Metal Pedestal Stand */}
      <mesh position={[0, 0.44, 0]} castShadow={shadowsEnabled} receiveShadow={shadowsEnabled}>
        <boxGeometry args={[0.9, 0.82, 0.64]} />
        <meshStandardMaterial color="#292A25" roughness={0.56} metalness={0.36} />
      </mesh>

      {/* Front Identification Placard Strip */}
      {placardTex && (
        <mesh position={[0, 0.46, 0.33]}>
          <planeGeometry args={[0.82, 0.28]} />
          <meshStandardMaterial
            map={placardTex}
            emissive="#FFFFFF"
            emissiveMap={placardTex}
            emissiveIntensity={0.26}
            roughness={0.44}
            metalness={0.12}
          />
        </mesh>
      )}

      {/* Angled Aged Bronze Cradle & Upright Framed Exhibit Display */}
      <group position={[0, 0.88, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow={shadowsEnabled}>
          <boxGeometry args={[1.08, 0.08, 0.72]} />
          <meshStandardMaterial color="#886B49" roughness={0.42} metalness={0.68} />
        </mesh>

        <group position={[0, 0.7, -0.02]} rotation={[-0.1, 0, 0]}>
          <mesh castShadow={shadowsEnabled}>
            <boxGeometry args={[1.08, 1.26, 0.075]} />
            <meshStandardMaterial
              color={isSelected ? AAC_3D_PALETTE.copperLight : "#886B49"}
              roughness={0.38}
              metalness={0.68}
            />
          </mesh>

          {coverTex && (
            <mesh position={[0, 0, 0.042]}>
              <planeGeometry args={[0.96, 1.14]} />
              <meshStandardMaterial
                map={coverTex}
                emissive="#FFFFFF"
                emissiveMap={coverTex}
                emissiveIntensity={isSelected ? 0.4 : 0.28}
                roughness={0.55}
                metalness={0.05}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* Selected Overhead Copper Accent Halo */}
      {isSelected && (
        <mesh position={[0, 2.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.4, 0.024, 10, 32]} />
          <meshStandardMaterial
            color={AAC_3D_PALETTE.copperLight}
            emissive={AAC_3D_PALETTE.copperLight}
            emissiveIntensity={1.0}
          />
        </mesh>
      )}
    </group>
  );
}
