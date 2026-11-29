import { CRTFrame } from "@/components/os/CRTFrame";
import { DesktopShell } from "@/components/os/DesktopShell";
import { profile } from "@/data/profile";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.handle,
  jobTitle: profile.headline,
  email: `mailto:${profile.email}`,
  url: "https://stormn13.github.io/portfolio/",
  sameAs: [profile.github, profile.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: "Vivekananda Institute of Professional Studies – Technical Campus (GGSIPU)" },
};

export default function Home() {
  return (
    <CRTFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DesktopShell />
    </CRTFrame>
  );
}
