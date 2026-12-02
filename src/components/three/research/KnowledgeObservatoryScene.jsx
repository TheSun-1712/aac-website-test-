import React, { useMemo } from "react";
import AACThreeStage, {
  AAC_3D_PALETTE,
  ArchitecturalLightingRig,
  CameraRig,
} from "../AACThreeStage";
import ObservatoryArchitecture from "./ObservatoryArchitecture";
import ResearchDocumentArtefact from "./ResearchDocumentArtefact";
import {
  OBSERVATORY_OVERVIEW_CAMERA,
  buildObservatoryLayout,
} from "./observatoryLayout";

/**
 * KnowledgeObservatoryScene
 * Full-bleed edge-to-edge architectural 3D Observatory stage controlled cleanly
 * via GarcyNavbar contextual bar and the collapsible side Research Directory.
 */
export default function KnowledgeObservatoryScene({
  items = [],
  allItems = [],
  selectedId = null,
  activeDomainFilter = "all",
  transitionTick = 0,
  quality = "balanced",
  onSelectPaper,
  onSelectDomain,
  onClearSelection,
  onAdvanceTick,
  fallback2D = null,
}) {
  const source = items.length > 0 ? items : allItems;
  const { clusters, placements, domainCameraMap, connections } = useMemo(
    () => buildObservatoryLayout(source),
    [source]
  );

  const selectedPlacement = useMemo(
    () => placements.find((p) => p.id === selectedId) || null,
    [placements, selectedId]
  );

  const relatedIds = useMemo(() => {
    if (!selectedId) return new Set();
    const set = new Set();
    connections.forEach((c) => {
      if (c.fromId === selectedId) set.add(c.toId);
      if (c.toId === selectedId) set.add(c.fromId);
    });
    return set;
  }, [selectedId, connections]);

  const focusedDomain =
    selectedPlacement?.domain ||
    (activeDomainFilter !== "all" ? activeDomainFilter : null);

  const cameraTarget = useMemo(() => {
    if (selectedPlacement) {
      return {
        position: selectedPlacement.cameraPosition,
        lookAt: selectedPlacement.cameraLookAt,
      };
    }
    if (activeDomainFilter !== "all" && domainCameraMap[activeDomainFilter]) {
      return domainCameraMap[activeDomainFilter];
    }
    return OBSERVATORY_OVERVIEW_CAMERA;
  }, [selectedPlacement, activeDomainFilter, domainCameraMap]);

  return (
    <div className="relative w-full h-full">
      <AACThreeStage
        quality={quality}
        initialCamera={{ position: OBSERVATORY_OVERVIEW_CAMERA.position, fov: 48 }}
        fogColor={AAC_3D_PALETTE.bg}
        fogRange={[24, 66]}
        fallback={fallback2D}
        ariaLabel="AAC Knowledge Observatory 3D Research Visualization"
      >
        {({ shadowsEnabled, reducedMotion }) => (
          <>
            <ArchitecturalLightingRig
              shadowsEnabled={shadowsEnabled}
              keyColor="#F5F2EA"
              fillColor={AAC_3D_PALETTE.jade}
              ambientIntensity={0.82}
            />
            <CameraRig
              targetPosition={cameraTarget.position}
              targetLookAt={cameraTarget.lookAt}
              transitionKey={`${selectedId || ""}-${activeDomainFilter}-${transitionTick}`}
              reducedMotion={reducedMotion}
            />

            <ObservatoryArchitecture
              clusters={clusters}
              connections={connections}
              activeDomain={focusedDomain}
              selectedPaperId={selectedId}
              onSelectDomain={(dom) => {
                onClearSelection?.();
                onSelectDomain?.(activeDomainFilter === dom ? "all" : dom);
                onAdvanceTick?.();
              }}
              shadowsEnabled={shadowsEnabled}
              reducedMotion={reducedMotion}
            />

            {placements.map((placement) => (
              <ResearchDocumentArtefact
                key={placement.id}
                placement={placement}
                isSelected={selectedId === placement.id}
                isRelatedHighlight={relatedIds.has(placement.id)}
                onSelect={(id) => {
                  onAdvanceTick?.();
                  onSelectPaper?.(id);
                }}
                shadowsEnabled={shadowsEnabled}
              />
            ))}

            {selectedPlacement && (
              <pointLight
                position={[
                  selectedPlacement.position[0],
                  3.8,
                  selectedPlacement.position[2],
                ]}
                intensity={3.8}
                distance={8}
                decay={2}
                color={AAC_3D_PALETTE.jadeLight}
              />
            )}
          </>
        )}
      </AACThreeStage>
    </div>
  );
}
