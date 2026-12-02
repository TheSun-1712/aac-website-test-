import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/**
 * Shared AAC Midnight Graphite & Oxidised Copper 3D Palette + PBR Material Specs
 */
export const AAC_3D_PALETTE = {
  bg: "#242521",
  bgDeep: "#1B1C18",
  elevated: "#2D2E28",
  surface: "#36372F",
  surfaceRaised: "#414238",
  structuralMetal: "#292A25",
  border: "#535448",
  textPrimary: "#F0EDE3",
  textSecondary: "#C0BBAE",
  copper: "#B97858",
  copperHover: "#D0926F",
  copperLight: "#DDAF8D",
  copperDeep: "#88543F",
  agedBronze: "#886B49",
  patina: "#688A7B",
  jade: "#719889",
  jadeHover: "#8EAA9C",
  jadeLight: "#A8BFAE",
  jadeDeep: "#456A5E",
  burgundy: "#A75B65",
  burgundyHover: "#C17B80",
  burgundyLight: "#D58A83",
  burgundyDeep: "#713D45",
  brass: "#C4A878",
  antiqueGold: "#C2A36B",
  frostedGlass: "#D2D2BE",
  paper: "#E9E0CF",
  // Legacy key aliases mapped cleanly to copper/stone so consumers remain intact
  cobalt: "#B97858",
  cobaltLight: "#DDAF8D",
  cobaltDeep: "#88543F",
  teal: "#719889",
  warmAmber: "#C2A36B",
};

export const AAC_3D_PBR_PRESETS = {
  brushedCopper: { color: "#B97858", metalness: 0.72, roughness: 0.34 },
  agedBronze: { color: "#886B49", metalness: 0.65, roughness: 0.45 },
  patinatedMetal: { color: "#688A7B", metalness: 0.55, roughness: 0.48 },
  graphiteMetal: { color: "#292A25", metalness: 0.35, roughness: 0.6 },
  architecturalStone: { color: "#36372F", metalness: 0.14, roughness: 0.72 },
  frostedGlass: { color: "#D2D2BE", transparent: true, opacity: 0.14, roughness: 0.22, metalness: 0.1 },
};

/**
 * Check WebGL availability safely in browser environments.
 */
export function checkWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Error boundary so any WebGL/shader runtime issue degrades cleanly to the 2D view.
 */
class ThreeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(err) {
    if (this.props.onError) {
      this.props.onError(err);
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

/**
 * Smooth, interruptible camera transition rig paired with constrained OrbitControls.
 * Cancels programmatic glide immediately if the user drags or scrolls.
 */
export function CameraRig({
  targetPosition,
  targetLookAt,
  transitionKey,
  reducedMotion = false,
  minDistance = 4,
  maxDistance = 38,
  minPolarAngle = 0.22,
  maxPolarAngle = Math.PI / 2 - 0.06,
}) {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const goalPosRef = useRef(new THREE.Vector3(...targetPosition));
  const goalLookRef = useRef(new THREE.Vector3(...targetLookAt));
  const transitioningRef = useRef(false);
  const currentLookRef = useRef(new THREE.Vector3(...targetLookAt));

  useEffect(() => {
    goalPosRef.current.set(...targetPosition);
    goalLookRef.current.set(...targetLookAt);

    if (reducedMotion) {
      camera.position.copy(goalPosRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalLookRef.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(goalLookRef.current);
      }
      transitioningRef.current = false;
      return;
    }

    transitioningRef.current = true;
  }, [targetPosition, targetLookAt, transitionKey, reducedMotion, camera]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (transitioningRef.current) {
      const alpha = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(goalPosRef.current, alpha);
      currentLookRef.current.lerp(goalLookRef.current, alpha);

      if (controlsRef.current) {
        controlsRef.current.target.copy(currentLookRef.current);
        controlsRef.current.update();
      } else {
        camera.lookAt(currentLookRef.current);
      }

      if (
        camera.position.distanceToSquared(goalPosRef.current) < 0.01 &&
        currentLookRef.current.distanceToSquared(goalLookRef.current) < 0.01
      ) {
        camera.position.copy(goalPosRef.current);
        if (controlsRef.current) {
          controlsRef.current.target.copy(goalLookRef.current);
          controlsRef.current.update();
        }
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.62}
      zoomSpeed={0.8}
      panSpeed={0.55}
      minDistance={minDistance}
      maxDistance={maxDistance}
      minPolarAngle={minPolarAngle}
      maxPolarAngle={maxPolarAngle}
      onStart={() => {
        // User input immediately interrupts automatic camera glide
        transitioningRef.current = false;
      }}
    />
  );
}

/**
 * Shared architectural PBR lighting rig (warm key light + subtle mineral rim fill).
 */
export function ArchitecturalLightingRig({
  shadowsEnabled = true,
  keyColor = "#F0EDE3",
  fillColor = "#B97858",
  ambientIntensity = 0.62,
}) {
  return (
    <>
      <ambientLight intensity={ambientIntensity} color="#E6E0D2" />
      <hemisphereLight args={["#D6CEBE", "#1B1C18", 0.58]} />
      <directionalLight
        position={[14, 24, 16]}
        intensity={1.32}
        color={keyColor}
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowsEnabled ? 1024 : 512}
        shadow-mapSize-height={shadowsEnabled ? 1024 : 512}
        shadow-camera-near={2}
        shadow-camera-far={70}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-18, 12, -14]} intensity={0.48} color={fillColor} />
    </>
  );
}

