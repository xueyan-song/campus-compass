// Everything personal stays in this browser (localStorage). Nothing is sent to a server.
import type { Profile, SavedItem, Vote } from './types';

const KEYS = {
  profile: 'cc.profile.v1',
  saved: 'cc.saved.v1',
  votes: 'cc.votes.v1',
  visits: 'cc.visits.v1',
} as const;

export function storageAvailable(): boolean {
  try {
    const k = '__cc_test__';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event('cc-storage'));
    return true;
  } catch {
    return false;
  }
}

export const loadProfile = () => read<Profile | null>(KEYS.profile, null);
export const saveProfile = (p: Profile) => write(KEYS.profile, p);

export const loadSaved = () => read<SavedItem[]>(KEYS.saved, []);
export const writeSaved = (items: SavedItem[]) => write(KEYS.saved, items);

export const loadVotes = () => read<Record<string, Vote>>(KEYS.votes, {});
export const writeVotes = (v: Record<string, Vote>) => write(KEYS.votes, v);

/** Records the visit day; returns true if the user had visited on an earlier day. */
export function recordVisit(today: string): boolean {
  const days = read<string[]>(KEYS.visits, []);
  const returning = days.some((d) => d !== today);
  if (!days.includes(today)) write(KEYS.visits, [...days.slice(-30), today]);
  return returning;
}

export function clearAll() {
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
    window.dispatchEvent(new Event('cc-storage'));
  } catch {
    /* ignore */
  }
}
