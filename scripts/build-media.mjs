// Builds the MEDIA/ gallery from the folders under projects/.
//
// PHOTOS — drop folders into projects/images/ like this:
//   projects/images/<Set Name>/raw/*.jpg          (or <Set Name>/Shots/Raw/...)
//   projects/images/<Set Name>/edited/*.jpg       (graded versions, optional)
//   projects/images/<Set Name>/Description.txt    (optional)
// A set can also hold sub-sets, each with its own raw/edited folders:
//   projects/images/<Group>/<Sub Set>/raw/*.jpg
// An edited shot is paired with the raw shot that has the same file name or
// the same leading number ("3.jpeg" <-> "3_1.4.1.jpg"). A set with exactly one
// raw and one edited shot pairs them automatically.
//
// VIDEOS — projects/video/<Name>/ containing *.mp4 files and/or links.txt
// with lines like "label -> https://youtu.be/ID".
//
// Description.txt: an optional first line "title: Display Name", then the text.
//
// RESUMES — any of public/resume/{master,ai,gamedev,iot}.pdf that exist are listed.
//
// Output: public/media/** (WebP copies + videos) and data/media.generated.json.
// Both are generated, gitignored, and rebuilt on `npm run dev` / `npm run build`.

import { promises as fs, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_IMAGES = path.join(ROOT, "projects", "images");
const SRC_VIDEO = path.join(ROOT, "projects", "video");
const OUT_DIR = path.join(ROOT, "public", "media");
const MANIFEST = path.join(ROOT, "data", "media.generated.json");
const RESUME_DIR = path.join(ROOT, "public", "resume");

const IMAGE_RE = /\.(jpe?g|png|webp|tiff?|heic)$/i;
const FULL_WIDTH = 1600;
const THUMB_WIDTH = 480;

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "item";

const natural = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

async function dirents(dir) {
  try {
    return await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
}

async function readDescription(dir) {
  const file = path.join(dir, "Description.txt");
  if (!existsSync(file)) return { title: null, text: "" };
  const raw = (await fs.readFile(file, "utf8")).replace(/^﻿/, "").trim();
  const m = raw.match(/^title:\s*(.+)\r?\n?/i);
  return m ? { title: m[1].trim(), text: raw.slice(m[0].length).trim() } : { title: null, text: raw };
}

/** Finds the folder that directly holds raw/ and edited/ (the set itself or its Shots/ child). */
async function findShotsDir(dir) {
  const kids = (await dirents(dir)).filter((d) => d.isDirectory());
  const names = kids.map((d) => d.name.toLowerCase());
  if (names.includes("raw") || names.includes("edited")) return dir;
  const shots = kids.find((d) => d.name.toLowerCase() === "shots");
  if (shots) return findShotsDir(path.join(dir, shots.name));
  return null;
}

async function listImages(dir, sub) {
  const kid = (await dirents(dir)).find((d) => d.isDirectory() && d.name.toLowerCase() === sub);
  if (!kid) return [];
  const full = path.join(dir, kid.name);
  return (await dirents(full))
    .filter((d) => d.isFile() && IMAGE_RE.test(d.name))
    .map((d) => path.join(full, d.name))
    .sort((a, b) => natural.compare(path.basename(a), path.basename(b)));
}

const stem = (f) => path.basename(f).replace(/\.[^.]+$/, "").toLowerCase();
const leadNum = (f) => path.basename(f).match(/^(\d+)/)?.[1] ?? null;

function pairShots(raws, edits) {
  const used = new Set();
  const shots = raws.map((raw) => {
    let edit =
      edits.find((e) => !used.has(e) && stem(e) === stem(raw)) ??
      (leadNum(raw) && edits.find((e) => !used.has(e) && leadNum(e) === leadNum(raw)));
    if (edit) used.add(edit);
    return { raw, edited: edit || null };
  });
  const leftover = edits.filter((e) => !used.has(e));
  // One raw + one edited with unrelated names: they are the same shot.
  if (raws.length === 1 && leftover.length === 1 && !shots[0].edited) {
    shots[0].edited = leftover.pop();
  }
  for (const e of leftover) shots.push({ raw: null, edited: e });
  return shots;
}

async function isFresh(src, out) {
  try {
    const [s, o] = await Promise.all([fs.stat(src), fs.stat(out)]);
    return o.mtimeMs >= s.mtimeMs;
  } catch {
    return false;
  }
}

async function toWebp(src, outBase) {
  const full = `${outBase}.webp`;
  const thumb = `${outBase}.thumb.webp`;
  await fs.mkdir(path.dirname(full), { recursive: true });
  if (!(await isFresh(src, full))) {
    await sharp(src).rotate().resize({ width: FULL_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toFile(full);
  }
  if (!(await isFresh(src, thumb))) {
    await sharp(src).rotate().resize({ width: THUMB_WIDTH, withoutEnlargement: true }).webp({ quality: 70 }).toFile(thumb);
  }
  const meta = await sharp(full).metadata();
  const rel = (p) => "/" + path.relative(path.join(ROOT, "public"), p).split(path.sep).join("/");
  return { src: rel(full), thumb: rel(thumb), w: meta.width, h: meta.height };
}

async function buildSet(dir, shotsDir, idPrefix) {
  const desc = await readDescription(dir);
  const name = path.basename(dir);
  const id = idPrefix ? `${idPrefix}--${slug(name)}` : slug(name);
  const raws = await listImages(shotsDir, "raw");
  const edits = await listImages(shotsDir, "edited");
  const pairs = pairShots(raws, edits);
  const shots = [];
  let i = 0;
  for (const p of pairs) {
    i += 1;
    const base = path.join(OUT_DIR, "img", id, String(i).padStart(2, "0"));
    shots.push({
      raw: p.raw ? await toWebp(p.raw, `${base}-raw`) : null,
      edited: p.edited ? await toWebp(p.edited, `${base}-graded`) : null,
    });
  }
  return { id, title: desc.title ?? name, description: desc.text, shots };
}

async function buildPhotos() {
  const groups = [];
  for (const d of (await dirents(SRC_IMAGES)).filter((x) => x.isDirectory())) {
    const dir = path.join(SRC_IMAGES, d.name);
    const shotsDir = await findShotsDir(dir);
    const desc = await readDescription(dir);
    if (shotsDir) {
      const set = await buildSet(dir, shotsDir, "");
      groups.push({ id: set.id, title: set.title, description: set.description, sets: [set] });
      continue;
    }
    const sets = [];
    for (const sub of (await dirents(dir)).filter((x) => x.isDirectory())) {
      const subDir = path.join(dir, sub.name);
      const subShots = await findShotsDir(subDir);
      if (subShots) sets.push(await buildSet(subDir, subShots, slug(d.name)));
    }
    sets.sort((a, b) => natural.compare(a.title, b.title));
    if (sets.length) groups.push({ id: slug(d.name), title: desc.title ?? d.name, description: desc.text, sets });
  }
  groups.sort((a, b) => natural.compare(a.title, b.title));
  return groups;
}

async function buildVideos() {
  const videos = [];
  for (const d of (await dirents(SRC_VIDEO)).filter((x) => x.isDirectory())) {
    const dir = path.join(SRC_VIDEO, d.name);
    const desc = await readDescription(dir);
    const files = await dirents(dir);
    const id = slug(d.name);
    for (const f of files.filter((x) => x.isFile() && /\.(mp4|webm)$/i.test(x.name))) {
      const out = path.join(OUT_DIR, "video", `${id}${path.extname(f.name).toLowerCase()}`);
      await fs.mkdir(path.dirname(out), { recursive: true });
      const src = path.join(dir, f.name);
      if (!(await isFresh(src, out))) await fs.copyFile(src, out);
      const { size } = await fs.stat(src);
      videos.push({ id, kind: "file", title: desc.title ?? d.name, description: desc.text, src: `/media/video/${path.basename(out)}`, sizeMB: Math.round(size / 1e6) });
    }
    const links = files.find((x) => x.isFile() && x.name.toLowerCase() === "links.txt");
    if (links) {
      const lines = (await fs.readFile(path.join(dir, links.name), "utf8")).split(/\r?\n/);
      for (const line of lines) {
        const url = line.match(/https?:\/\/\S+/)?.[0];
        if (!url) continue;
        const yt = url.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)?.[1];
        if (!yt) continue;
        videos.push({ id: `${id}-${yt}`, kind: "youtube", title: desc.title ?? d.name, description: desc.text, youtubeId: yt, url });
      }
    }
  }
  videos.sort((a, b) => natural.compare(a.title, b.title));
  return videos;
}

async function buildResumes() {
  const out = [];
  for (const key of ["master", "ai", "gamedev", "iot"]) {
    if (existsSync(path.join(RESUME_DIR, `${key}.pdf`))) out.push(key);
  }
  return out;
}

const t0 = Date.now();
const [photos, videos, resumes] = await Promise.all([buildPhotos(), buildVideos(), buildResumes()]);
await fs.mkdir(path.dirname(MANIFEST), { recursive: true });
await fs.writeFile(MANIFEST, JSON.stringify({ photos, videos, resumes }, null, 2));
const shotCount = photos.flatMap((g) => g.sets).reduce((n, s) => n + s.shots.length, 0);
console.log(`[media] ${photos.length} photo groups, ${shotCount} shots, ${videos.length} videos, resumes: [${resumes.join(", ")}] in ${Date.now() - t0}ms`);
