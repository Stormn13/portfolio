import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, VT323 } from "next/font/google";
import { PREFS_BOOT_SCRIPT } from "@/components/os/boot-script";
import { SITE_URL, profile } from "@/data/profile";
import "./globals.css";

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
const pixel = VT323({ subsets: ["latin"], weight: "400", variable: "--font-vt323", display: "swap" });

const title = `${profile.name} — ${profile.headline}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + "/"),
  title,
  description: profile.description,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: ["Akshat Sharma", "Stormn13", "portfolio", "LangGraph", "agentic AI", "ESP32", "IIoT", "Godot", "game developer", "VIPS-TC", "GGSIPU"],
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    url: "./",
    title,
    description: profile.description,
    siteName: "STORMN13_OS",
    images: [{ url: "og.png", width: 1200, height: 630, alt: `${profile.name} — retro CRT desktop portfolio` }],
  },
  twitter: { card: "summary_large_image", title, description: profile.description, images: ["og.png"] },
};

export const viewport: Viewport = {
  themeColor: "#141210",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="amber" data-crt="on" className={`${mono.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFS_BOOT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
