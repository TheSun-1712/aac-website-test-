import React, { useMemo } from "react";
import AACThreeStage, {
  AAC_3D_PALETTE,
  ArchitecturalLightingRig,
  CameraRig,
} from "../AACThreeStage";
import HallArchitectureGreybox from "./HallArchitectureGreybox";
import HallExhibitGreybox from "./HallExhibitGreybox";
import {
  OVERVIEW_CAMERA,
  buildHallExhibitsLayout,
} from "./hallLayout";

/**
 * HallOfDistinctionScene
 * Full-bleed edge-to-edge architectural 3D museum stage controlled via GarcyNavbar
 * contextual bar and the collapsible side Archive Index rail.
 */
export default function HallOfDistinctionScene({
  items = [],
  allItems = [],
  selectedId = null,
  activeWing = null,
  transitionCount = 0,
  quality = "balanced",
  onSelectExhibit,
  onSelectWing,
  onClearSelection,
  onAdvanceTransition,
  fallback2D = null,
}) {
  const layoutSource = items.length > 0 ? items : allItems;
  const { placements, wingCameraMap, groupedCounts } = useMemo(
    () => buildHallExhibitsLayout(layoutSource),
    [layoutSource]
  );

  const selectedPlacement = useMemo(
    () => placements.find((p) => p.id === selectedId) || null,
    [placements, selectedId]
  );

  const cameraTarget = useMemo(() => {
    if (selectedPlacement) {
      return {
        position: selectedPlacement.cameraPosition,
        lookAt: selectedPlacement.cameraLookAt,
      };
    }
    if (activeWing && wingCameraMap[activeWing]) {
      return wingCameraMap[activeWing];
    }
    return OVERVIEW_CAMERA;
  }, [selectedPlacement, activeWing, wingCameraMap]);

  const activeWingId = selectedPlacement?.wingId || activeWing;

  return (
    <div className="relative w-full h-full">
      <AACThreeStage
        quality={quality}
        initialCamera={{ position: OVERVIEW_CAMERA.position, fov: 48 }}
        fogColor={AAC_3D_PALETTE.bg}
        fogRange={[24, 68]}
        fallback={fallback2D}
        ariaLabel="AAC Hall of Distinction 3D Virtual Museum"
      >
        {({ shadowsEnabled, reducedMotion }) => (
          <>
            <ArchitecturalLightingRig
              shadowsEnabled={shadowsEnabled}
              keyColor="#F5F2EA"
              fillColor={AAC_3D_PALETTE.copperLight}
              ambientIntensity={0.86}
            />
            <pointLight
              position={[0, 4.8, 3.4]}
              intensity={1.35}
              distance={24}
              color="#F5F2EA"
            />
            <CameraRig
              targetPosition={cameraTarget.position}
              targetLookAt={cameraTarget.lookAt}
              transitionKey={`${selectedId || ""}-${activeWing || ""}-${transitionCount}`}
              reducedMotion={reducedMotion}
            />

            <HallArchitectureGreybox
              activeWingId={activeWingId}
              groupedCounts={groupedCounts}
              onSelectWing={(wingId) => {
                onClearSelection?.();
                onSelectWing?.(wingId);
                onAdvanceTransition?.();
              }}
              shadowsEnabled={shadowsEnabled}
              reducedMotion={reducedMotion}
            />

            {placements.map((placement) => (
              <HallExhibitGreybox
                key={placement.id}
                placement={placement}
                isSelected={selectedId === placement.id}
                onSelect={(id) => {
                  onAdvanceTransition?.();
                  onSelectExhibit?.(id);
                }}
                shadowsEnabled={shadowsEnabled}
                reducedMotion={reducedMotion}
              />
            ))}

            {selectedPlacement && (
              <pointLight
                position={[
                  selectedPlacement.position[0],
                  4.4,
                  selectedPlacement.position[2],
                ]}
                intensity={3.8}
                distance={8}
                decay={2}
                color={AAC_3D_PALETTE.copperLight}
              />
            )}
          </>
        )}
      </AACThreeStage>
    </div>
  );
}
