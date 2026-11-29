"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from "react";
import { APPS, APP_ORDER, type AppId } from "./apps";
import { PixelIcon } from "./PixelIcon";
import { RetroWindow } from "./RetroWindow";
import { Taskbar } from "./Taskbar";
import { usePrefs } from "./prefs";
import { CityWallpaper } from "./CityWallpaper";
import { GrassWallpaper } from "./GrassWallpaper";
import { TrainWallpaper } from "./TrainWallpaper";
import {
  OSContext,
  useOS,
  historyKey,
  initialState,
  reducer,
  stateFromUrl,
  urlFromState,
  type Action,
  type Mode,
  type OSApi,
  type OSState,
} from "./state";
import { profile } from "@/data/profile";
import { WorkWindow } from "@/components/windows/WorkWindow";
import { AboutWindow } from "@/components/windows/AboutWindow";
import { SkillsWindow } from "@/components/windows/SkillsWindow";
import { ResumeWindow } from "@/components/windows/ResumeWindow";
import { ContactWindow } from "@/components/windows/ContactWindow";
import { MediaWindow } from "@/components/windows/MediaWindow";

const CONTENT: Record<AppId, () => React.JSX.Element> = {
  about: AboutWindow,
  work: WorkWindow,
  skills: SkillsWindow,
  resume: ResumeWindow,
  contact: ContactWindow,
  media: MediaWindow,
};

function detectMode(): Mode {
  if (matchMedia("(max-width: 767px)").matches) return "mobile";
  if (matchMedia("(max-width: 1100px)").matches) return "tablet";
  return "desktop";
}

function defaultState(mode: Mode): OSState {
  if (mode === "mobile") return { ...initialState, wins: [], active: null };
  if (mode === "tablet") return { ...initialState, wins: initialState.wins.map((w) => ({ ...w, maximized: true })) };
  return initialState;
}

const focusSoon = (id: string) =>
  requestAnimationFrame(() => document.getElementById(id)?.focus({ preventScroll: true }));

export function DesktopShell() {
  const [state, rawDispatch] = useReducer(reducer, initialState);
  const [mode, setMode] = useState<Mode | null>(null);
  const modeRef = useRef<Mode>("desktop");
  const stateRef = useRef(state);
  stateRef.current = state;
  const lastHistoryKey = useRef<string | null>(null);
  const fromPop = useRef(false);

  // Mount: detect layout mode and restore windows from the URL.
  useEffect(() => {
    const m = detectMode();
    modeRef.current = m;
    setMode(m);
    rawDispatch({ type: "replace", state: stateFromUrl(location.search, m) ?? defaultState(m) });

    const onResize = () => {
      const next = detectMode();
      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };
    const onPop = () => {
      fromPop.current = true;
      rawDispatch({ type: "replace", state: stateFromUrl(location.search, modeRef.current) ?? defaultState(modeRef.current) });
    };
    addEventListener("resize", onResize);
    addEventListener("popstate", onPop);
    return () => {
      removeEventListener("resize", onResize);
      removeEventListener("popstate", onPop);
    };
  }, []);

  // Keep the URL in sync. Opening/closing windows or case studies gets a history entry.
  useEffect(() => {
    if (!mode) return;
    const target = location.pathname + urlFromState(state, mode);
    const key = historyKey(state);
    if (target !== location.pathname + location.search) {
      if (lastHistoryKey.current === null || fromPop.current || key === lastHistoryKey.current) {
        history.replaceState(null, "", target);
      } else {
        history.pushState(null, "", target);
      }
    }
    lastHistoryKey.current = key;
    fromPop.current = false;
  }, [state, mode]);

  // Esc closes the active window.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const active = stateRef.current.active;
      if (!active) return;
      rawDispatch({ type: "close", id: active });
      focusSoon(`icon-${active}`);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Mobile: a full-screen app sheet locks the desktop behind it.
  const sheetOpen = mode === "mobile" && state.active !== null;
  useEffect(() => {
    document.body.style.overflow = sheetOpen ? "hidden" : "";
  }, [sheetOpen]);

  const dispatch = useCallback((a: Action) => {
    rawDispatch(a);
    if (a.type === "close" || a.type === "minimize") focusSoon(`icon-${a.id}`);
  }, []);

  const open = useCallback((id: AppId) => {
    const m = modeRef.current;
    rawDispatch({ type: "open", id, maximized: m === "tablet", single: m === "mobile" });
    focusSoon(`window-${id}`);
  }, []);

  const openProject = useCallback(
    (pid: string) => {
      open("work");
      rawDispatch({ type: "project", id: pid });
      requestAnimationFrame(() => document.querySelector('[data-window-body="work"]')?.scrollTo({ top: 0 }));
    },
    [open],
  );

  const { theme } = usePrefs();
  const api: OSApi = useMemo(() => ({ state, mode, open, openProject, dispatch }), [state, mode, open, openProject, dispatch]);

  return (
    <OSContext.Provider value={api}>
      <div className="shell" data-mounted={mode !== null}>
        <a
          href="#desktop"
          className="skip-link"
          onClick={(e) => {
            e.preventDefault();
            open("work");
          }}
        >
          Skip to projects
        </a>
        <MobileStatus />
        <main className="desktop" id="desktop" tabIndex={-1}>
          {theme === "mono" && <CityWallpaper />}
          {theme === "green" && <GrassWallpaper />}
          {theme === "amber" && <TrainWallpaper />}
          <Hero />
          <DesktopIcons />
          {state.wins.map((w) => {
            const Content = CONTENT[w.id];
            return (
              <RetroWindow key={w.id} win={w}>
                <Content />
              </RetroWindow>
            );
          })}
        </main>
        <Taskbar />
      </div>
    </OSContext.Provider>
  );
}

