"use client";

import { useEffect, useRef, useState } from "react";
import { APPS, APP_ORDER } from "./apps";
import { PixelIcon } from "./PixelIcon";
import { useOS } from "./state";
import { usePrefs, THEMES } from "./prefs";
import { profile } from "@/data/profile";

function useISTClock() {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = setInterval(tick, 10_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function Taskbar() {
  const { state, open, dispatch } = useOS();
  const { theme, setTheme, crt, setCrt } = usePrefs();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const clock = useISTClock();

  useEffect(() => {
    if (!menu) return;
    menuRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node) && !btnRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const closeMenu = () => {
    setMenu(false);
    btnRef.current?.focus();
  };

  const tabs = [...state.wins].sort((a, b) => APP_ORDER.indexOf(a.id) - APP_ORDER.indexOf(b.id));

  return (
    <nav className="taskbar" aria-label="Taskbar">
      <button
        ref={btnRef}
        type="button"
        className="start-btn"
        aria-expanded={menu}
        aria-controls="start-menu"
        onClick={() => setMenu((m) => !m)}
      >
        <PixelIcon name="power" className="h-4 w-4" />
        START
      </button>

      {menu && (
        <div
          ref={menuRef}
          id="start-menu"
          className="start-menu"
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              closeMenu();
            }
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("li > button, li > a") ?? [])];
              const i = items.indexOf(document.activeElement as HTMLElement);
              items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
            }
          }}
        >
          <div className="start-menu-rail" aria-hidden="true">
            STORMN13_OS
          </div>
          <ul>
            {APP_ORDER.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => {
                    open(id);
                    setMenu(false);
                  }}
                >
                  <PixelIcon name={APPS[id].icon} />
                  {APPS[id].label}
                </button>
              </li>
            ))}
            <li aria-hidden="true">
              <hr />
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noopener noreferrer">
                <PixelIcon name="link" />
                GitHub ↗
              </a>
            </li>
            <li>
              <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                <PixelIcon name="user" />
                LinkedIn ↗
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.email}`}>
                <PixelIcon name="mail" />
                Email me
              </a>
            </li>
          </ul>
        </div>
      )}

      <div className="task-tabs" role="group" aria-label="Open windows">
        {tabs.map((w) => {
          const isActive = state.active === w.id && !w.minimized;
          return (
            <button
              key={w.id}
              type="button"
              className="task-tab"
              data-active={isActive}
              data-minimized={w.minimized}
              aria-pressed={isActive}
              onClick={() => dispatch(isActive ? { type: "minimize", id: w.id } : { type: "focus", id: w.id })}
            >
              {APPS[w.id].label}
              {w.minimized ? " (min)" : ""}
            </button>
          );
        })}
      </div>

      <div className="tray">
        <div className="tray-group" role="group" aria-label="Phosphor colour">
          {THEMES.map((t) => (
            <button key={t} type="button" className="tray-btn" aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="tray-group">
          <button type="button" className="tray-btn" aria-pressed={crt} onClick={() => setCrt(!crt)} title="Scanlines and glow">
            CRT FX: {crt ? "ON" : "OFF"}
          </button>
        </div>
        <time className="clock" aria-label="Time in India">
          {clock ?? "--:--"} IST
        </time>
      </div>
    </nav>
  );
}
