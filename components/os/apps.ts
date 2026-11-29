import type { IconName } from "./PixelIcon";

export type AppId = "about" | "work" | "skills" | "resume" | "contact" | "media";

export type AppDef = {
  id: AppId;
  /** Desktop icon label */
  label: string;
  /** Title-bar path */
  title: string;
  icon: IconName;
  /** Initial placement before the user drags it (CSS lengths, relative to the desktop). */
  geometry: { left: string; top: string; width: string; height: string };
};

export const APPS: Record<AppId, AppDef> = {
  about: {
    id: "about",
    label: "README.txt",
    title: "C:\\USERS\\STORMN13\\README.TXT",
    icon: "doc",
    geometry: { left: "28%", top: "36px", width: "min(640px, 56%)", height: "calc(100% - 80px)" },
  },
  work: {
    id: "work",
    label: "WORK_DIR/",
    title: "C:\\USERS\\STORMN13\\WORK",
    icon: "folder",
    geometry: { left: "max(44%, 600px)", top: "20px", width: "min(780px, calc(100% - max(44%, 600px) - 24px))", height: "calc(100% - 48px)" },
  },
  skills: {
    id: "skills",
    label: "SKILLS.sys",
    title: "C:\\USERS\\STORMN13\\SKILLS.SYS",
    icon: "chip",
    geometry: { left: "36%", top: "56px", width: "min(600px, 52%)", height: "min(600px, calc(100% - 96px))" },
  },
  resume: {
    id: "resume",
    label: "RESUME.pdf",
    title: "C:\\USERS\\STORMN13\\RESUME.PDF",
    icon: "pdf",
    geometry: { left: "24%", top: "28px", width: "min(720px, 60%)", height: "calc(100% - 60px)" },
  },
  contact: {
    id: "contact",
    label: "COMMS.exe",
    title: "C:\\USERS\\STORMN13\\COMMS.EXE",
    icon: "mail",
    geometry: { left: "40%", top: "72px", width: "min(500px, 46%)", height: "min(560px, calc(100% - 110px))" },
  },
  media: {
    id: "media",
    label: "MEDIA/",
    title: "C:\\USERS\\STORMN13\\MEDIA",
    icon: "camera",
    geometry: { left: "20%", top: "24px", width: "min(860px, 70%)", height: "calc(100% - 52px)" },
  },
};

export const APP_ORDER: AppId[] = ["about", "work", "skills", "resume", "contact", "media"];
export const isAppId = (s: string): s is AppId => s in APPS;
