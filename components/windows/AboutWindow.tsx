"use client";

import { awards, experience, profile, roles } from "@/data/profile";
import { projects } from "@/data/projects";
import { useOS } from "@/components/os/state";

const BUILD_LOG: { label: string; ids: string[] }[] = [
  { label: "Agentic AI apps", ids: ["eazapply", "cravix", "coffee-okf"] },
  { label: "Cloud & team systems", ids: ["argus", "kelp"] },
  { label: "Embedded IIoT", ids: ["afdsa", "co-monitor"] },
  { label: "Games & shaders", ids: ["scp-2949", "camera-fx", "just-divide"] },
];

export function AboutWindow() {
  const { openProject, open } = useOS();
  const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
  return (
    <div>
      <p className="muted m-0"># README.txt — last modified 2026-11 · owner: {profile.handle}</p>
      <h3 className="card-title mt-3" style={{ fontSize: 34 }}>
        {profile.name}
      </h3>
      <p className="mt-1 mb-0 hi">{profile.headline}</p>

      <h4 className="section-label mt-6">01 // PROFILE</h4>
      <p className="m-0">{profile.profile}</p>

      <h4 className="section-label">02 // BUILD LOG</h4>
      <ul className="bullets">
        {BUILD_LOG.map((row) => (
          <li key={row.label}>
            <span className="muted">{row.label}:</span>{" "}
            {row.ids.map((id, i) => {
              const p = byId[id];
              if (!p) return null;
              return (
                <span key={id}>
                  {i > 0 && ", "}
                  {p.caseStudy ? (
                    <button type="button" className="underline decoration-dotted underline-offset-4 hover:text-[var(--hi)]" onClick={() => openProject(id)}>
                      {p.title}
                    </button>
                  ) : (
                    p.title
                  )}
                </span>
              );
            })}
          </li>
        ))}
        <li>
          <span className="muted">Industry:</span> computer vision for workplace safety and quality checks at IIIOT (see 04).
        </li>
      </ul>

      <h4 className="section-label">03 // INTERESTS</h4>
      <ul className="bullets">
        {profile.interests.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>

      <h4 className="section-label">04 // EXPERIENCE</h4>
      {experience.map((e) => (
        <div key={e.org} className="mb-4">
          <p className="m-0">
            <strong className="hi">{e.org}</strong> <span className="muted">— {e.role}</span>
          </p>
          {e.entries.map((x) => (
            <div key={x.title} className="mt-1 pl-4 border-l border-dashed border-[var(--muted)]">
              <p className="m-0">
                {x.title} <span className="muted">· {x.period}</span>
              </p>
              <p className="m-0 muted">{x.text}</p>
            </div>
          ))}
        </div>
      ))}

      <h4 className="section-label">05 // AWARDS &amp; ROLES</h4>
      <ul className="bullets">
        {awards.map((a) => (
          <li key={a.title}>
            <span className="hi">{a.title}</span> <span className="muted">· {a.period}</span>
            <br />
            <span className="muted">{a.text}</span>
          </li>
        ))}
      </ul>
      <hr className="rule" />
      <ul className="bullets">
        {roles.map((r) => (
          <li key={r.title}>
            {r.title}
            {r.period && <span className="muted"> · {r.period}</span>}
          </li>
        ))}
      </ul>

      <div className="actions mt-6">
        <button type="button" className="btn btn-sm" onClick={() => open("work")}>
          [ OPEN WORK_DIR ]
        </button>
        <button type="button" className="btn btn-sm" onClick={() => open("contact")}>
          [ COMMS.EXE ]
        </button>
      </div>
    </div>
  );
}