/**
 * Builds a clean, self-contained CanvasTexture cover plaque when an item has no photo
 * or while/if remote cover loading is unavailable. Supports dark architectural or warm ivory paper modes.
 */
export function createCoverArtworkTexture({
  title = "AAC Archive",
  topMeta = "ARCHIVE",
  bottomMeta = "",
  accentColor = "#719889",
  paperMode = false,
  width = 512,
  height = 640,
}) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const bg = paperMode ? "#E9E0CF" : "#292A25";
  const fg = paperMode ? "#302D27" : "#F0EDE3";
  const muted = paperMode ? "#786F60" : "#C0BBAE";
  const rule = paperMode ? "#C9B99C" : "#535448";

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural frame
  ctx.strokeStyle = rule;
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  // Top accent rule
  ctx.fillStyle = accentColor;
  ctx.fillRect(18, 18, width - 36, 12);

  // Header metadata
  ctx.fillStyle = accentColor;
  ctx.font = "700 20px monospace";
  ctx.textAlign = "left";
  ctx.fillText(String(topMeta || "").slice(0, 32).toUpperCase(), 42, 74);

  // Subtle geometric rule under header
  ctx.fillStyle = rule;
  ctx.fillRect(42, 92, width - 84, 2);

  // Wrapped main headline / paper title
  ctx.fillStyle = fg;
  ctx.font = "700 32px sans-serif";
  const words = String(title || "Untitled").split(/\s+/);
  let line = "";
  let y = 152;
  const maxWidth = width - 84;
  const lineH = 44;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && i > 0) {
      lineCount++;
      if (lineCount >= 6) {
        ctx.fillText(`${line}...`, 42, y);
        line = "";
        break;
      }
      ctx.fillText(line, 42, y);
      line = words[i];
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, 42, y);
  }

  // Geometric editorial bars near lower band
  ctx.fillStyle = rule;
  ctx.fillRect(42, height - 118, width - 84, 2);
  ctx.fillStyle = accentColor;
  ctx.fillRect(42, height - 118, 96, 3);

  // Footer attribution
  ctx.fillStyle = muted;
  ctx.font = "600 18px monospace";
  ctx.fillText(String(bottomMeta || "ADVANCED ACADEMIC CENTER").slice(0, 38), 42, height - 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Loads an external/local cover photo asynchronously with automatic procedural fallback
 * and proper Three.js texture disposal on change/unmount.
 */
export function useCoverTextureWithFallback(
  imageUrl,
  { title, topMeta, bottomMeta, accentColor, paperMode = false, width = 512, height = 640 }
) {
  const [photoTex, setPhotoTex] = useState(null);

  const fallbackTex = useMemo(
    () =>
      createCoverArtworkTexture({
        title,
        topMeta,
        bottomMeta,
        accentColor,
        paperMode,
        width,
        height,
      }),
    [title, topMeta, bottomMeta, accentColor, paperMode, width, height]
  );

  useEffect(() => {
    return () => {
      if (fallbackTex) fallbackTex.dispose();
    };
  }, [fallbackTex]);

  useEffect(() => {
    if (!imageUrl || typeof window === "undefined") {
      setPhotoTex(null);
      return;
    }
    let cancelled = false;
    let loadedTex = null;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      imageUrl,
      (tex) => {
        if (cancelled) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        loadedTex = tex;
        setPhotoTex(tex);
      },
      undefined,
      () => {
        if (!cancelled) setPhotoTex(null);
      }
    );

    return () => {
      cancelled = true;
      if (loadedTex) loadedTex.dispose();
    };
  }, [imageUrl]);

  return photoTex || fallbackTex;
}

