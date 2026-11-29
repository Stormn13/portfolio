import { learning, skills } from "@/data/skills";

export function SkillsWindow() {
  return (
    <div>
      <p className="muted m-0">&gt; sysinfo --modules · {skills.length} modules loaded</p>
      <div className="mt-4 grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
        {skills.map((m) => (
          <section key={m.module} className="card" aria-labelledby={`sk-${m.module}`} style={{ marginTop: 0 }}>
            <h3 id={`sk-${m.module}`} className="pixel hi m-0" style={{ fontSize: 20, fontWeight: 400 }}>
              [{m.module}]
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {m.items.map((s) => (
                <span key={s} className="tag">
                  {s}
                </span>
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="mt-4 mb-0">
        <span className="hi">LEARNING:</span> <span className="muted">{learning.join(" · ")}</span>
      </p>
    </div>
  );
}
