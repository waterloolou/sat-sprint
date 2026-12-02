import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { UserState } from './types';
import { createInitialState, loadState, saveState } from './engine';

interface Store {
  state: UserState;
  ready: boolean;
  update: (fn: (s: UserState) => UserState) => void;
  replace: (s: UserState) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UserState>(() => createInitialState());
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadState()
      .then((s) => setState(s))
      .finally(() => setReady(true));
  }, []);

  const persist = useCallback((s: UserState) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveState(s).catch(() => {});
    }, 250);
  }, []);

  const update = useCallback(
    (fn: (s: UserState) => UserState) => {
      setState((prev) => {
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const replace = useCallback(
    (s: UserState) => {
      setState(s);
      persist(s);
    },
    [persist],
  );

  return <Ctx.Provider value={{ state, ready, update, replace }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}
