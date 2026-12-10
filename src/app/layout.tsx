import type { Metadata } from "next";
import { DM_Sans, Great_Vibes, JetBrains_Mono, Sora } from "next/font/google";
import { profile } from "@/data/profile";
import "./globals.css";

const SITE_URL = "https://isuru-adikaram.vercel.app";

// Fonts become CSS variables; globals.css turns them into --f-display, --f-body, --f-mono, ...
const sora = Sora({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-sora", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-dm-sans", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["700"], variable: "--font-jetbrains", display: "swap" });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: ["400"], variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Isuru Adikaram | Software Engineer & Portfolio",
  description:
    "Official portfolio of Isuru Adikaram, a 3rd-year IT undergraduate at the University of Moratuwa and Full-Stack Software Engineering Intern focused on Backend Engineering. Explore projects, hackathon wins, and certifications.",
  keywords: [
    "Isuru Adikaram",
    "Isuru Udara Adikaram",
    "Isuru Adikaram Portfolio",
    "Isuru Adikaram Moratuwa",
    "University of Moratuwa",
    "Software Engineering Intern",
    "Full-Stack Developer",
    "Backend Engineer",
    "Java",
    "Spring Boot",
    "Next.js",
    "React",
    "Sri Lanka",
  ],
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "Nre-1iNyIViUZRgTXV-R5Lrb1ysJoGkcG05HM3LxNZA",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Isuru Adikaram | Software Engineer & Portfolio",
    description:
      "Full-Stack Software Engineering Intern focused on Backend Engineering at the University of Moratuwa. Projects, competitions, and certifications.",
    url: SITE_URL,
    siteName: "Isuru Adikaram",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Isuru Adikaram | Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Isuru Adikaram | Software Engineer & Portfolio",
    description:
      "Full-Stack Software Engineering Intern focused on Backend Engineering at the University of Moratuwa.",
    images: ["/og-image.png"],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: profile.name,
      alternateName: "Isuru Udara Adikaram",
      url: SITE_URL,
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/images/isuru-portrait.webp`,
      },
      jobTitle: "Full-Stack Software Engineering Intern (Backend-Focused)",
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "University of Moratuwa",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Moratuwa",
        addressCountry: "LK",
      },
      sameAs: [profile.links.github, profile.links.linkedin, profile.links.facebook],
      knowsAbout: [
        "Java",
        "Spring Boot",
        "React",
        "Next.js",
        "TypeScript",
        "Django REST Framework",
        "PostgreSQL",
        "MySQL",
        "Docker",
        "Backend Engineering",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Isuru Adikaram",
      url: SITE_URL,
      author: { "@id": `${SITE_URL}/#person` },
      about: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

/**
 * Runs before the first paint: picks the saved theme (defaulting to light) and sets
 * <html data-theme="...">, so the page never flashes in the wrong colours.
 * It reads the same localStorage key as the zustand store (src/store/useOS.ts).
 */
const themeScript = `(function(){try{var s=JSON.parse(localStorage.getItem("isuru-portfolio")||"null");var t=s&&s.state&&s.state.theme;if(t!=="light"&&t!=="dark"){t="light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${sora.variable} ${dmSans.variable} ${jetbrains.variable} ${greatVibes.variable}`}
    >
      <head>
        <link rel="preload" as="image" href="/images/isuru-portrait.webp" fetchPriority="high" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
