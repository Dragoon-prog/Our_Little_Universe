import type { WorldId } from '../config/worlds';

export type FlowerBloomState = 'bud' | 'blooming' | 'bloomed';

export interface UniverseProgress {
  oceanVisited: boolean;
  sunflowerVisited: boolean;
  smiskiVisited: boolean;
  flowerStates: Record<string, FlowerBloomState>;
  discoveredSmiskis: string[];
  finalSurpriseUnlocked: boolean;
  envelopeOpened: boolean;
}

export const STORAGE_KEY = 'our-little-universe:progress:v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export function createDefaultProgress(): UniverseProgress {
  return {
    oceanVisited: false,
    sunflowerVisited: false,
    smiskiVisited: false,
    flowerStates: {},
    discoveredSmiskis: [],
    finalSurpriseUnlocked: false,
    envelopeOpened: false,
  };
}

export function isAllWorldsVisited(progress: UniverseProgress): boolean {
  return Boolean(
    progress.oceanVisited && progress.sunflowerVisited && progress.smiskiVisited,
  );
}

export function getVisitedCount(progress: UniverseProgress): number {
  return (
    (progress.oceanVisited ? 1 : 0) +
    (progress.sunflowerVisited ? 1 : 0) +
    (progress.smiskiVisited ? 1 : 0)
  );
}

export function sanitizeProgress(raw: unknown): UniverseProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  const flowerStates: Record<string, FlowerBloomState> = {};
  if (obj.flowerStates && typeof obj.flowerStates === 'object') {
    for (const [key, val] of Object.entries(obj.flowerStates as Record<string, unknown>)) {
      if (val === 'bud' || val === 'blooming' || val === 'bloomed') {
        // Never persist mid-animation state across reloads; treat blooming as bloomed or bud cleanly
        flowerStates[key] = val === 'blooming' ? 'bloomed' : val;
      }
    }
  }
  const discoveredSmiskis = Array.isArray(obj.discoveredSmiskis)
    ? Array.from(new Set(obj.discoveredSmiskis.filter((id): id is string => typeof id === 'string')))
    : [];

  const result: UniverseProgress = {
    oceanVisited: Boolean(obj.oceanVisited),
    sunflowerVisited: Boolean(obj.sunflowerVisited),
    smiskiVisited: Boolean(obj.smiskiVisited),
    flowerStates,
    discoveredSmiskis,
    finalSurpriseUnlocked: false,
    envelopeOpened: Boolean(obj.envelopeOpened),
  };
  result.finalSurpriseUnlocked = isAllWorldsVisited(result);
  return result;
}

let clearedLegacyLocal = false;

function resolveStorage(custom?: StorageLike): StorageLike | null {
  if (custom) return custom;
  if (typeof window !== 'undefined') {
    if (!clearedLegacyLocal) {
      clearedLegacyLocal = true;
      try {
        window.localStorage?.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
    if (window.sessionStorage) {
      return window.sessionStorage;
    }
  }
  return null;
}

/**
 * Pure helper deciding whether loading the homepage should reset session
 * progress so every fresh open of the link starts at the solar system
 * (without immediately showing the bouquet/letter).
 */
export function shouldResetOnHomeLoad(
  search: string,
  referrer: string,
  currentOrigin: string,
): boolean {
  const params = new URLSearchParams(search || '');
  if (params.get('surprise') === '1' || params.get('from') === 'world') {
    return false;
  }
  if (referrer && currentOrigin) {
    try {
      const refUrl = new URL(referrer);
      if (refUrl.origin === currentOrigin && refUrl.pathname.includes('/worlds/')) {
        return false;
      }
    } catch {
      // Malformed referrer — treat as fresh open
    }
  }
  return true;
}

export function loadProgress(customStorage?: StorageLike): UniverseProgress {
  const storage = resolveStorage(customStorage);
  if (!storage) return createDefaultProgress();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UniverseProgress, customStorage?: StorageLike): UniverseProgress {
  const next: UniverseProgress = {
    ...progress,
    finalSurpriseUnlocked: isAllWorldsVisited(progress),
  };
  const storage = resolveStorage(customStorage);
  if (storage) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota/storage errors in restricted contexts
    }
  }
  return next;
}

export function markWorldVisited(
  worldId: WorldId,
  customStorage?: StorageLike,
): UniverseProgress {
  const current = loadProgress(customStorage);
  const updated: UniverseProgress = {
    ...current,
    oceanVisited: worldId === 'ocean' ? true : current.oceanVisited,
    sunflowerVisited: worldId === 'sunflower' ? true : current.sunflowerVisited,
    smiskiVisited: worldId === 'smiski' ? true : current.smiskiVisited,
  };
  return saveProgress(updated, customStorage);
}

export function setFlowerState(
  flowerId: string,
  state: FlowerBloomState,
  customStorage?: StorageLike,
): UniverseProgress {
  const current = loadProgress(customStorage);
  return saveProgress(
    {
      ...current,
      flowerStates: {
        ...current.flowerStates,
        [flowerId]: state,
      },
    },
    customStorage,
  );
}

export function setAllFlowerStates(
  states: Record<string, FlowerBloomState>,
  customStorage?: StorageLike,
): UniverseProgress {
  const current = loadProgress(customStorage);
  return saveProgress(
    {
      ...current,
      flowerStates: { ...states },
    },
    customStorage,
  );
}

export function markSmiskiDiscovered(
  smiskiId: string,
  customStorage?: StorageLike,
): UniverseProgress {
  const current = loadProgress(customStorage);
  if (current.discoveredSmiskis.includes(smiskiId)) return current;
  return saveProgress(
    {
      ...current,
      discoveredSmiskis: [...current.discoveredSmiskis, smiskiId],
    },
    customStorage,
  );
}

export function markEnvelopeOpened(customStorage?: StorageLike): UniverseProgress {
  const current = loadProgress(customStorage);
  return saveProgress(
    {
      ...current,
      envelopeOpened: true,
    },
    customStorage,
  );
}

export function resetProgress(customStorage?: StorageLike): UniverseProgress {
  const fresh = createDefaultProgress();
  return saveProgress(fresh, customStorage);
}
