// Persistence. This is the ONLY engine file that imports React Native / Expo modules.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { UserState } from '../types';
import { createInitialState, STATE_VERSION } from './seed';

export const STATE_KEY = 'sat-sprint/state/v1';

/**
 * Version migration hook. Add a `case` per version bump; each step upgrades
 * from version N to N+1. Missing fields are filled from a fresh initial state.
 */
export function migrateState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object') throw new Error('invalid state');
  let s = raw as Partial<UserState> & { version?: number };
  let v = typeof s.version === 'number' ? s.version : 0;
  while (v < STATE_VERSION) {
    switch (v) {
      case 0:
        // pre-versioned data: nothing to transform, defaults are filled below
        break;
    }
    v++;
  }
  const base = createInitialState(typeof s.createdAt === 'number' ? s.createdAt : Date.now());
  const skills = { ...base.skills, ...(s.skills ?? {}) };
  return {
    ...base,
    ...s,
    version: STATE_VERSION,
    skills,
    attempts: Array.isArray(s.attempts) ? s.attempts : [],
    review: Array.isArray(s.review) ? s.review : [],
    seenQids: Array.isArray(s.seenQids) ? s.seenQids : [],
    badges: Array.isArray(s.badges) ? s.badges : [],
    completedDays: Array.isArray(s.completedDays) ? s.completedDays : [],
  };
}

export async function loadState(): Promise<UserState> {
  try {
    const json = await AsyncStorage.getItem(STATE_KEY);
    if (!json) return createInitialState();
    return migrateState(JSON.parse(json));
  } catch {
    return createInitialState();
  }
}

export async function saveState(state: UserState): Promise<void> {
  try {
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Storage full / unavailable: keep running in memory.
  }
}

export async function resetState(): Promise<UserState> {
  const fresh = createInitialState();
  try {
    await AsyncStorage.removeItem(STATE_KEY);
    await AsyncStorage.setItem(STATE_KEY, JSON.stringify(fresh));
  } catch {
    // ignore
  }
  return fresh;
}
