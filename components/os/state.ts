"use client";

import { createContext, useContext } from "react";
import { type AppId, isAppId } from "./apps";

export type Mode = "desktop" | "tablet" | "mobile";

export type Win = {
  id: AppId;
  minimized: boolean;
  maximized: boolean;
  pos: { x: number; y: number } | null;
  z: number;
};

export type OSState = {
  wins: Win[];
  active: AppId | null;
  z: number;
  project: string | null;
  workTab: string;
  mediaTab: string;
};

export type Action =
  | { type: "open"; id: AppId; maximized?: boolean; single?: boolean }
  | { type: "close"; id: AppId }
  | { type: "focus"; id: AppId }
  | { type: "minimize"; id: AppId }
  | { type: "toggleMax"; id: AppId }
  | { type: "move"; id: AppId; pos: { x: number; y: number } }
  | { type: "project"; id: string | null }
  | { type: "workTab"; tab: string }
  | { type: "mediaTab"; tab: string }
  | { type: "replace"; state: OSState };

export const initialState: OSState = {
  wins: [{ id: "work", minimized: false, maximized: false, pos: null, z: 1 }],
  active: "work",
  z: 1,
  project: null,
  workTab: "all",
  mediaTab: "photos",
};

const topVisible = (wins: Win[]): AppId | null => {
  const vis = wins.filter((w) => !w.minimized).sort((a, b) => b.z - a.z);
  return vis[0]?.id ?? null;
};

export function reducer(s: OSState, a: Action): OSState {
  switch (a.type) {
    case "open": {
      const z = s.z + 1;
      const existing = s.wins.find((w) => w.id === a.id);
      let wins = existing
        ? s.wins.map((w) => (w.id === a.id ? { ...w, minimized: false, z } : w))
        : [...s.wins, { id: a.id, minimized: false, maximized: !!a.maximized, pos: null, z }];
      if (a.single) wins = wins.filter((w) => w.id === a.id);
      return { ...s, wins, active: a.id, z };
    }
    case "close": {
      const wins = s.wins.filter((w) => w.id !== a.id);
      return { ...s, wins, active: topVisible(wins), project: a.id === "work" ? null : s.project };
    }
    case "focus": {
      if (s.active === a.id && !s.wins.find((w) => w.id === a.id)?.minimized) return s;
      const z = s.z + 1;
      return { ...s, z, active: a.id, wins: s.wins.map((w) => (w.id === a.id ? { ...w, minimized: false, z } : w)) };
    }
    case "minimize": {
      const wins = s.wins.map((w) => (w.id === a.id ? { ...w, minimized: true } : w));
      return { ...s, wins, active: topVisible(wins) };
    }
    case "toggleMax":
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, maximized: !w.maximized } : w)) };
    case "move":
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, pos: a.pos } : w)) };
    case "project":
      return { ...s, project: a.id };
    case "workTab":
      return { ...s, workTab: a.tab };
    case "mediaTab":
      return { ...s, mediaTab: a.tab };
    case "replace":
      return a.state;
  }
}

/* ───────────── URL <-> state ─────────────
   ?open=about,work   (last one is in front)
   &project=cravix    (case study open in WORK_DIR/)
   &tab=game          (WORK_DIR/ filter)  &media=video  (MEDIA/ tab) */

export function stateFromUrl(search: string, mode: Mode): OSState | null {
  const q = new URLSearchParams(search);
  const openParam = q.get("open");
  const project = q.get("project");
  if (openParam === null && !project) return null;
  let ids = (openParam ?? "").split(",").map((x) => x.trim()).filter(isAppId);
  if (project && !ids.includes("work")) ids.push("work");
  ids = [...new Set(ids)];
  if (mode === "mobile") ids = ids.slice(-1);
  const maximized = mode === "tablet";
  const wins: Win[] = ids.map((id, i) => ({ id, minimized: false, maximized, pos: null, z: i + 1 }));
  return {
    wins,
    active: ids.at(-1) ?? null,
    z: ids.length,
    project,
    workTab: q.get("tab") ?? "all",
    mediaTab: q.get("media") ?? "photos",
  };
}

/** Each device's default view (WORK_DIR/ open on desktop, bare desktop on mobile) maps to a clean URL. */
export function urlFromState(s: OSState, mode: Mode): string {
  const q = new URLSearchParams();
  const ids = [...s.wins].sort((a, b) => a.z - b.z).map((w) => w.id);
  if (!ids.length && mode === "mobile") return "";
  q.set("open", ids.join(","));
  if (s.project && ids.includes("work")) q.set("project", s.project);
  if (s.workTab !== "all" && ids.includes("work")) q.set("tab", s.workTab);
  if (s.mediaTab !== "photos" && ids.includes("media")) q.set("media", s.mediaTab);
  const str = q.toString().replace(/%2C/g, ",");
  return str === "open=work" && mode !== "mobile" ? "" : `?${str}`;
}

/** The part of the URL that deserves its own history entry (Back/Forward). */
export const historyKey = (s: OSState) =>
  `${[...s.wins.map((w) => w.id)].sort().join(",")}|${s.project ?? ""}`;

export type OSApi = {
  state: OSState;
  mode: Mode | null;
  open: (id: AppId) => void;
  openProject: (id: string) => void;
  dispatch: (a: Action) => void;
};

export const OSContext = createContext<OSApi | null>(null);

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error("useOS outside DesktopShell");
  return ctx;
}
