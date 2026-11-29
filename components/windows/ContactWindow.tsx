"use client";

import { useState, type FormEvent } from "react";
import { profile } from "@/data/profile";

export function ContactWindow() {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
    setTimeout(() => setCopied("idle"), 2200);
  };

  // No backend: the form composes an email in the visitor's own mail app.
  const transmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const from = String(f.get("from") ?? "").trim();
    const msg = String(f.get("message") ?? "").trim();
    const subject = `Portfolio contact${name ? ` — ${name}` : ""}`;
    const body = `${msg}\n\n— ${name || "(no name)"}${from ? ` <${from}>` : ""}`;
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div>
      <p className="muted m-0">&gt; comms --open · channel secure · response within a few days</p>

      <div className="copy-row mt-4">
        <span className="pixel hi" style={{ fontSize: 20 }}>
          EMAIL:
        </span>
        <a href={`mailto:${profile.email}`} className="break-all">
          {profile.email}
        </a>
        <button type="button" className="btn btn-sm ml-auto" onClick={copy}>
          {copied === "ok" ? "[ COPIED ✓ ]" : copied === "fail" ? "[ COPY FAILED ]" : "[ COPY ]"}
        </button>
        <span className="sr-only" role="status">
          {copied === "ok" ? "Email address copied" : ""}
        </span>
      </div>

      <div className="actions mt-3">
        <a className="btn btn-sm" href={profile.github} target="_blank" rel="noopener noreferrer">
          [ GITHUB // STORMN13 ↗ ]
        </a>
        <a className="btn btn-sm" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          [ LINKEDIN ↗ ]
        </a>
      </div>

      <h3 className="section-label mt-6">COMPOSE MESSAGE</h3>
      <form onSubmit={transmit} className="grid gap-3">
        <label className="grid gap-1">
          <span className="muted text-xs">NAME</span>
          <input name="name" autoComplete="name" className="field" />
        </label>
        <label className="grid gap-1">
          <span className="muted text-xs">YOUR EMAIL</span>
          <input name="from" type="email" autoComplete="email" className="field" />
        </label>
        <label className="grid gap-1">
          <span className="muted text-xs">MESSAGE</span>
          <textarea name="message" rows={5} required className="field" />
        </label>
        <div>
          <button type="submit" className="btn">
            [ TRANSMIT MESSAGE ]
          </button>
          <p className="muted text-xs mt-2 mb-0">Opens your mail app with the message filled in.</p>
        </div>
      </form>
    </div>
  );
}
