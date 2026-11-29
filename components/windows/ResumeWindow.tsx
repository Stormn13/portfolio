"use client";

import { asset, education, experience, profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skills } from "@/data/skills";
import { RESUME_LABEL, resumes } from "@/data/media";
import { useOS } from "@/components/os/state";

const TOP = ["eazapply", "cravix", "afdsa", "argus", "scp-2949", "just-divide"];

export function ResumeWindow() {
  const { openProject } = useOS();
  const top = TOP.map((id) => projects.find((p) => p.id === id)!).filter(Boolean);

  return (
    <div>
      <div className="copy-row">
        {resumes.length > 0 ? (
          <>
            <span className="pixel hi" style={{ fontSize: 20 }}>
              DOWNLOAD RESUME.PDF:
            </span>
            {resumes.map((k) => (
              <a key={k} className="btn" href={asset(`/resume/${k}.pdf`)} download={`Akshat-Sharma-Resume-${k}.pdf`}>
                [ {RESUME_LABEL[k]} ]
              </a>
            ))}
          </>
        ) : (
          <>
            <span className="muted">Need a PDF résumé?</span>
            <a className="btn" href={`mailto:${profile.email}?subject=${encodeURIComponent("Résumé request")}`}>
              [ REQUEST BY EMAIL ]
            </a>
          </>
        )}
      </div>

      <div className="resume-doc mt-4">
        <h3 className="card-title" style={{ fontSize: 34 }}>
          {profile.name}
        </h3>
        <p className="mt-1 mb-0 hi">{profile.headline}</p>
        <p className="mt-1 mb-0 muted text-sm">
          <a href={`mailto:${profile.email}`}>{profile.email}</a> ·{" "}
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            github.com/Stormn13
          </a>{" "}
          ·{" "}
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
        </p>

        <h4 className="section-label mt-6">EDUCATION</h4>
        {education.map((e) => (
          <p key={e.school} className="m-0 flex flex-wrap justify-between gap-x-4">
            <span>
              <strong>{e.school}</strong> <span className="muted">— {e.detail}</span>
            </span>
            <span className="muted">{e.period}</span>
          </p>
        ))}

        <h4 className="section-label">EXPERIENCE</h4>
        <ul className="bullets">
          {experience.flatMap((e) =>
            e.entries.map((x) => (
              <li key={e.org + x.title}>
                <strong>{e.role}</strong>, {e.org} <span className="muted">· {x.period}</span>
                <br />
                <span className="muted">
                  {x.title}: {x.text}
                </span>
              </li>
            )),
          )}
        </ul>

        <h4 className="section-label">KEY PROJECTS</h4>
        <ul className="bullets">
          {top.map((p) => (
            <li key={p.id}>
              <button type="button" className="hi underline decoration-dotted underline-offset-4" onClick={() => openProject(p.id)}>
                {p.title}
              </button>
              {p.team && <span className="muted"> ({p.team})</span>} — {p.summary}
            </li>
          ))}
        </ul>

        <h4 className="section-label">SKILLS</h4>
        <dl className="kv m-0" style={{ gridTemplateColumns: "15ch 1fr" }}>
          {skills.map((s) => (
            <div key={s.module} className="contents">
              <dt className="muted">{s.module}</dt>
              <dd className="m-0">{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