/**
 * Ensures renderer and scene geometries/materials are disposed cleanly on unmount.
 */
function SceneLifecycleManager() {
  const { gl, scene } = useThree();
  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        if (obj.geometry && typeof obj.geometry.dispose === "function") {
          obj.geometry.dispose();
        }
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m && typeof m.dispose === "function" && m.dispose());
          } else if (typeof obj.material.dispose === "function") {
            obj.material.dispose();
          }
        }
      });
      if (gl && typeof gl.dispose === "function") {
        gl.dispose();
      }
    };
  }, [gl, scene]);
  return null;
}

/**
 * AACThreeStage
 * Reusable R3F Canvas container handling WebGL checks, responsive quality settings,
 * reduced motion, fog depth, and graceful 2D fallback.
 */
export default function AACThreeStage({
  children,
  fallback = null,
  quality = "balanced", // "high" | "balanced" | "low"
  initialCamera = { position: [0, 10.5, 22.5], fov: 44 },
  fogColor = AAC_3D_PALETTE.bg,
  fogRange = [28, 72],
  className = "",
  ariaLabel = "Interactive 3D Exhibition Stage",
}) {
  const [webglOk, setWebglOk] = useState(true);
  const [runtimeFailed, setRuntimeFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglOk(checkWebGLSupport());
    if (typeof window !== "undefined" && window.matchMedia) {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const handler = (e) => setReducedMotion(e.matches);
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, []);

  const dpr = useMemo(() => {
    if (quality === "high") return [1, 2];
    if (quality === "low") return [1, 1];
    return [1, 1.5];
  }, [quality]);

  const shadowsEnabled = quality !== "low";

  if (!webglOk || runtimeFailed) {
    return fallback;
  }

  return (
    <ThreeErrorBoundary fallback={fallback} onError={() => setRuntimeFailed(true)}>
      <div
        className={`relative w-full h-full overflow-hidden ${className}`}
        role="region"
        aria-label={ariaLabel}
      >
        <Canvas
          shadows={shadowsEnabled}
          dpr={dpr}
          camera={{
            position: initialCamera.position,
            fov: initialCamera.fov || 44,
            near: 0.2,
            far: 120,
          }}
          gl={{
            antialias: quality !== "low",
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
        >
          <color attach="background" args={[fogColor]} />
          <fog attach="fog" args={[fogColor, fogRange[0], fogRange[1]]} />
          <SceneLifecycleManager />
          {typeof children === "function"
            ? children({ shadowsEnabled, reducedMotion, quality })
            : children}
        </Canvas>
      </div>
    </ThreeErrorBoundary>
  );
}
