import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useArchiveSelection } from "@/components/archive/useArchiveSelection";
import ResearchFolderVault from "@/components/garcy/ResearchFolderVault";
import ResearchBifoldModal from "@/components/garcy/ResearchBifoldModal";
import { extractResearchYear } from "@/components/archive/researchMetadata";

/**
 * GarcyResearchObservatory
 * Black & Lilac Floating File Vault for AAC Research Papers featuring:
 * - Stepped 3D filing drawer of research folders with lilac tabs & DB thumbnails
 * - Left vertical progress rail with keyboard/wheel/click navigation
 * - 3D center-hinge bifold open dossier strictly displaying real DB metadata & links
 */
export default function GarcyResearchObservatory({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const yb = parseInt(String(extractResearchYear(b)).match(/\d{4}/)?.[0] || "0", 10);
      const ya = parseInt(String(extractResearchYear(a)).match(/\d{4}/)?.[0] || "0", 10);
      if (yb !== ya) return yb - ya;
      return String(a.title || "").localeCompare(String(b.title || ""));
    });
  }, [items]);

  useEffect(() => {
    setActiveIndex((prev) => {
      if (sortedItems.length === 0) return 0;
      return Math.min(prev, sortedItems.length - 1);
    });
  }, [sortedItems.length]);

  const {
    selectedItem,
    getId,
    selectById,
    clearSelection,
    selectPrev,
    selectNext,
    activeFilteredIdx,
  } = useArchiveSelection({
    items: sortedItems,
    filteredItems: sortedItems,
    idPrefix: "research",
    enableArrowKeys: false,
  });

  useEffect(() => {
    if (activeFilteredIdx >= 0) {
      setActiveIndex(activeFilteredIdx);
    }
  }, [activeFilteredIdx]);

  const handleOpenPaper = (item) => {
    const idx = sortedItems.indexOf(item);
    const id = getId(item, idx >= 0 ? idx : activeIndex);
    selectById(id);
  };

  return (
    <section
      aria-label="Research Papers"
      className="research-vault-bg relative w-full min-h-[calc(100vh-var(--aac-header-height,0px))] overflow-hidden"
    >
      <ResearchFolderVault
        items={sortedItems}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onOpenPaper={handleOpenPaper}
        isModalOpen={Boolean(selectedItem)}
        getRecordId={getId}
      />

      <AnimatePresence>
        {selectedItem && (
          <ResearchBifoldModal
            selectedItem={selectedItem}
            activeIndex={activeFilteredIdx >= 0 ? activeFilteredIdx : activeIndex}
            totalItems={sortedItems.length || 1}
            onClose={clearSelection}
            onPrev={selectPrev}
            onNext={selectNext}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
