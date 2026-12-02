import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Sora } from "next/font/google";
import "./globals.css";

// Fonts become CSS variables; globals.css turns them into --f-display, --f-body, --f-mono, ...
const sora = Sora({ subsets: ["latin"], weight: ["400", "600", "700", "800"], variable: "--font-sora", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-dm-sans", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["600"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: "Isuru Adikaram · Portfolio",
  description:
    "Portfolio of Isuru Adikaram — Full-Stack Software Engineering Intern focused on Backend Engineering at the University of Moratuwa.",
  openGraph: {
    title: "Isuru Adikaram · Portfolio",
    description:
      "Full-Stack Software Engineering Intern focused on Backend Engineering at the University of Moratuwa. Projects, achievements, and certifications.",
    type: "website",
  },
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
      className={`${sora.variable} ${dmSans.variable} ${jetbrains.variable}`}
    >
      <head>
        <link rel="preload" as="image" href="/images/isuru-hero.webp" fetchPriority="high" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