/* ───────────── Hero: typed terminal readout ───────────── */

const HERO: { text: string; cls: string; as?: "h1" | "p" }[] = [
  { text: `> SYSTEM READY: ${profile.os}`, cls: "hero-sys" },
  { text: `> ${profile.name.toUpperCase()}`, cls: "hero-name", as: "h1" },
  { text: `> ${profile.headline.toUpperCase()}`, cls: "hero-headline" },
  { text: `> ${profile.roleLine.toUpperCase()}`, cls: "hero-small" },
  { text: `> ${profile.eduLine.toUpperCase()}`, cls: "hero-small" },
];

function Hero() {
  const { open } = useOS();
  let delay = 150;
  const lines = HERO.map((l, i) => {
    const d = delay;
    delay += Math.min(l.text.length, 48) * 22 + 120;
    const style = { "--n": Math.min(l.text.length, 48), "--d": `${d}ms` } as CSSProperties;
    const Tag = l.as ?? "p";
    return (
      <Tag key={i} className={`hero-line typed ${l.cls} ${i === HERO.length - 1 ? "typed-last" : ""}`} style={style}>
        {l.text}
      </Tag>
    );
  });
  return (
    <section className="hero" aria-label="Introduction">
      {lines}
      <div className="hero-cta fade-in" style={{ "--d": `${delay}ms` } as CSSProperties}>
        <button type="button" className="btn" onClick={() => open("work")}>
          [ OPEN PROJECTS ]
        </button>
        <button type="button" className="btn" onClick={() => open("resume")}>
          [ RESUME.PDF ]
        </button>
        <a className="btn" href={profile.github} target="_blank" rel="noopener noreferrer">
          [ GITHUB // STORMN13 ]
        </a>
      </div>
    </section>
  );
}

/* ───────────── Desktop icons ───────────── */

function DesktopIcons() {
  const { open } = useOS();
  return (
    <nav className="desktop-icons" aria-label="Desktop">
      {APP_ORDER.map((id) => (
        <button key={id} id={`icon-${id}`} type="button" className="desk-icon" onClick={() => open(id)}>
          <PixelIcon name={APPS[id].icon} />
          {APPS[id].label}
        </button>
      ))}
      <a className="desk-icon" href={profile.github} target="_blank" rel="noopener noreferrer">
        <PixelIcon name="link" />
        GITHUB.lnk
      </a>
    </nav>
  );
}

/* ───────────── Mobile status bar ───────────── */

function MobileStatus() {
  const { open } = useOS();
  const { theme, cycleTheme } = usePrefs();
  return (
    <header className="mobile-status">
      <span className="pixel">STORMN13_OS</span>
      <button type="button" className="btn btn-sm btn-ghost" onClick={cycleTheme} aria-label={`Phosphor colour: ${theme}. Tap to change.`}>
        {theme.toUpperCase()}
      </button>
      <button type="button" className="btn btn-sm" onClick={() => open("resume")}>
        CV
      </button>
    </header>
  );
}

