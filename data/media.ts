// Typed view of data/media.generated.json (written by scripts/build-media.mjs).
import generated from "./media.generated.json";

export type Img = { src: string; thumb: string; w: number; h: number };
export type Shot = { raw: Img | null; edited: Img | null };
export type PhotoSet = { id: string; title: string; description: string; shots: Shot[] };
export type PhotoGroup = { id: string; title: string; description: string; sets: PhotoSet[] };
export type Video =
  | { id: string; kind: "file"; title: string; description: string; src: string; sizeMB: number }
  | { id: string; kind: "youtube"; title: string; description: string; youtubeId: string; url: string };

export type ResumeKey = "master" | "ai" | "gamedev" | "iot";

const data = generated as unknown as { photos: PhotoGroup[]; videos: Video[]; resumes: ResumeKey[] };

export const photoGroups = data.photos;
export const videos = data.videos;
export const resumes = data.resumes;

export const RESUME_LABEL: Record<ResumeKey, string> = {
  master: "MASTER",
  ai: "AI / LLM",
  gamedev: "GAME DEV",
  iot: "IoT",
};
