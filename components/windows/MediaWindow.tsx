"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { asset } from "@/data/profile";
import { photoGroups, videos, type PhotoSet, type Video } from "@/data/media";
import { useOS } from "@/components/os/state";

type View = "raw" | "edited";

function Lightbox({ set, index, onIndex, onClose }: { set: PhotoSet; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const shot = set.shots[index];
  const both = !!(shot.raw && shot.edited);
  const [view, setView] = useState<View>(shot.edited ? "edited" : "raw");
  const closeRef = useRef<HTMLButtonElement>(null);
  const img = (view === "edited" ? shot.edited : shot.raw) ?? shot.raw ?? shot.edited!;

  useEffect(() => {
    setView(shot.edited ? "edited" : "raw");
  }, [shot]);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const go = (d: number) => onIndex((index + d + set.shots.length) % set.shots.length);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${set.title}, shot ${index + 1} of ${set.shots.length}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        } else if (e.key === "ArrowRight") go(1);
        else if (e.key === "ArrowLeft") go(-1);
        else if (both && (e.key === "r" || e.key === "g")) setView(e.key === "r" ? "raw" : "edited");
      }}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="pixel hi" style={{ fontSize: 20 }}>
          {set.title} · {index + 1}/{set.shots.length}
        </span>
        {both && (
          <div className="tray-group ml-2" role="group" aria-label="Version">
            <button type="button" className="tray-btn" aria-pressed={view === "raw"} onClick={() => setView("raw")}>
              RAW
            </button>
            <button type="button" className="tray-btn" aria-pressed={view === "edited"} onClick={() => setView("edited")}>
              GRADED
            </button>
          </div>
        )}
        {!both && <span className="tag">{shot.edited ? "GRADED" : "RAW"}</span>}
        <div className="ml-auto flex gap-2">
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => go(-1)} aria-label="Previous shot">
            [ &lt; ]
          </button>
          <button type="button" className="btn btn-sm btn-ghost" onClick={() => go(1)} aria-label="Next shot">
            [ &gt; ]
          </button>
          <button ref={closeRef} type="button" className="btn btn-sm" onClick={onClose}>
            [ X CLOSE ]
          </button>
        </div>
      </div>
      <div className="lightbox-img">
        <img src={asset(img.src)} width={img.w} height={img.h} alt={`${set.title} — ${view === "edited" && shot.edited ? "graded" : "raw"} shot ${index + 1}`} />
      </div>
    </div>,
    document.body,
  );
}

function Gallery({ set, onOpen }: { set: PhotoSet; onOpen: (i: number) => void }) {
  return (
    <div className="gallery">
      {set.shots.map((s, i) => {
        const img = s.edited ?? s.raw!;
        return (
          <button key={i} type="button" className="shot" onClick={() => onOpen(i)} aria-label={`Open ${set.title} shot ${i + 1}`}>
            <img src={asset(img.thumb)} alt="" loading="lazy" decoding="async" width={img.w} height={img.h} />
            <span className="tag tag-solid">{s.raw && s.edited ? "RAW | GRADED" : s.edited ? "GRADED" : "RAW"}</span>
          </button>
        );
      })}
    </div>
  );
}

function VideoItem({ v }: { v: Video }) {
  const [play, setPlay] = useState(false);
  return (
    <article className="card">
      <h3 className="card-title">{v.title}</h3>
      {v.description && <p className="mt-2">{v.description}</p>}
      <div className="video-box mt-3">
        {v.kind === "file" ? (
          <video controls preload="none" playsInline src={asset(v.src)} aria-label={v.title} />
        ) : play ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1`}
            title={v.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" className="yt-facade" onClick={() => setPlay(true)} aria-label={`Play ${v.title} (YouTube)`}>
            <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />
            <span>
              <span className="btn">[ ▶ PLAY ]</span>
            </span>
          </button>
        )}
      </div>
      {v.kind === "youtube" && (
        <p className="muted text-xs mt-2 mb-0">
          <a href={v.url} target="_blank" rel="noopener noreferrer">
            Watch on YouTube ↗
          </a>
        </p>
      )}
    </article>
  );
}

export function MediaWindow() {
  const { state, dispatch } = useOS();
  const [box, setBox] = useState<{ set: PhotoSet; index: number } | null>(null);
  const tab = state.mediaTab === "video" ? "video" : "photos";

  return (
    <div>
      <div className="filter-tabs" role="group" aria-label="Media type">
        {(["photos", "video"] as const).map((t) => (
          <button key={t} type="button" className="filter-tab" aria-pressed={tab === t} onClick={() => dispatch({ type: "mediaTab", tab: t })}>
            [ {t === "photos" ? "PHOTOGRAPHY" : "VIDEO EDITING"} ]
          </button>
        ))}
      </div>

      {tab === "photos" &&
        photoGroups.map((g) => (
          <section key={g.id} className="mb-8" aria-labelledby={`g-${g.id}`}>
            <h3 id={`g-${g.id}`} className="card-title">
              {g.title}
            </h3>
            {g.description && <p className="mt-2 mb-3">{g.description}</p>}
            {g.sets.map((s) =>
              g.sets.length > 1 ? (
                <div key={s.id} className="mt-4">
                  <h4 className="pixel hi m-0" style={{ fontSize: 18, fontWeight: 400 }}>
                    &gt; {s.title}
                  </h4>
                  {s.description && <p className="muted mt-1 mb-2 text-sm">{s.description}</p>}
                  <Gallery set={s} onOpen={(i) => setBox({ set: s, index: i })} />
                </div>
              ) : (
                <div key={s.id} className="mt-3">
                  <Gallery set={s} onOpen={(i) => setBox({ set: s, index: i })} />
                </div>
              ),
            )}
          </section>
        ))}

      {tab === "video" && videos.map((v) => <VideoItem key={v.id} v={v} />)}

      {box && (
        <Lightbox set={box.set} index={box.index} onIndex={(i) => setBox({ ...box, index: i })} onClose={() => setBox(null)} />
      )}
    </div>
  );
}
