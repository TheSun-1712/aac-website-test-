import React, { useEffect, useRef } from "react";

// Lightweight seeded PRNG so each animation boil frame feels organic & sketchy without random strobe
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortestAngleDiff(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

/**
 * ScribbleCharacter
 * Recreates the adorable swirling-ink humanoid character from the reference gallery:
 * - Oversized tangled-loop ink head sphere + compact sketchy torso + striding legs & arms
 * - Smooth 360-degree turn orientation (headingAngle) with 3/4 & side-profile scissor strides,
 *   natural forward walk lean, shoulder narrowing in profile, and depth-sorted limbs
 * - Continuous hand-drawn ink boil + velocity-synced gait cycle
 */
export default function ScribbleCharacter({
  width = 110,
  height = 148,
  inkColor = "#111114",
  secondaryInk = "#2F3036",
  shadowColor = "rgba(0,0,0,0.22)",
  isWalking = false,
  facingX = 0, // fallback directional hint (-1, 0, 1)
  headingAngle = null, // 0 = away, +PI/2 = right, -PI/2 = left, PI = toward viewer
  speedRatio = 0, // 0..1 normalized velocity
  className = "",
  style = {},
}) {
  const canvasRef = useRef(null);
  const resolvedHeading =
    typeof headingAngle === "number"
      ? headingAngle
      : facingX > 0.1
        ? Math.PI * 0.5
        : facingX < -0.1
          ? -Math.PI * 0.5
          : 0;

  const stateRef = useRef({
    inkColor,
    secondaryInk,
    shadowColor,
    isWalking,
    headingAngle: resolvedHeading,
    speedRatio: isWalking ? Math.max(0.5, speedRatio || 1) : speedRatio,
  });

  stateRef.current = {
    inkColor,
    secondaryInk,
    shadowColor,
    isWalking,
    headingAngle: resolvedHeading,
    speedRatio: isWalking ? Math.max(0.35, speedRatio || 1) : speedRatio,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    let rafId = null;
    let boilTick = 0;
    let lastBoilTime = 0;
    let walkPhase = 0;
    let smoothHeading = stateRef.current.headingAngle;
    let smoothSpeed = stateRef.current.speedRatio;
    let lastTs = performance.now();

    const drawInkCluster = (cx, cy, rx, ry, loops, seed, lineW, color, alpha) => {
      const rand = mulberry32(seed);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (let i = 0; i < loops; i += 1) {
        ctx.beginPath();
        const segs = 5 + Math.floor(rand() * 3);
        const startAng = rand() * Math.PI * 2;
        const radiusBias = 0.35 + rand() * 0.72;
        const p0x = cx + Math.cos(startAng) * rx * radiusBias;
        const p0y = cy + Math.sin(startAng) * ry * radiusBias;
        ctx.moveTo(p0x, p0y);

        for (let s = 0; s < segs; s += 1) {
          const a1 = rand() * Math.PI * 2;
          const a2 = rand() * Math.PI * 2;
          const r1 = 0.25 + rand() * 0.85;
          const r2 = 0.25 + rand() * 0.85;
          const cpX = cx + Math.cos(a1) * rx * r1;
          const cpY = cy + Math.sin(a1) * ry * r1;
          const endX = cx + Math.cos(a2) * rx * r2;
          const endY = cy + Math.sin(a2) * ry * r2;
          ctx.quadraticCurveTo(cpX, cpY, endX, endY);
        }
        ctx.lineWidth = lineW * (0.65 + rand() * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const st = stateRef.current;

      // Fast responsive turn orientation toward actual walk heading
      const turnEase = 1 - Math.exp(-18 * dt);
      smoothHeading += shortestAngleDiff(smoothHeading, st.headingAngle) * turnEase;
      smoothSpeed += (st.speedRatio - smoothSpeed) * (1 - Math.exp(-18 * dt));

      const activelyStepping = st.isWalking || smoothSpeed > 0.08;
      const boilInterval = activelyStepping ? 64 : 115;
      if (now - lastBoilTime >= boilInterval) {
        boilTick = (boilTick + 1) % 6;
        lastBoilTime = now;
      }

      if (activelyStepping) {
        walkPhase += dt * (9.5 + smoothSpeed * 5.0);
      } else {
        const targetNeutral = Math.round(walkPhase / Math.PI) * Math.PI;
        walkPhase += (targetNeutral - walkPhase) * (1 - Math.exp(-14 * dt));
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Directional projection vectors:
      // sideSin: -1 (walking left), 0 (away/toward), +1 (walking right)
      // depthCos: +1 (walking away), 0 (side profile), -1 (walking toward viewer)
      const sideSin = Math.sin(smoothHeading);
      const depthCos = Math.cos(smoothHeading);
      const absSide = Math.abs(sideSin);

      const strideEnv = Math.min(1, smoothSpeed * 1.15);
      const bounce =
        activelyStepping
          ? Math.abs(Math.sin(walkPhase)) * (3.6 + smoothSpeed * 2.4)
          : Math.sin(now * 0.0028) * 1.05;

      // Clear directional turn tilt & head lead so side turns read unmistakably at a glance
      const leanOffsetX = sideSin * (3.0 + strideEnv * 5.8);
      const turnHeadLeadX = sideSin * (5.2 + strideEnv * 4.2);
      const swayHipX = activelyStepping ? Math.cos(walkPhase) * depthCos * 1.8 : 0;

      const baseFootY = height * 0.91;
      const cx = width * 0.5 + leanOffsetX * 0.45 + swayHipX;

      // Ground cast shadow shifts cleanly with side profile
      ctx.save();
      ctx.fillStyle = st.shadowColor;
      ctx.beginPath();
      ctx.ellipse(
        width * 0.5 + sideSin * 3,
        baseFootY + 3,
        width * (0.21 + absSide * 0.055 - bounce * 0.005),
        height * 0.036,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();

      const torsoCx = cx + leanOffsetX * 0.42;
      const torsoCy = height * 0.655 - bounce * 0.72 + Math.abs(depthCos) * strideEnv * 1.2;
      // Shoulders narrow smoothly when rotating into a side profile
      const torsoRx = width * (0.122 - absSide * 0.034);
      const torsoRy = height * 0.145;

      const headCx = cx + turnHeadLeadX;
      const headCy = height * 0.342 - bounce + (depthCos < 0 ? 1.5 : 0);
      const headR = width * 0.285;

      // Projected 3D legs (lateral hip spread when facing front/back + crisp V-stride when turning sideways!)
      const sinStep = Math.sin(walkPhase) * strideEnv;
      const liftL = Math.max(0, -Math.cos(walkPhase)) * strideEnv * 6.2;
      const liftR = Math.max(0, Math.cos(walkPhase)) * strideEnv * 6.2;

      const hipSpread = depthCos * width * 0.072;
      const profileStrideX = sideSin * 15.8;
      const depthStrideY = depthCos * 3.8;

      const footLX = cx - hipSpread - sinStep * profileStrideX;
      const footLY = baseFootY - height * 0.068 - liftL - sinStep * depthStrideY;
      const footRX = cx + hipSpread + sinStep * profileStrideX;
      const footRY = baseFootY - height * 0.068 - liftR + sinStep * depthStrideY;

      // Projected arm swings opposite to legs
      const swingArm = Math.cos(walkPhase) * strideEnv;
      const armSpread = torsoRx * (1.0 - absSide * 0.4);
      const armL = {
        x: torsoCx - armSpread + swingArm * sideSin * 11,
        y: torsoCy + swingArm * 4.2 + (activelyStepping ? 0 : Math.sin(now * 0.0025) * 1.3),
      };
      const armR = {
        x: torsoCx + armSpread - swingArm * sideSin * 11,
        y: torsoCy - swingArm * 4.2 - (activelyStepping ? 0 : Math.sin(now * 0.0025) * 1.3),
      };

      // Depth-sort far arm/leg behind torso when walking left/right so turns look genuinely 3D
      const rightIsFront = sideSin >= 0;
      const farLeg = rightIsFront ? { x: footLX, y: footLY, seed: 100 } : { x: footRX, y: footRY, seed: 200 };
      const nearLeg = rightIsFront ? { x: footRX, y: footRY, seed: 200 } : { x: footLX, y: footLY, seed: 100 };
      const farArm = rightIsFront ? armL : armR;
      const nearArm = rightIsFront ? armR : armL;

      // 1. Far limb pair (drawn behind torso)
      drawInkCluster(farLeg.x, farLeg.y, width * 0.05, height * 0.072, 10, farLeg.seed + boilTick * 7, 1.25, st.inkColor, 0.86);
      drawInkCluster(farArm.x, farArm.y, width * 0.04, height * 0.064, 7, 510 + boilTick * 5, 1.15, st.inkColor, 0.78);

      // 2. Torso scribble mass
      drawInkCluster(torsoCx, torsoCy, torsoRx, torsoRy, 22, 300 + boilTick * 13, 1.4, st.inkColor, 0.96);
      drawInkCluster(torsoCx + sideSin * 2.5, torsoCy, torsoRx * 0.84, torsoRy * 0.8, 12, 400 + boilTick * 17, 1.25, st.secondaryInk, 0.65);

      // 3. Near limb pair (drawn cleanly over torso edge when in profile)
      drawInkCluster(nearLeg.x, nearLeg.y, width * 0.052, height * 0.074, 11, nearLeg.seed + boilTick * 11, 1.3, st.inkColor, 0.95);
      drawInkCluster(nearArm.x, nearArm.y, width * 0.042, height * 0.066, 7, 610 + boilTick * 5, 1.18, st.inkColor, 0.9);

      // 4. Oversized swirling-ink head (shifted gently toward turn direction for clear attitude)
      drawInkCluster(headCx, headCy, headR, headR * 0.97, 36, 700 + boilTick * 19, 1.5, st.inkColor, 0.97);
      drawInkCluster(headCx + sideSin * 2.5, headCy, headR * 0.82, headR * 0.8, 26, 820 + boilTick * 23, 1.3, st.inkColor, 0.88);
      drawInkCluster(headCx + sideSin * 3.5, headCy, headR * 1.04, headR * 1.02, 12, 940 + boilTick * 29, 0.95, st.secondaryInk, 0.52);

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height, pointerEvents: "none", display: "block", ...style }}
      className={className}
      aria-hidden="true"
    />
  );
}
