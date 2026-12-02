import React, { useMemo, useState } from "react";
import AACThreeStage, {
  AAC_3D_PALETTE,
  ArchitecturalLightingRig,
  CameraRig,
} from "@/components/three/AACThreeStage";
import SignalRoomArchitecture from "@/components/three/news/SignalRoomArchitecture";
import EditorialDisplayPanel from "@/components/three/news/EditorialDisplayPanel";
import { SIGNAL_ROOM_OVERVIEW_CAMERA } from "@/components/three/news/signalRoomLayout";

export default function SignalRoomScene({
  layout,
  selectedId = null,
  filteredIds,
  activeCategoryId = "all",
  cameraFocusCategoryId = "all",
  transitionTick = 0,
  quality = "balanced",
  onSelectItem,
  reducedMotion = false,
  fallback2D = null,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const items = layout?.items || [];
  const categories = layout?.categories || [];
  const overviewCam = layout?.overviewCamera || SIGNAL_ROOM_OVERVIEW_CAMERA;

  const activeCategoryPreset = useMemo(() => {
    if (cameraFocusCategoryId === "all") return null;
    return categories.find((c) => c.id === cameraFocusCategoryId) || null;
  }, [categories, cameraFocusCategoryId]);

  const selectedLayoutItem = useMemo(() => {
    if (!selectedId) return null;
    return items.find((i) => i.id === selectedId) || null;
  }, [items, selectedId]);

  const hoveredLayoutItem = useMemo(() => {
    if (!hoveredId) return null;
    return items.find((i) => i.id === hoveredId) || null;
  }, [items, hoveredId]);

  const cameraTarget = useMemo(() => {
    if (selectedLayoutItem?.focusCamera) {
      return selectedLayoutItem.focusCamera;
    }
    if (activeCategoryPreset?.camera) {
      return activeCategoryPreset.camera;
    }
    return overviewCam;
  }, [selectedLayoutItem, activeCategoryPreset, overviewCam]);

  const transitionKey = `${selectedLayoutItem?.id || ""}-${cameraFocusCategoryId}-${transitionTick}`;

  return (
    <div className="relative w-full h-full">
      <AACThreeStage
        quality={quality}
        initialCamera={{ position: overviewCam.position, fov: 49 }}
        fogColor={AAC_3D_PALETTE.bg}
        fogRange={[26, 68]}
        fallback={fallback2D}
        ariaLabel="Interactive 3D AAC Signal Room featuring editorial news dispatches organized by category"
      >
        {({ shadowsEnabled, reducedMotion: stageReduced }) => (
          <>
            <ArchitecturalLightingRig
              shadowsEnabled={shadowsEnabled}
              keyColor="#F5F2EA"
              fillColor={AAC_3D_PALETTE.burgundyLight}
              ambientIntensity={0.9}
            />

            <pointLight
              position={[0, 4.8, 3.2]}
              intensity={1.55}
              distance={24}
              color="#F5F2EA"
            />
            <pointLight
              position={[-5.5, 4.2, -3.5]}
              intensity={1.15}
              distance={18}
              color={AAC_3D_PALETTE.burgundyLight}
            />
            <pointLight
              position={[5.5, 4.2, -3.5]}
              intensity={1.15}
              distance={18}
              color={AAC_3D_PALETTE.agedBronze}
            />

            <CameraRig
              targetPosition={cameraTarget.position}
              targetLookAt={cameraTarget.lookAt}
              transitionKey={transitionKey}
              reducedMotion={reducedMotion || stageReduced}
              minDistance={2.4}
              maxDistance={24}
              maxPolarAngle={Math.PI * 0.49}
            />

            <SignalRoomArchitecture
              layout={layout}
              activeCategoryId={
                cameraFocusCategoryId !== "all"
                  ? cameraFocusCategoryId
                  : activeCategoryId
              }
              selectedId={selectedId}
              hoveredId={hoveredId}
              reducedMotion={reducedMotion || stageReduced}
            />

            {items.map((item) => {
              const isSelected = selectedId === item.id;
              const isHovered = hoveredId === item.id;
              const isFilteredOut =
                filteredIds instanceof Set ? !filteredIds.has(item.id) : false;

              return (
                <EditorialDisplayPanel
                  key={item.id}
                  item={item}
                  isSelected={isSelected}
                  isHovered={isHovered}
                  isFilteredOut={isFilteredOut}
                  onSelect={(id) => onSelectItem?.(id)}
                  onHoverChange={setHoveredId}
                />
              );
            })}
          </>
        )}
      </AACThreeStage>

      {/* Live Hover Callout Chip */}
      {hoveredLayoutItem && !selectedId ? (
        <div
          className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-xl border backdrop-blur-md shadow-xl max-w-md text-center"
          style={{
            background: "rgba(36, 37, 33, 0.92)",
            borderColor: AAC_3D_PALETTE.burgundy,
          }}
        >
          <div
            className="text-[10px] font-mono uppercase tracking-wider"
            style={{ color: AAC_3D_PALETTE.burgundyLight }}
          >
            {hoveredLayoutItem.category} · {hoveredLayoutItem.formattedDate}
          </div>
          <div
            className="text-xs font-semibold truncate mt-0.5"
            style={{ color: AAC_3D_PALETTE.textPrimary }}
          >
            {hoveredLayoutItem.raw?.title}
          </div>
        </div>
      ) : null}
    </div>
  );
}
