import { useSyncExternalStore } from 'react';
import { storage } from '../../lib/storage';
import { ACHIEVEMENTS, XP_PER_LEVEL, type AchievementId } from './definitions';

/**
 * A minimal external store: framework-free state + subscribe, read in React
 * through useSyncExternalStore. Any module can call `unlockAchievement`
 * without prop drilling or a context provider.
 */
interface AchievementState {
  unlocked: Partial<Record<AchievementId, number>>;
  /** Achievements waiting to be shown as toasts, oldest first. */
  toasts: AchievementId[];
}

const STORAGE_KEY = 'gv:achievements:v1';
const validIds = new Set<string>(ACHIEVEMENTS.map((a) => a.id));

function loadUnlocked(): AchievementState['unlocked'] {
  const saved = storage.get<Record<string, number>>(STORAGE_KEY) ?? {};
  return Object.fromEntries(Object.entries(saved).filter(([id]) => validIds.has(id)));
}

let state: AchievementState = { unlocked: loadUnlocked(), toasts: [] };
const listeners = new Set<() => void>();

function setState(next: AchievementState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function unlockAchievement(id: AchievementId) {
  if (state.unlocked[id]) return;
  const unlocked = { ...state.unlocked, [id]: Date.now() };
  storage.set(STORAGE_KEY, unlocked);
  setState({ unlocked, toasts: [...state.toasts, id] });
}

export function dismissToast(id: AchievementId) {
  setState({ ...state, toasts: state.toasts.filter((t) => t !== id) });
}

export function resetAchievements() {
  storage.set(STORAGE_KEY, {});
  setState({ unlocked: {}, toasts: [] });
}

export function useAchievements() {
  const snapshot = useSyncExternalStore(subscribe, () => state, () => state);
  const xp = ACHIEVEMENTS.reduce((sum, a) => sum + (snapshot.unlocked[a.id] ? a.xp : 0), 0);

  return {
    unlocked: snapshot.unlocked,
    toasts: snapshot.toasts,
    unlockedCount: Object.keys(snapshot.unlocked).length,
    xp,
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    levelProgress: (xp % XP_PER_LEVEL) / XP_PER_LEVEL,
  };
}
