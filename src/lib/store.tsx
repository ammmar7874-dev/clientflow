"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { seed } from "./seed";
import type { State } from "./types";

const KEY = "clientflow-state-v3";
interface Ctx { state: State; setState: (fn: (s: State) => State) => void; reset: () => void; ready: boolean; }
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setRaw] = useState<State>(seed);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) { const parsed = JSON.parse(raw) as State; setRaw({ ...seed, ...parsed, workspace: { ...seed.workspace, ...parsed.workspace }, snoozed: parsed.snoozed ?? [] }); } } catch { /* keep seed */ }
    setReady(true);
  }, []);
  const setState = (fn: (s: State) => State) => setRaw((prev) => { const next = fn(prev); try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ } return next; });
  const reset = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } setRaw(seed); };
  return <StoreCtx.Provider value={{ state, setState, reset, ready }}>{children}</StoreCtx.Provider>;
}
export function useStore() { const c = useContext(StoreCtx); if (!c) throw new Error("useStore outside provider"); return c; }
export const clientName = (s: State, id: string) => s.clients.find((c) => c.id === id)?.company ?? "—";
export const projectName = (s: State, id: string) => s.projects.find((p) => p.id === id)?.name ?? "—";
