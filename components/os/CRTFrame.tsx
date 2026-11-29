"use client";

import type { ReactNode } from "react";
import { usePrefs } from "./prefs";

/** Outer monitor: plastic bezel, curved glass, toggleable scanline overlay, power LED + phosphor switch. */
export function CRTFrame({ children }: { children: ReactNode }) {
  const { theme, cycleTheme, crt, setCrt } = usePrefs();
  return (
    <div className="crt-frame">
      <div className="crt-screen">
        {children}
        <div className="crt-overlay scanlines" aria-hidden="true" />
        <div className="crt-overlay glass" aria-hidden="true" />
      </div>
      <div className="bezel-bar">
        <span className="bezel-brand">STORMN13</span>
        <button type="button" className="bezel-btn" onClick={cycleTheme} aria-label={`Phosphor: ${theme}. Switch colour.`}>
          PHOSPHOR · {theme.toUpperCase()}
        </button>
        <button type="button" className="bezel-btn" onClick={() => setCrt(!crt)} aria-pressed={crt}>
          FX
        </button>
        <span className="power-led" aria-hidden="true" />
      </div>
    </div>
  );
}
