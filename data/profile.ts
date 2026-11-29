export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Prefix a public/ path with the deploy base path (GitHub Pages serves under /portfolio). */
export const asset = (p: string) => `${BASE_PATH}${p}`;

export const SITE_URL = "https://stormn13.github.io/portfolio";

export const profile = {
  name: "Akshat Sharma",
  handle: "Stormn13",
  os: "STORMN13_OS v2.6",
  email: "akshat12185@gmail.com",
  github: "https://github.com/Stormn13",
  linkedin: "https://www.linkedin.com/in/akshat-sharma-047a8b290/",
  headline: "Agentic AI Engineer & Game Developer",
  roleLine: "AI/ML & Cybersecurity Trainee @ IIT Roorkee · Social Media Head, Srijan",
  eduLine: "B.Tech @ VIPS-TC",
  description:
    "Akshat Sharma — Agentic AI engineer and game developer. B.Tech Industrial IoT at VIPS-TC (GGSIPU), class of 2028. LangGraph pipelines, ESP32 hardware, Godot games and shaders.",
  profile:
    "B.Tech Industrial Internet of Things (IIoT) student at VIPS-TC / GGSIPU, class of 2028, building at the intersection of intelligent software, physical hardware and interactive graphics.",
  interests: ["Agentic AI engineering", "Edge & industrial IoT", "Game development & shaders", "Cybersecurity fundamentals"],
} as const;

export const education = [
  { school: "VIPS-TC (GGSIPU)", detail: "B.Tech, Industrial Internet of Things", period: "2024 – 2028" },
  { school: "S.R. DAV Public School", detail: "Secondary & Higher Secondary", period: "2022 – 2024" },
];

export type Experience = { org: string; role: string; entries: { title: string; period: string; text: string }[] };

export const experience: Experience[] = [
  {
    org: "Innovative Intelligent Internet of Things (IIIOT)",
    role: "IoT Engineer Intern",
    entries: [
      {
        title: "Fire & spill detection",
        period: "Jun – Aug 2026",
        text: "Two independent computer vision models for fire and spill detection on live camera feeds, for rapid workplace-safety alerts. Annotated industrial footage and tuned both models for continuous video streams.",
      },
      {
        title: "Screw detection & forecasting",
        period: "Jul 2025",
        text: "Automated screw-placement quality checks with a Roboflow vision model (annotated and augmented the image set) and built a regression model for daily energy forecasting.",
      },
    ],
  },
  {
    org: "Vapronix Web",
    role: "Game Development Intern",
    entries: [
      {
        title: "Arrow Puzzle (Unity)",
        period: "Jan 2026",
        text: "Shipped a mobile-friendly arrow puzzle with dynamic 3×3 to 6×6 grids: custom level data structures, collision detection, timed win/fail logic and automated level loading.",
      },
    ],
  },
  {
    org: "IIT Roorkee",
    role: "Summer Internship",
    entries: [
      {
        title: "Cybersecurity & AI/ML intensive",
        period: "Jul 2025",
        text: "7-day intensive applying supervised learning and ethical hacking in hands-on labs.",
      },
    ],
  },
];

export const awards = [
  { title: "AMD Slingshot Ideathon — 3rd Place", period: "May 2026", text: "Cravix, judged on product vision, real-world AI integration and UI polish." },
  { title: "Smart India Hackathon — cleared university round", period: "2025", text: "ML pipeline predicting slope instability from vibration, moisture and pressure sensor data, with SMS/email/on-site alerts on threshold breach." },
  { title: "Kenney Jam 2025 — Power Sword", period: "Jul 2025", text: "Top-down arcade game in Godot 4 on the theme “Power”: patrol, line-of-sight and chase enemy AI with dash-based sword combat." },
  { title: "Vibe Clash — GGSIPU East Campus web contest", period: "2025", text: "Recognised for design and functionality of a legal-tech frontend (React, Tailwind CSS), built with a team in a timed contest." },
];

export const roles = [
  { title: "Technical Lead — Game Veda (Game Dev Club, VIPS)", period: "2024 – present" },
  { title: "Operations Lead — Entrepreneurship Cell", period: "" },
  { title: "Social Media Head — Srijan", period: "" },
];
