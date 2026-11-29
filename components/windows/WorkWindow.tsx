"use client";

import { categories, categoryLabel, projects, type Category, type Project } from "@/data/projects";
import { asset } from "@/data/profile";
import { PixelIcon, type IconName } from "@/components/os/PixelIcon";
import { useOS } from "@/components/os/state";

export const CATEGORY_ICON: Record<Category, IconName> = {
  ai: "chip",
  iot: "antenna",
  game: "gamepad",
  systems: "terminal",
};

function Tags({ p }: { p: Project }) {
  return (
    <>
      <span className="tag">{categoryLabel[p.category]}</span>
      {p.status && <span className="tag tag-solid">{p.status}</span>}
      {p.team && <span className="tag">{p.team.toUpperCase()}</span>}
      {p.private && <span className="tag">PRIVATE SOURCE</span>}
      {p.badge && <span className="tag tag-hi">★ {p.badge}</span>}
    </>
  );
}

export function ProjectLinks({ p, small }: { p: Project; small?: boolean }) {
  const cls = small ? "btn btn-sm btn-ghost" : "btn btn-sm";
  return (
    <>
      {p.repo && (
        <a className={cls} href={p.repo} target="_blank" rel="noopener noreferrer">
          [ SOURCE -&gt; GITHUB{p.repoLabel ? ` · ${p.repoLabel}` : ""} ]
        </a>
      )}
      {p.demo && (
        <a className={cls} href={p.demo} target="_blank" rel="noopener noreferrer">
          [ LIVE DEMO ↗ ]
        </a>
      )}
      {p.video && (
        <a className={cls} href={p.video} target="_blank" rel="noopener noreferrer">
          [ VIDEO DEMO ↗ ]
        </a>
      )}
    </>
  );
}

function ProjectCard({ p }: { p: Project }) {
  const { openProject } = useOS();
  return (
    <article className="card" aria-labelledby={`p-${p.id}`}>
      <div className="card-head">
        <PixelIcon name={CATEGORY_ICON[p.category]} />
        <h3 className="card-title" id={`p-${p.id}`}>
          {p.title}
        </h3>
        <span className="card-meta">{p.period}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Tags p={p} />
      </div>
      <p className="mt-2 mb-0">{p.summary}</p>
      <div className="stack" aria-label="Tech stack">
        {p.stack.map((s) => (
          <span key={s} className="tag">
            {s}
          </span>
        ))}
      </div>
      <div className="actions">
        {p.caseStudy && (
          <button type="button" className="btn btn-sm" onClick={() => openProject(p.id)}>
            [ INSPECT CASE STUDY ]
          </button>
        )}
        <ProjectLinks p={p} small />
      </div>
    </article>
  );
}

function CompactRow({ p }: { p: Project }) {
  return (
    <div className="compact-row">
      <div>
        <strong className="hi">{p.title}</strong> <span className="muted">· {categoryLabel[p.category]} · {p.period}</span>
        {p.team && <span className="muted"> · {p.team}</span>}
        <p className="my-1">{p.summary}</p>
        <div className="flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <span key={s} className="tag">
              {s}
            </span>
          ))}
        </div>
      </div>
      <div className="self-start">
        {p.repo ? (
          <a className="btn btn-sm btn-ghost" href={p.repo} target="_blank" rel="noopener noreferrer">
            [ SOURCE ]
          </a>
        ) : (
          <span className="tag">PRIVATE</span>
        )}
      </div>
    </div>
  );
}

function CaseStudy({ p }: { p: Project }) {
  const { dispatch } = useOS();
  const cs = p.caseStudy!;
  let n = 0;
  const label = (t: string) => `${String(++n).padStart(2, "0")} // ${t}`;
  return (
    <article aria-labelledby="case-title">
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => dispatch({ type: "project", id: null })}>
        [ &lt;- BACK TO WORK_DIR ]
      </button>
      <div className="card-head mt-4">
        <PixelIcon name={CATEGORY_ICON[p.category]} />
        <h3 className="card-title" id="case-title" style={{ fontSize: 32 }}>
          {p.title}
        </h3>
        <span className="card-meta">{p.period}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Tags p={p} />
      </div>
      <p className="mt-3">{p.summary}</p>
      <div className="actions">
        <ProjectLinks p={p} />
      </div>

      <h4 className="section-label mt-6">{label("OVERVIEW")}</h4>
      <p className="m-0">{cs.overview}</p>

      <h4 className="section-label">{label("ARCHITECTURE & STACK")}</h4>
      <div className="stack mt-0">
        {p.stack.map((s) => (
          <span key={s} className="tag">
            {s}
          </span>
        ))}
      </div>
      <ul className="bullets">
        {cs.architecture.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <h4 className="section-label">{label("KEY FEATURES")}</h4>
      <ul className="bullets">
        {cs.features.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      {cs.myPart && (
        <>
          <h4 className="section-label">{label("MY CONTRIBUTION")}</h4>
          <ul className="bullets">
            {cs.myPart.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </>
      )}

      {cs.note && <p className="note">NOTE: {cs.note}</p>}

      {cs.images && (
        <div className="case-images">
          {cs.images.map((img) => (
            <img key={img.src} src={asset(img.src)} alt={img.alt} loading="lazy" decoding="async" />
          ))}
        </div>
      )}
    </article>
  );
}

export function WorkWindow() {
  const { state, dispatch } = useOS();
  const current = state.project ? projects.find((p) => p.id === state.project && p.caseStudy) : null;
  if (current) return <CaseStudy p={current} />;

  const tab = state.workTab;
  const visible = projects.filter((p) => tab === "all" || p.category === tab);
  const flagships = visible.filter((p) => p.tier === "flagship");
  const compact = visible.filter((p) => p.tier === "compact");

  return (
    <div>
      <div className="filter-tabs" role="group" aria-label="Filter projects">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className="filter-tab"
            aria-pressed={tab === c.id}
            onClick={() => dispatch({ type: "workTab", tab: c.id })}
          >
            [ {c.label} ]
          </button>
        ))}
      </div>
      <p className="muted mt-0 mb-3 text-xs">
        {visible.length} item(s) · C:\USERS\STORMN13\WORK\{tab === "all" ? "*" : tab.toUpperCase()}
      </p>
      {flagships.map((p) => (
        <ProjectCard key={p.id} p={p} />
      ))}
      {compact.length > 0 && (
        <>
          <h3 className="section-label mt-6">ALSO BUILT</h3>
          {compact.map((p) => (
            <CompactRow key={p.id} p={p} />
          ))}
        </>
      )}
    </div>
  );
}
