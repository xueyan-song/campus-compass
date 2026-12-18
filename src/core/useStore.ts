import { useEffect, useState, useCallback } from 'react';
import type { Profile, SavedItem, Vote } from './types';
import * as storage from './storage';
import { track } from './analytics';

/** React hook over local storage; re-renders on any change in any component. */
export function useStore() {
  const [profile, setProfile] = useState<Profile | null>(() => storage.loadProfile());
  const [saved, setSaved] = useState<SavedItem[]>(() => storage.loadSaved());
  const [votes, setVotes] = useState<Record<string, Vote>>(() => storage.loadVotes());

  useEffect(() => {
    const sync = () => {
      setProfile(storage.loadProfile());
      setSaved(storage.loadSaved());
      setVotes(storage.loadVotes());
    };
    window.addEventListener('cc-storage', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('cc-storage', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isSaved = useCallback((id: string) => saved.some((s) => s.resource_id === id), [saved]);

  const toggleSave = useCallback((id: string) => {
    const items = storage.loadSaved();
    if (items.some((s) => s.resource_id === id)) {
      storage.writeSaved(items.filter((s) => s.resource_id !== id));
    } else {
      storage.writeSaved([...items, { resource_id: id, saved_at: new Date().toISOString(), state: 'saved' }]);
      track('save', id);
    }
  }, []);

  const setCompleted = useCallback((id: string, done: boolean) => {
    const items = storage.loadSaved().map((s) =>
      s.resource_id === id
        ? { ...s, state: done ? ('completed' as const) : ('saved' as const), completed_at: done ? new Date().toISOString() : undefined }
        : s,
    );
    storage.writeSaved(items);
    if (done) track('mark_complete', id);
  }, []);

  const vote = useCallback((id: string, patch: Vote) => {
    const all = storage.loadVotes();
    storage.writeVotes({ ...all, [id]: { ...all[id], ...patch } });
    if (patch.known !== undefined) track('novelty_vote', `${id}/${patch.known ? 'known' : 'new'}`);
    if (patch.useful !== undefined) track('useful_vote', `${id}/${patch.useful ? 'useful' : 'not-useful'}`);
  }, []);

  return { profile, saved, votes, isSaved, toggleSave, setCompleted, vote };
}
