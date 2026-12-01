import { useEffect, useRef } from 'react';
import { unlockAchievement } from './store';

/** Awards exploration achievements as the active section changes. */
export function useExplorationTracking(activeId: string, allIds: readonly string[]) {
  const visited = useRef(new Set<string>());

  useEffect(() => {
    if (!activeId) return;
    visited.current.add(activeId);

    if (activeId !== allIds[0]) unlockAchievement('liftoff');
    if (allIds.every((id) => visited.current.has(id))) unlockAchievement('cartographer');
  }, [activeId, allIds]);
}
