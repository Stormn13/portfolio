"use client";

import { useRef, type ReactNode, type PointerEvent as RPointerEvent } from "react";
import { APPS, type AppId } from "./apps";
import { useOS, type Win } from "./state";

const TITLEBAR_H = 30;

export function RetroWindow({ win, children }: { win: Win; children: ReactNode }) {
  const { state, mode, dispatch } = useOS();
  const app = APPS[win.id];
  const ref = useRef<HTMLElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number; w: number; h: number; W: number; H: number } | null>(null);
  const active = state.active === win.id;
  const isMobile = mode === "mobile";
  const titleId = `win-title-${win.id}`;

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (isMobile || win.maximized || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    drag.current = {
      px: e.clientX,
      py: e.clientY,
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
      W: parent.clientWidth,
      H: parent.clientHeight,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = Math.min(Math.max(0, d.x + e.clientX - d.px), Math.max(0, d.W - d.w));
    const y = Math.min(Math.max(0, d.y + e.clientY - d.py), Math.max(0, d.H - TITLEBAR_H));
    dispatch({ type: "move", id: win.id, pos: { x, y } });
  };

  const endDrag = () => {
    drag.current = null;
  };

  const close = () => dispatch({ type: "close", id: win.id });

  const style = win.pos
    ? { left: win.pos.x, top: win.pos.y, width: app.geometry.width, height: app.geometry.height, zIndex: 10 + win.z }
    : { ...app.geometry, zIndex: 10 + win.z };

  return (
    <section
      ref={ref}
      id={`window-${win.id}`}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="window"
      data-active={active}
      data-maximized={win.maximized}
      data-minimized={win.minimized}
      data-mobile-hidden={isMobile && !active}
      style={style}
      onPointerDownCapture={() => dispatch({ type: "focus", id: win.id })}
      onFocusCapture={() => !active && dispatch({ type: "focus", id: win.id })}
    >
      <div
        className="titlebar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={(e) => {
          if (!isMobile && !(e.target as HTMLElement).closest("button")) dispatch({ type: "toggleMax", id: win.id });
        }}
      >
        <button type="button" className="back-btn" onClick={close}>
          &lt;- BACK TO DESKTOP
        </button>
        <span className="title-dot" aria-hidden="true" />
        <h2 id={titleId}>{app.title}</h2>
        <button type="button" className="win-ctrl" aria-label={`Minimize ${app.label}`} onClick={() => dispatch({ type: "minimize", id: win.id })}>
          <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
            <rect x="1" y="7" width="8" height="2" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          className="win-ctrl"
          aria-label={win.maximized ? `Restore ${app.label}` : `Maximize ${app.label}`}
          onClick={() => dispatch({ type: "toggleMax", id: win.id })}
        >
          <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
            {win.maximized ? (
              <path d="M3 1h6v6H8V2H3zM1 3h6v6H1zM2 4h4v4H2z" fill="currentColor" fillRule="evenodd" />
            ) : (
              <path d="M1 1h8v8H1zM2 3h6v5H2z" fill="currentColor" fillRule="evenodd" />
            )}
          </svg>
        </button>
        <button type="button" className="win-ctrl" aria-label={`Close ${app.label}`} onClick={close}>
          <svg viewBox="0 0 10 10" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M1 1h2v1h1v1h2V2h1V1h2v2H8v1H7v2h1v1h1v2H7V8H6V7H4v1H3v1H1V7h1V6h1V4H2V3H1z" fill="currentColor" />
          </svg>
        </button>
      </div>
      <div className="window-body" data-window-body={win.id}>
        {children}
      </div>
    </section>
  );
}

export type { AppId };
