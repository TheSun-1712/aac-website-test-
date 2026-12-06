import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";

/**
 * Generates a deterministic record identifier across research, news, and publication models.
 */
export function resolveArchiveItemId(item, idx = 0, prefix = "entry") {
  return String(item?.id || item?._id || item?.slug || `${prefix}-${idx}`);
}

/**
 * Shared selection, ?id= URL deep-linking, Next/Prev traversal, and keyboard hook
 * for AACInteractiveArchive pages (Knowledge Observatory, Signal Room, Hall of Distinction).
 */
export function useArchiveSelection({
  items = [],
  filteredItems = [],
  idPrefix = "entry",
  onSelectHook = null,
  onClearHook = null,
  enableArrowKeys = true,
  onEscapeOverride = null,
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(null);

  const idMap = useMemo(() => {
    const map = new Map();
    items.forEach((item, idx) => {
      const id = resolveArchiveItemId(item, idx, idPrefix);
      map.set(item, id);
    });
    return map;
  }, [items, idPrefix]);

  const getId = useCallback(
    (item, fallbackIdx = 0) =>
      idMap.get(item) || resolveArchiveItemId(item, fallbackIdx, idPrefix),
    [idMap, idPrefix]
  );

  const selectedItem = useMemo(() => {
    if (!selectedId) return null;
    return items.find((item, idx) => getId(item, idx) === selectedId) || null;
  }, [items, selectedId, getId]);

  // Sync URL ?id= -> React state on initial load and browser Back/Forward
  useEffect(() => {
    if (!router.isReady || items.length === 0) return;
    const queryId = router.query?.id ? String(router.query.id) : null;
    if (queryId) {
      const exists = items.some((item, idx) => getId(item, idx) === queryId);
      if (exists) {
        setSelectedId(queryId);
      }
    } else {
      setSelectedId(null);
    }
  }, [router.isReady, router.query?.id, items, getId]);

  const syncUrlId = useCallback(
    (nextId) => {
      if (!router.isReady) return;
      const current = router.query?.id ? String(router.query.id) : null;
      if (nextId === current) return;

      const nextQuery = { ...router.query };
      if (nextId) {
        nextQuery.id = nextId;
      } else {
        delete nextQuery.id;
      }

      router.push(
        { pathname: router.pathname, query: nextQuery },
        undefined,
        { shallow: true }
      );
    },
    [router]
  );

  const selectById = useCallback(
    (id) => {
      if (!id) return;
      setSelectedId(id);
      syncUrlId(id);
      if (onSelectHook) onSelectHook(id);
    },
    [syncUrlId, onSelectHook]
  );

  const clearSelection = useCallback(() => {
    setSelectedId(null);
    syncUrlId(null);
    if (onClearHook) onClearHook();
  }, [syncUrlId, onClearHook]);

  const activeFilteredIdx = useMemo(() => {
    if (!selectedId || filteredItems.length === 0) return -1;
    return filteredItems.findIndex((item, idx) => getId(item, idx) === selectedId);
  }, [filteredItems, selectedId, getId]);

  const stepSelection = useCallback(
    (delta) => {
      if (filteredItems.length === 0) return;
      const nextIdx =
        activeFilteredIdx === -1
          ? delta > 0
            ? 0
            : filteredItems.length - 1
          : (activeFilteredIdx + delta + filteredItems.length) % filteredItems.length;
      const targetItem = filteredItems[nextIdx];
      const targetId = getId(targetItem, nextIdx);
      selectById(targetId);
    },
    [filteredItems, activeFilteredIdx, getId, selectById]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.key === "Escape") {
        if (onEscapeOverride && onEscapeOverride()) return;
        if (selectedId) clearSelection();
        return;
      }

      if (enableArrowKeys && selectedId && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        stepSelection(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableArrowKeys, selectedId, stepSelection, clearSelection, onEscapeOverride]);

  return {
    getId,
    selectedId,
    selectedItem,
    activeFilteredIdx,
    selectById,
    selectNext: () => stepSelection(1),
    selectPrev: () => stepSelection(-1),
    clearSelection,
  };
}
