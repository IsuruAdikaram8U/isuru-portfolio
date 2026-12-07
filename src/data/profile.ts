/**
 * profile.ts: ALL portfolio content lives here. Components only read from this file.
 *
 * Source: Isuru_Adikaram_SE_Intern_CV.pdf (Nov 2026).
 * Anything marked TODO is still unknown and must be confirmed by Isuru before it goes live.
 * Never invent facts. If a value is missing, render the field as hidden, not as a guess.
 */

/* ---------- types ---------- */
export type VisitorMode = "recruiter" | "developer" | "explorer";

export type Link = { label: string; href: string };

export type EducationStop = {
  id: "uni" | "al" | "ol";
  level: string;          // short tag on the card: "University"
  school: string;
  qualification: string;
  years: string;          // shown on the card
  year: string;           // the big year beside the road
  current?: boolean;      // still studying here (gets the "NOW" badge)
  headline: { value: string; label: string }; // the one big result
  highlight?: string;     // one stand-out result on its own line (e.g. district rank)
  results: string[];      // smaller results, shown as chips on the next line
  status?: string;        // where Isuru is right now, e.g. "3rd year · Semester 5"
  logo: { src: string; alt: string; width: number; height: number };
  /** semester GPAs in order; value null = semester still running */
  gpaPath?: { term: string; value: number | null; deansList?: boolean }[];
};

export type BeyondCategory = "Competitions" | "Exhibitions & Tech" | "Music & Stage" | "Campus & Community";

export type GalleryItem = {
  id: string;
  title: string;
  org: string;
  category: BeyondCategory;
  year: string;
  caption: string;
  /** desktop mosaic width in the 12-col wall: "wide" (7), "feature" (5), "third" (4), "half" (6) */
  span: "wide" | "feature" | "third" | "half";
  accent: string;
  icon: "expo" | "medal" | "lab" | "music" | "relief" | "rotaract" | "stage";
  /** drop your photo into /public/images/beyond/<file> and set src: "/images/beyond/<file>" */
  src?: string;
  alt?: string;
  /** optional CSS object-position for the portrait ribbon thumbnail (e.g. "96% 20%") */
  focus?: string;
};

/** a technology chip on a project card: logo file in /public/tech, or a glyph when there's no logo */
export type TechChip = { name: string; icon?: string; glyph?: string; light?: "white" | "invert" };

export type Project = {
  id: string;
  name: string;
  subtitle: string;
  type: "Group project" | "Self project" | "Hackathon" | "Future project";
  context: string;        // e.g. "2nd-year Group Software Project"
  status?: string;        // e.g. "Ongoing", "Future idea"
  accent: string;         // the card's tint colour
  built: string[];        // key platform features & highlights
  tech: TechChip[];
  links: { github?: string; githubFrontend?: string; githubBackend?: string; live?: string };
  /** screenshot: /images/projects/<id>.webp. Until it exists, the card shows a placeholder. */
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
    fit?: "cover" | "contain";
    bg?: string;
    position?: string;
  };
};

export type SkillItem = {
  name: string;
  short?: string;  // shorter label for the small tile (the full name is kept for screen readers)
  icon?: string;   // logo file in /public/tech (without .svg)
  lightIcon?: string; // optional alternate logo file for light theme (e.g. AWS navy wordmark)
  glyph?: string;  // shown instead when there is no logo
  /** dark logos on the dark theme: "white" paints the whole logo white (GitHub, Django);
   *  "invert" swaps its colours (Next.js: black circle + white N → white circle + black N) */
  light?: "white" | "invert";
};
export type SkillGroup = {
  id: "backend" | "frontend" | "languages" | "databases" | "devops" | "tools";
  title: string;
  tag?: string; // small badge on the card, e.g. "core focus"
  items: SkillItem[];
};

export type Photo = { src: string; alt: string; kind?: "certificate" };

export type Competition = {
  id: string;
  result: "Champion" | "Finalist" | "Semi-Finalist" | "Top 20" | "Top 30" | "Participant";
  teamLead: boolean;
  event: string;
  organiser: string;
  category: string;
  year: number;
  project?: string;       // id of a project in `projects` that was built for this event
  /** event photos or participation certificates: clicking opens them in Lightbox. */
  photos: Photo[];
};

export type CertificationCategory =
  | "Cloud & Security"
  | "Networking"
  | "Web & Programming"
  | "Non-Technical & Recognition";

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  shortIssuer: string;
  category: CertificationCategory;
  kind: "Course" | "Career Path" | "Certification" | "E-Certificate" | "Recognition" | "Athletics" | "Leadership" | "Service Letter";
  issued: string;
  description: string;
  topics: string[];
  /** certificate image inside /public/certificates/ */
  image: string;
  /** optional official digital badge image */
  badge?: string;
};

/* ---------- identity ---------- */
export const profile = {
  name: "Isuru Adikaram",                 // TODO confirm: "Isuru Adikaram" (CV) or "Isuru Udara Adikaram"?
  firstName: "Isuru",
  title: "Software Engineering Intern",
  tagline: "Full-stack and backend developer building scalable systems with Java, Spring Boot, React and REST APIs.",
  location: "Moratuwa, Sri Lanka",
  email: "isadikaram2915@gmail.com",
  phone: "+94 71 155 4096",
  phoneHref: "tel:+94711554096",
  links: {
    github: "https://github.com/IsuruAdikaram8U",
    linkedin: "https://www.linkedin.com/in/isuru-adikaram-65a261323",
    facebook: "https://www.facebook.com/profile.php?id=100090352771007",
    cv: "/cv/Isuru_Adikaram_SE_Intern_CV.pdf",
  },
  openTo: "Full-stack / backend software engineering internship",
};

/* ---------- home (hero) ---------- */
export const hero = {
  status: "Open to internships",
  focus: "Full-Stack",
  specialty: "Focused on Backend Engineering",
  lead: "3rd-year IT undergraduate at the University of Moratuwa. I enjoy solving complex problems and turning ideas into reliable, scalable backend architectures and clean, end-to-end web applications.",
  photo: { src: "/images/isuru-portrait.webp", alt: "Isuru Adikaram smiling, in a dark grey t-shirt", width: 1254, height: 1254 },
  building: { name: "Lectra", text: "a smart academic timetable system", url: "https://github.com/IsuruAdikaram8U/lectra" },
};

/* ---------- stats (shown in Home, under the hero) ---------- */
export type Stat = { value: number; decimals?: number; suffix?: string; label: string; note: string };

export const stats: Stat[] = [
  { value: 3.77, decimals: 2, label: "CGPA", note: "out of 4.00" },
  { value: 2, suffix: "×", label: "Dean's List", note: "out of 4 semesters (S3 & S4)" },
  { value: 9, suffix: "+", label: "Competitions", note: "1 championship, 2 finals, 2 semi-finals" },
  { value: 9, suffix: "+", label: "Projects", note: "full-stack, cybersecurity, networking & IoT" },
  { value: 30, suffix: "+", label: "Technologies", note: "languages, frameworks, databases & cloud" },
];

/* ---------- education (a road: newest at the top) ---------- */
export const educationRoad = {
  next: "Internship", // the sign at the top of the road
  start: {
    year: "2013",
    place: "Ranabima Royal College, Peradeniya",
    highlight: "1st Place · Grade 6 Entrance Examination",
  }, // where the road begins
};

export const education: EducationStop[] = [
  {
    id: "uni", level: "University", current: true,
    school: "University of Moratuwa", qualification: "B.Sc. (Hons) in Information Technology",
    years: "2024 – Present", year: "2026",
    status: "3rd year · Semester 5",
    headline: { value: "3.77", label: "CGPA / 4.00" },
    results: [], // the Dean's List semesters are marked on the GPA road below
    logo: { src: "/images/logos/uom.webp", alt: "University of Moratuwa logo", width: 306, height: 325 },
    gpaPath: [
      { term: "S1", value: 3.58 },
      { term: "S2", value: 3.69 },
      { term: "S3", value: 3.87, deansList: true },
      { term: "S4", value: 3.91, deansList: true },
      { term: "S5", value: null },
    ],
  },
  {
    id: "al", level: "Advanced Level",
    school: "Ranabima Royal College, Peradeniya", qualification: "G.C.E. A/L · Physical Science Stream",
    years: "2022", year: "2022",
    headline: { value: "1.6178", label: "Z-score" },
    highlight: "Kandy district rank: 153",
    results: ["Physics: A", "Chemistry: A", "Combined Mathematics: B"],
    logo: { src: "/images/logos/ranabima.webp", alt: "Ranabima Royal College crest", width: 220, height: 319 },
  },
  {
    id: "ol", level: "Ordinary Level",
    school: "Ranabima Royal College, Peradeniya", qualification: "G.C.E. O/L",
    years: "2018", year: "2018",
    headline: { value: "9 A", label: "grades" },
    results: [],
    logo: { src: "/images/logos/ranabima.webp", alt: "Ranabima Royal College crest", width: 220, height: 319 },
  },
];

/* ---------- beyond academics (university life, competitions & photo gallery) ---------- */
export const beyondGallery: GalleryItem[] = [
  /* Competitions & Hackathons */
  {
    id: "codesplash-presentation",
    title: "CodeSplash'26 · Final Presentation",
    org: "University of Kelaniya",
    category: "Competitions",
    year: "2026",
    caption: "Presenting our winning solution to the judging panel at the CodeSplash'26 grand finale.",
    span: "feature",
    accent: "#2563eb",
    icon: "medal",
    src: "/images/beyond/codesplash-final-presentation.jpg",
    alt: "Presenting during the CodeSplash'26 final pitch",
    focus: "100% 22%",
  },
  {
    id: "codesplash-demo",
    title: "CodeSplash'26 · Live Product Demo",
    org: "University of Kelaniya",
    category: "Competitions",
    year: "2026",
    caption: "Walking judges through a live hands-on demo of our web application during CodeSplash'26.",
    span: "third",
    accent: "#2563eb",
    icon: "medal",
    src: "/images/beyond/codesplash-live-demo.jpg",
    alt: "Live product demonstration at CodeSplash'26",
  },
  {
    id: "jpura-xtreme-finals",
    title: "J'PuraXtreme 3.0 · 24-Hour Finals",
    org: "IEEE Computer Society SBC, USJ",
    category: "Competitions",
    year: "2026",
    caption: "Competing through the 24-hour inter-university coding finale at J'PuraXtreme 3.0.",
    span: "third",
    accent: "#2563eb",
    icon: "medal",
    src: "/images/beyond/jpura-xtreme-24h-final-hackathon.jpg",
    alt: "Team working during the 24-hour J'PuraXtreme 3.0 hackathon finals",
  },
  {
    id: "coderally-finals",
    title: "CodeRally 7.0 · 24-Hour Finals",
    org: "IEEE Computer Society SBC, IIT",
    category: "Competitions",
    year: "2026",
    caption: "Building and shipping under pressure during the 24-hour CodeRally 7.0 final hackathon.",
    span: "third",
    accent: "#2563eb",
    icon: "medal",
    src: "/images/beyond/coderally-finals-24h-hackathon.jpg",
    alt: "Competing in the 24-hour CodeRally 7.0 hackathon finals",
  },
  {
    id: "hackx-semifinal",
    title: "hackX 11.0 · Semi-Final Pitch",
    org: "IMSSA, University of Kelaniya",
    category: "Competitions",
    year: "2026",
    caption: "Pitching our startup concept as team lead in the hackX 11.0 inter-university semi-finals.",
    span: "third",
    accent: "#2563eb",
    icon: "medal",
    src: "/images/beyond/hackx-semifinal-presentation.jpg",
    alt: "Presenting during the hackX 11.0 semi-final round",
  },

  /* Exhibitions, Hardware Project & Industry */
  {
    id: "fit-expo-team-zeus",
    title: "FIT Expo 2025 · Team ZEUS",
    org: "Faculty of IT, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "With Team ZEUS outside the FIT Expo hall showcasing our automated ChessWiz hardware board.",
    span: "wide",
    accent: "#2563eb",
    icon: "expo",
    src: "/images/beyond/fit-expo-2025-team-zeus.jpg",
    alt: "Team ZEUS posing in front of the FIT Expo 2025 entrance at the University of Moratuwa",
  },
  {
    id: "fit-expo-operating-chesswiz",
    title: "FIT Expo 2025 · Operating ChessWiz",
    org: "Faculty of IT, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Operating our automated ChessWiz chess board live with teammates during FIT Expo 2025.",
    span: "third",
    accent: "#2563eb",
    icon: "expo",
    src: "/images/beyond/fit-expo-operating-chesswiz.jpg",
    alt: "Operating the automated ChessWiz board live at FIT Expo 2025",
  },
  {
    id: "fit-expo-appreciations",
    title: "FIT Expo 2025 · Exhibition Appreciation",
    org: "Faculty of IT, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Receiving appreciation for showcasing our project at the FIT Expo 2025 exhibition.",
    span: "third",
    accent: "#2563eb",
    icon: "expo",
    src: "/images/beyond/fit-expo-exhibition-appreciations.jpg",
    alt: "Appreciation moment at FIT Expo 2025 exhibition",
  },
  {
    id: "hardware-exhibition-demo",
    title: "1st-Year Hardware Project Exhibition",
    org: "Faculty of IT, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Demonstrating our automated ChessWiz sensor matrix and moving board live to exhibition visitors.",
    span: "half",
    accent: "#2563eb",
    icon: "expo",
    src: "/images/beyond/hardware-project-exhibition-demo.jpg",
    alt: "Demonstrating the first-year hardware project at the faculty exhibition",
  },
  {
    id: "hardware-final-demo",
    title: "ChessWiz · Final Project Evaluation",
    org: "Faculty of IT, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Final project evaluation of our microcontroller-powered automated ChessWiz board before the panel.",
    span: "third",
    accent: "#2563eb",
    icon: "expo",
    src: "/images/beyond/hardware-project-final-demo.jpg",
    alt: "Team ZEUS with the ChessWiz automated chess board during the final project evaluation",
  },
  {
    id: "ieee-open-week",
    title: "IEEE Open Week 2025",
    org: "IEEE Student Branch, University of Moratuwa",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Engaging with tech talks, demos, and student communities during IEEE Open Week 2025.",
    span: "third",
    accent: "#2563eb",
    icon: "lab",
    src: "/images/beyond/ieee-open-week-2025.jpg",
    alt: "IEEE Open Week 2025 at the University of Moratuwa",
  },
  {
    id: "industry-visit-sysco",
    title: "Industry Visit · Sysco LABS",
    org: "Sysco LABS Sri Lanka",
    category: "Exhibitions & Tech",
    year: "2025",
    caption: "Exploring enterprise engineering culture and software delivery practices during our faculty visit to Sysco LABS.",
    span: "third",
    accent: "#2563eb",
    icon: "lab",
    src: "/images/beyond/industry-visit-sysco-labs.jpg",
    alt: "University of Moratuwa IT batch during the Sysco LABS industry visit",
  },

  /* Music & Stage Performances */
  {
    id: "binara-padura-1-solo",
    title: "Binara Padura 1.0 · Solo Performance",
    org: "Rotaract Club, University of Moratuwa",
    category: "Music & Stage",
    year: "2024",
    caption: "First solo stage performance at Binara Padura 1.0 in front of the university crowd.",
    span: "third",
    accent: "#2563eb",
    icon: "music",
    src: "/images/beyond/binara-padura-1-solo-performance.jpg",
    alt: "Solo performance at Binara Padura 1.0",
  },
  {
    id: "binara-padura-2-solo",
    title: "Binara Padura 2.0 · Solo Performance",
    org: "Rotaract Club, University of Moratuwa",
    category: "Music & Stage",
    year: "2025",
    caption: "Performing a solo vocal piece on stage during the Binara Padura 2.0 musical evening.",
    span: "third",
    accent: "#2563eb",
    icon: "music",
    src: "/images/beyond/binara-padura-2-solo-performance.jpg",
    alt: "Solo singing performance at Binara Padura 2.0",
  },
  {
    id: "sarasaviyai-solo",
    title: "Sarasaviyai Kowul Nadai · Solo Song",
    org: "University of Moratuwa",
    category: "Music & Stage",
    year: "2025",
    caption: "Performing a solo song on stage at the Sarasaviyai Kowul Nadai cultural concert.",
    span: "third",
    accent: "#2563eb",
    icon: "stage",
    src: "/images/beyond/sarasaviyai-kowul-nadai-solo-song.jpg",
    alt: "Solo singing performance at Sarasaviyai Kowul Nadai",
  },
  {
    id: "talent-show-singing",
    title: "Talent Show · Singing Performance",
    org: "Faculty of IT, University of Moratuwa",
    category: "Music & Stage",
    year: "2024",
    caption: "Performing live vocals on stage at the Faculty of IT fresher talent show.",
    span: "third",
    accent: "#2563eb",
    icon: "stage",
    src: "/images/beyond/talent-show-singing-performance.jpg",
    alt: "Singing performance at the Faculty Talent Show",
  },
  {
    id: "talent-show-drama",
    title: "Talent Show · Drama Crew",
    org: "Faculty of IT, University of Moratuwa",
    category: "Music & Stage",
    year: "2024",
    caption: "Curtain call with our entire cast and crew after staging the Faculty Talent Show drama.",
    span: "third",
    accent: "#2563eb",
    icon: "stage",
    src: "/images/beyond/talent-show-drama-crew.jpg",
    alt: "Cast and crew of the Faculty Talent Show drama",
  },
  {
    id: "coffee-with-dean-solo",
    title: "Coffee with the Dean · Solo Performance",
    org: "Faculty of IT, University of Moratuwa",
    category: "Music & Stage",
    year: "2025",
    caption: "Taking the mic for a solo musical performance at the faculty's Coffee with the Dean evening.",
    span: "third",
    accent: "#2563eb",
    icon: "music",
    src: "/images/beyond/coffee-with-dean-solo-performance.jpg",
    alt: "Solo musical performance at Coffee with the Dean",
  },

  /* Campus Life, Volunteering & Batch Memories */
  {
    id: "coffee-with-dean-batchmates",
    title: "Coffee with the Dean · Batchmates Music Crew",
    org: "Faculty of IT, University of Moratuwa",
    category: "Music & Stage",
    year: "2025",
    caption: "With our batchmates music crew after performing live at the Faculty of IT's Coffee with the Dean evening.",
    span: "third",
    accent: "#2563eb",
    icon: "music",
    src: "/images/beyond/coffee-with-dean-batchmates.jpg",
    alt: "Batchmates music crew at Coffee with the Dean",
  },
  {
    id: "dmc-volunteering",
    title: "Cyclone Ditwah Disaster Response",
    org: "Disaster Management Centre (DMC), Sri Lanka",
    category: "Campus & Community",
    year: "2025",
    caption: "Volunteering in emergency data verification and relief coordination with the Disaster Management Centre.",
    span: "half",
    accent: "#2563eb",
    icon: "relief",
    src: "/images/beyond/dmc-disaster-relief-volunteering.jpg",
    alt: "Volunteering at the Disaster Management Centre during Cyclone Ditwah relief response",
  },
  {
    id: "slrmun-oc",
    title: "SLRMUN 2025 · Organizing Committee",
    org: "Rotaract Club, University of Moratuwa",
    category: "Campus & Community",
    year: "2025",
    caption: "Behind the scenes with the organizing committee of the Sri Lanka Rotaract Model United Nations conference.",
    span: "third",
    accent: "#2563eb",
    icon: "rotaract",
    src: "/images/beyond/slrmun-organizing-committee.jpg",
    alt: "SLRMUN 2025 organizing committee team photo",
    focus: "82% 20%",
  },
  {
    id: "fit-sixes",
    title: "FIT Sixes · Faculty Cricket Fiesta",
    org: "Faculty of IT, University of Moratuwa",
    category: "Campus & Community",
    year: "2025",
    caption: "Full-day campus energy, cheering, and camaraderie at the annual FIT Sixes faculty cricket fiesta.",
    span: "third",
    accent: "#2563eb",
    icon: "rotaract",
    src: "/images/beyond/fit-sixes-cricket-festival.jpg",
    alt: "FIT Sixes annual faculty cricket festival",
  },
  {
    id: "hanthana-hiking",
    title: "Hanthana Hiking · Batch Trip",
    org: "Faculty of IT Batch · Kandy",
    category: "Campus & Community",
    year: "2025",
    caption: "Taking a break from screens and lectures to hike the Hanthana mountain range with batchmates.",
    span: "third",
    accent: "#2563eb",
    icon: "rotaract",
    src: "/images/beyond/hanthana-hiking-batch-trip.jpg",
    alt: "Batchmates hiking trip at Hanthana",
  },
];

/* ---------- projects (stacking cards) ---------- */
// Screenshots: drop /public/images/projects/<id>.webp (16:10) and add `image`.
export const projects: Project[] = [
  {
    id: "servesync",
    name: "ServeSync",
    subtitle: "Multi-Branch Restaurant Management Platform",
    type: "Group project",
    context: "2nd-year Group Software Project · Byte Knights",
    accent: "#2563eb",
    built: [
      "QR table ordering and online ordering supporting dine-in, pickup, and delivery across multiple isolated restaurant branches.",
      "Role-based dashboards for admins, managers, chefs, receptionists, and delivery staff with live kitchen queues, table reservations, and inventory sync.",
      "Real-time STOMP WebSocket order status updates, Stripe Checkout payments with automated webhook verification, and async Gmail/SMS alerts.",
      "Dynamic QR session management, automated reservation expiration schedulers, Redis & ETag caching, and AWS S3 + Cloudinary media uploads.",
    ],
    tech: [
      { name: "Java", icon: "java" },
      { name: "Spring Boot", icon: "spring" },
      { name: "React 19", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "MySQL", icon: "mysql" },
      { name: "Redis", glyph: "RD" },
      { name: "AWS S3", icon: "amazons3" },
      { name: "Cloudinary", icon: "cloudinary" },
      { name: "WebSocket", glyph: "⇄" },
      { name: "Stripe", glyph: "S" },
      { name: "Docker", icon: "docker" },
    ],
    links: {
      githubFrontend: "https://github.com/Byte-knight-team/BK_SP_Frontend",
      githubBackend: "https://github.com/Byte-knight-team/BK_SP_Backend",
      live: "https://cravehouse.netlify.app/",
    },
    image: {
      src: "/images/projects/servesync.webp",
      alt: "ServeSync (CraveHouse) multi-branch restaurant ordering landing page",
      width: 1896,
      height: 918,
    },
  },
  {
    id: "lectra",
    name: "Lectra",
    subtitle: "Smart Academic Timetable & Exam Scheduling Platform",
    type: "Self project",
    context: "Self project · Web & Mobile Monorepo",
    status: "Ongoing",
    accent: "#2563eb",
    built: [
      "Automated clash-free lecture and exam timetable generation with live conflict detection across lecturers, modules, halls, and student batches.",
      "Multi-faculty architecture with role-based web dashboards (Next.js) and a cross-platform mobile app (React Native Expo) for staff and students.",
      "RAG-powered Gemini AI assistant answering natural-language timetable questions (such as daily schedules and hall availability) with grounded replies.",
      "JWT & OAuth 2.0 authentication, Celery + Redis background email alerts, utilization analytics, and WeasyPrint PDF timetable exports.",
    ],
    tech: [
      { name: "Python", icon: "python" },
      { name: "Django REST", icon: "django", light: "white" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Next.js", icon: "nextjs", light: "invert" },
      { name: "React Native", icon: "react" },
      { name: "Redis", glyph: "RD" },
      { name: "Gemini RAG", icon: "gemini" },
      { name: "JWT", icon: "jwt" },
      { name: "Docker", icon: "docker" },
    ],
    links: { github: "https://github.com/IsuruAdikaram8U/lectra" },
    image: {
      src: "/images/projects/lectra.webp",
      alt: "Lectra smart academic timetable management login portal",
      width: 1845,
      height: 847,
    },
  },
  {
    id: "trustlens-lk",
    name: "TrustLens LK",
    subtitle: "Scam Decision-Support & Threat Intelligence Platform",
    type: "Hackathon",
    context: "CodeSplash'26 Hackathon · Champion · Byte Knights",
    accent: "#2563eb",
    built: [
      "5-layer defense pipeline combining client-side English/Sinhala Tesseract.js OCR, Sri Lanka scam heuristics, Tranco & Google Safe Browsing checks, and isolated Playwright URL detonation.",
      "Deterministic Hard-Invariant Decision Arbiter paired with dual-stage Gemini AI synthesis delivering transparent, explainable AI verdicts across English, Sinhala, and Singlish.",
      "Citizen crowdsourced reporting with automatic URL defanging, cooldown deduplication, and privacy-first PII sanitization.",
      "Moderator Operations Dashboard with Bayesian threat corroboration, protected national institution circuit breakers, Supabase (PostgreSQL RLS), and a SHA-256 hash-chained audit trail.",
    ],
    tech: [
      { name: "TypeScript", icon: "typescript" },
      { name: "React 19", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Supabase", icon: "supabase" },
      { name: "Gemini AI", icon: "gemini" },
      { name: "Playwright", glyph: "PW" },
      { name: "Tesseract OCR", glyph: "OCR" },
      { name: "Docker", icon: "docker" },
      { name: "Swagger", icon: "swagger" },
    ],
    links: {
      github: "https://github.com/TRUST-LENS-LK/byte-knights-codesplash",
      live: "https://trustlenslk.vercel.app/",
    },
    image: {
      src: "/images/projects/trustlens-lk.webp",
      alt: "TrustLens LK scam verification and OCR screenshot analyzer interface",
      width: 1832,
      height: 911,
    },
  },
  {
    id: "swiftdrop",
    name: "SwiftDrop",
    subtitle: "Enterprise Parcel Delivery & Courier Microservices Platform",
    type: "Group project",
    context: "Nyxora Development Team · Microservices Architecture",
    accent: "#2563eb",
    built: [
      "Decoupled Java 21 microservices architecture fronted by a reactive Spring Cloud Gateway (Netty) enforcing stateless JWT validation, RBAC, and upstream context propagation.",
      "Installable Next.js & React 19 TypeScript PWA featuring live STOMP/SockJS WebSocket parcel tracking, multi-role onboarding with admin approval lifecycles, and secure delivery proof uploads via AWS S3 pre-signed URLs.",
      "Unified local and social login supporting Google OAuth 2.0, Apple Sign In (live JWKS), and Facebook Login (HMAC-SHA256) with single-use rotating refresh tokens.",
      "Multi-database PostgreSQL 15 Docker Compose setup, interactive OpenAPI 3 / Swagger UI, 89 hermetic JUnit 5 backend tests with Vitest frontend testing, and automated GitHub Actions CI.",
    ],
    tech: [
      { name: "Java 21", icon: "java" },
      { name: "Spring Boot", icon: "spring" },
      { name: "Spring Cloud", glyph: "SC" },
      { name: "Next.js", icon: "nextjs", light: "invert" },
      { name: "React 19", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Progressive Web App", glyph: "PWA" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "AWS S3", icon: "amazons3" },
      { name: "WebSocket", glyph: "⇄" },
      { name: "JWT", icon: "jwt" },
      { name: "Docker", icon: "docker" },
      { name: "Swagger", icon: "swagger" },
      { name: "GitHub Actions", icon: "githubactions" },
    ],
    links: { github: "https://github.com/Nyxora10/nyxora-swiftdrop" },
    image: {
      src: "/images/projects/swiftdrop.webp",
      alt: "SwiftDrop enterprise parcel delivery and real-time tracking portal",
      width: 1752,
      height: 812,
      fit: "contain",
      bg: "#f9fbfc",
      position: "top center",
    },
  },
  {
    id: "quizarena",
    name: "QuizArena",
    subtitle: "Real-Time Multiplayer Quiz, Live Polling & Classroom Platform",
    type: "Group project",
    context: "Java Network Programming · Desktop Client-Server System",
    accent: "#2563eb",
    built: [
      "Multi-protocol Java 21 & JavaFX 21 engine splitting gameplay onto non-blocking Java NIO TCP, teacher controls onto TLS 1.3, and LAN discovery, heartbeats, and notices onto UDP & IP Multicast.",
      "Teacher Host Console with persistent room controls, reusable MySQL question banks, live 2–26 option polls, player moderation, and rejoin approval.",
      "Student Player App featuring automatic LAN discovery, monotonic countdown timers, fastest-finger buzzer rounds with bonus/penalty scoring, and live trophy leaderboards.",
      "Read-only live Network Inspector streaming TCP, TLS 1.3, and UDP telemetry events, backed by atomic MySQL result persistence and 180+ automated tests.",
    ],
    tech: [
      { name: "Java 21", icon: "java" },
      { name: "JavaFX 21", glyph: "FX" },
      { name: "Java NIO TCP", glyph: "NIO" },
      { name: "TLS 1.3", glyph: "TLS" },
      { name: "UDP Multicast", glyph: "UDP" },
      { name: "MySQL", icon: "mysql" },
      { name: "JUnit 5", glyph: "J5" },
    ],
    links: { github: "https://github.com/quizarena-networking-team/QuizArena" },
    image: {
      src: "/images/projects/quizarena.webp",
      alt: "QuizArena JavaFX teacher host console with TLS 1.3 connection and live question builder",
      width: 1917,
      height: 987,
    },
  },
  {
    id: "chesswiz",
    name: "ChessWiz",
    subtitle: "Automated Smart Chess Board & Interactive AI Web Platform",
    type: "Group project",
    context: "1st-year Microcontroller-Based Applications Project · Team ZEUS",
    accent: "#2563eb",
    built: [
      "Self-moving physical chess board powered by an Arduino CoreXY stepper-motor and electromagnet mechanism with smart knight pathfinding, castling, and collision avoidance.",
      "64-sensor Hall Effect matrix scanned every 15ms via four 16-channel multiplexers on dual-core ESP32 FreeRTOS firmware for automatic physical move detection.",
      "Real-time React, Node.js, and Socket.io web platform synchronized with the physical board supporting single-player vs AI and multiplayer modes.",
      "Integrated Stockfish chess engine with 8 selectable difficulty levels ranging from Beginner (1000 ELO) up to Maximum (3500 ELO).",
    ],
    tech: [
      { name: "ESP32", icon: "esp32" },
      { name: "Arduino", icon: "arduino" },
      { name: "Embedded C++", icon: "cplusplus" },
      { name: "React", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Socket.io", icon: "socketio", light: "white" },
      { name: "Stockfish AI", glyph: "♞" },
      { name: "Blender", icon: "blender" },
    ],
    links: { github: "https://github.com/Team-ZEUS-ChessWiz/ChessWiz" },
    image: {
      src: "/images/projects/chesswiz.webp",
      alt: "ChessWiz interactive chess board synchronized with ESP32 hardware and Stockfish AI",
      width: 1271,
      height: 724,
      fit: "contain",
      bg: "linear-gradient(90deg, #161a2c 0%, #1d2d4a 50%, #274166 100%)",
      position: "center",
    },
  },
  {
    id: "agrosense",
    name: "AgroSense",
    subtitle: "Weather-Driven Agricultural Decision-Support Platform",
    type: "Hackathon",
    context: "Devthon 3.0 Hackathon · Semi-Finalist · Fourth X Born",
    accent: "#2563eb",
    built: [
      "Personalized Yala/Maha farmer dashboard delivering hyperlocal OpenWeatherMap forecasts, severity-classified alerts, and automated crop risk scoring with recommendations.",
      "District-filterable agricultural market price tracker, stage-by-stage crop cultivation guides with DO/DON'T tips, and crop-specific fertilizer guidance.",
      "Interactive React Leaflet agricultural office map, jsPDF exportable reports, and two-step farmer onboarding with Cloudinary photo uploads.",
      "Isolated Farmer and Admin JWT authentication with a full Admin CRUD panel managing crops, districts, market prices, fertilizers, and support requests.",
    ],
    tech: [
      { name: "Java", icon: "java" },
      { name: "Spring Boot", icon: "spring" },
      { name: "React 19", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "MySQL", icon: "mysql" },
      { name: "Aiven", icon: "aiven" },
      { name: "JWT", icon: "jwt" },
      { name: "Cloudinary", icon: "cloudinary" },
      { name: "Docker", icon: "docker" },
      { name: "OpenWeatherMap", glyph: "☁︎" },
    ],
    links: {
      githubFrontend: "https://github.com/Fourth-X-Born/agro-sense-frontend",
      githubBackend: "https://github.com/Fourth-X-Born/agro-sense-backend",
      live: "https://agrosense-web.netlify.app/",
    },
    image: {
      src: "/images/projects/agrosense.webp",
      alt: "AgroSense intelligent crop risk advisory and weather platform for Sri Lankan farmers",
      width: 1810,
      height: 912,
    },
  },
  {
    id: "portfolio",
    name: "Developer Portfolio",
    subtitle: "Interactive Personal Portfolio & Engineering Showcase",
    type: "Self project",
    context: "Self project · This Website",
    accent: "#2563eb",
    built: [
      "Responsive Next.js 16 (App Router) and React 19 portfolio featuring an animated binary-matrix intro, custom Light/Dark theme switcher, interactive background dot field, and Lenis smooth scrolling.",
      "Interactive career sections including an animated education GPA road, orbital skills hub, stacked project deck with keyboard/swipe navigation, and podium achievement cards.",
      "Filterable horizontal certifications carousel with a view-only full-screen modal and a continuous curved photo gallery with a pop-up spotlight viewer.",
      "Rate-limited, Zod-validated contact form powered by Resend API with spam-trap protection, plus client and server-side media protection via Next.js Proxy.",
    ],
    tech: [
      { name: "Next.js", icon: "nextjs", light: "invert" },
      { name: "React 19", icon: "react" },
      { name: "TypeScript", icon: "typescript" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Lenis", glyph: "LN" },
      { name: "Zustand", glyph: "ZS" },
      { name: "Zod", glyph: "ZD" },
      { name: "Resend API", glyph: "✉" },
    ],
    links: { github: "https://github.com/IsuruAdikaram8U/isuru-portfolio" },
    image: {
      src: "/images/projects/portfolio.webp",
      alt: "Isuru Adikaram personal developer portfolio hero interface",
      width: 1822,
      height: 910,
    },
  },
  {
    id: "autoclaim",
    name: "AutoClaim",
    subtitle: "Smart Motor Insurance Claim & Geo-Targeted Garage Bidding Marketplace",
    type: "Future project",
    context: "Future Project Idea · Concept & System Architecture Designed (Not Yet Built)",
    status: "Future idea",
    accent: "#2563eb",
    built: [
      "Instant digital accident clearance letting drivers submit GPS coordinates and damage photos via a Flutter mobile app for remote insurer approval without roadside delays.",
      "Geo-targeted blind bidding engine using PostgreSQL + PostGIS (ST_DWithin) to notify verified garages within a 10–15 km radius for fair, sealed repair estimates.",
      "Fraud-resistant dual-approval selection where insurers pre-vet and shortlist fair quotes before drivers pick their preferred garage by rating, duration, and distance.",
      "Severity-based automatic tow-truck dispatch with live map tracking, Socket.io repair stage updates, Stripe excess payments, and direct-to-AWS S3 presigned media uploads.",
    ],
    tech: [
      { name: "Node.js", icon: "nodejs" },
      { name: "React", icon: "react" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Flutter", glyph: "FL" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "PostGIS", glyph: "GEO" },
      { name: "Socket.io", icon: "socketio", light: "white" },
      { name: "AWS S3", icon: "amazons3" },
      { name: "Stripe", glyph: "S" },
    ],
    links: { github: "https://github.com/IsuruAdikaram8U/autoclaim" },
  },
];

/* ---------- skills (a hub with 6 spokes; the CV's "Technical Skills") ---------- */
// Order = position around the hub, clockwise from the top (60° apart):
// top, upper right, lower right, bottom, lower left, upper left.
export const skillGroups: SkillGroup[] = [
  {
    id: "languages", title: "Languages",
    items: [
      { name: "Java", icon: "java" },
      { name: "C", icon: "c" },
      { name: "SQL", glyph: "SQL" },
      { name: "Python", icon: "python" },
      { name: "JavaScript", icon: "javascript" },
      { name: "TypeScript", icon: "typescript" },
    ],
  },
  {
    id: "frontend", title: "Frontend",
    items: [
      { name: "React", icon: "react" },
      { name: "Next.js", icon: "nextjs", light: "invert" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "Vite", icon: "vitejs" },
      { name: "HTML5", icon: "html5" },
      { name: "CSS3", icon: "css3" },
    ],
  },
  {
    id: "tools", title: "Tools & Platforms",
    items: [
      { name: "Git", icon: "git" },
      { name: "GitHub", icon: "github", light: "white" },
      { name: "Postman", icon: "postman" },
      { name: "Swagger", icon: "swagger" },
      { name: "Figma", icon: "figma" },
      { name: "Blender", icon: "blender" },
    ],
  },
  {
    id: "databases", title: "Databases",
    items: [
      { name: "MySQL", icon: "mysql" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "MSSQL", icon: "microsoftsqlserver" },
      { name: "MongoDB", icon: "mongodb" },
    ],
  },
  {
    id: "devops", title: "DevOps & Cloud",
    items: [
      { name: "Docker", icon: "docker" },
      { name: "GitHub Actions (CI/CD)", short: "GitHub Actions", icon: "githubactions" },
      { name: "AWS", icon: "amazonwebservices", lightIcon: "amazonwebservices-light" },
      { name: "Amazon S3", icon: "amazons3" },
      { name: "Aiven", icon: "aiven" },
      { name: "Cloudinary", icon: "cloudinary" },
    ],
  },
  {
    id: "backend", title: "Backend",
    items: [
      { name: "Spring Boot", icon: "spring" },
      { name: "Django REST Framework", short: "Django REST", icon: "django", light: "white" },
      { name: "REST APIs", glyph: "{ }" },
      { name: "WebSockets", glyph: "⇄" },
      { name: "JWT", icon: "jwt" },
    ],
  },
];

/* ---------- achievements (podium tiers, best result first; from the CV) ---------- */
export const competitions: Competition[] = [
  {
    id: "codesplash",
    result: "Champion",
    teamLead: false,
    event: "CodeSplash'26",
    organiser: "Computer Science Students' Association, University of Kelaniya",
    category: "Hackathon & Web Development",
    year: 2026,
    project: "trustlens-lk",
    photos: [
      { src: "/images/competitions/codesplash-26.jpg", alt: "CodeSplash'26 University Phase Champions winning moment on stage" },
      {
        src: "/images/competitions/codesplash-26-certificate.jpg",
        alt: "CodeSplash'26 Hackathon Phase Champions Certificate of Achievement (Team Byte Knights)",
        kind: "certificate",
      },
    ],
  },
  {
    id: "jpura",
    result: "Finalist",
    teamLead: true,
    event: "J'PuraXtreme 3.0",
    organiser: "IEEE Computer Society SBC, University of Sri Jayewardenepura",
    category: "Inter-University Coding Competition",
    year: 2026,
    photos: [
      { src: "/images/competitions/jpuraxtreme-3.jpg", alt: "J'PuraXtreme 3.0 Award Ceremony certificate presentation" },
      {
        src: "/images/competitions/jpuraxtreme-3-certificate.jpg",
        alt: "J'PuraXtreme 3.0 Finalist Certificate of Excellence (Team Fourth X Born)",
        kind: "certificate",
      },
    ],
  },
  {
    id: "coderally",
    result: "Finalist",
    teamLead: true,
    event: "CodeRally 7.0",
    organiser: "IEEE Computer Society SBC, Informatics Institute of Technology (IIT)",
    category: "Hackathon & Coding Competition",
    year: 2026,
    photos: [{ src: "/images/competitions/coderally-7.jpg", alt: "Team photo at the CodeRally 7.0 24-hour hackathon finals" }],
  },
  {
    id: "hackx",
    result: "Semi-Finalist",
    teamLead: true,
    event: "hackX 11.0",
    organiser: "Industrial Management Science Students' Association, University of Kelaniya",
    category: "Inter-University Startup Challenge",
    year: 2026,
    photos: [{ src: "/images/competitions/hackx-11.png", alt: "hackX 11.0 Semi-Finalist Certificate of Appreciation (ideaX)" }],
  },
  {
    id: "devthon",
    result: "Semi-Finalist",
    teamLead: false,
    event: "Devthon 3.0",
    organiser: "University of Moratuwa",
    category: "Web Development Competition",
    year: 2026,
    project: "agrosense",
    photos: [{ src: "/images/competitions/devthon-3.jpg", alt: "DEVthon 3.0 UI/UX Round Winners announcement featuring Fourth X Born (DEV-55)" }],
  },
  {
    id: "coderush",
    result: "Top 20",
    teamLead: false,
    event: "CodeRush",
    organiser: "INTECS, University of Moratuwa",
    category: "Hackathon & Coding Competition",
    year: 2024,
    photos: [{ src: "/images/competitions/coderush-2024.png", alt: "FIT CodeRush 2024 HackerRank Leaderboard (Top 20)" }],
  },
  {
    id: "genzipher",
    result: "Top 30",
    teamLead: false,
    event: "GenZipher 1.0",
    organiser: "University of Colombo School of Computing (UCSC)",
    category: "CTF & Development Hackathon",
    year: 2026,
    photos: [{ src: "/images/competitions/genzipher-1.jpg", alt: "GenZipher 1.0 Leaderboard showing Rank #28 for FourthBorn_GenZ" }],
  },
  {
    id: "moraxtreme",
    result: "Participant",
    teamLead: false,
    event: "MoraXtreme 10.0",
    organiser: "IEEE Student Branch & IEEE Computer Society SBC, University of Moratuwa",
    category: "Algorithmic Coding Competition · Team Hack3IKaRa",
    year: 2025,
    photos: [{ src: "/images/competitions/moraxtreme-10.png", alt: "MoraXtreme 10.0 Certificate of Participation (Team Hack3IKaRa)" }],
  },
  {
    id: "spiritx",
    result: "Participant",
    teamLead: false,
    event: "SpiritX 2025",
    organiser: "MoraSpirit 360, University of Moratuwa",
    category: "Inter-University Development Competition · Team Byte Knights",
    year: 2025,
    photos: [{ src: "/images/competitions/spiritx-2025.png", alt: "SpiritX 2025 Certificate of Participation (Team Byte Knights)" }],
  },
];
// Real certificates from /public/certificates/ (newest first, all rendered as images)
export const certifications: Certification[] = [
  {
    id: "aws",
    title: "AWS Cloud Practitioner Essentials",
    issuer: "AWS Training & Certification",
    shortIssuer: "AWS",
    category: "Cloud & Security",
    kind: "Course",
    issued: "Aug 2026",
    description:
      "Foundational cloud course covering core AWS compute, storage, and networking services, cloud architecture principles, security, and pricing models.",
    topics: ["Cloud Concepts", "Core AWS Services", "Security & Pricing"],
    image: "/certificates/aws.png",
  },
  {
    id: "cisco-cyber",
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    shortIssuer: "Cisco",
    category: "Cloud & Security",
    kind: "Certification",
    issued: "Aug 2026",
    description:
      "Covered online safety fundamentals, common cyber threats, attacks, and vulnerabilities, plus how organizations defend networks and operations.",
    topics: ["Cyber Threats", "Vulnerabilities", "Network Defense"],
    image: "/certificates/cisco-cyber.png",
    badge: "/certificates/introduction-to-cybersecurity.png",
  },
  {
    id: "cisco-nt",
    title: "Network Technician Career Path",
    issuer: "Cisco Networking Academy",
    shortIssuer: "Cisco",
    category: "Networking",
    kind: "Career Path",
    issued: "Apr 2026",
    description:
      "End-to-end networking path covering Ethernet, IPv4/IPv6 addressing, routing and switching, DNS/DHCP diagnostics, wireless setup, and secure access.",
    topics: ["IPv4 / IPv6", "Routing & Switching", "DNS & DHCP"],
    image: "/certificates/cisco-nt.png",
    badge: "/certificates/network-technician-career-path.png",
  },
  {
    id: "sololearn-js",
    title: "Introduction to JavaScript",
    issuer: "SoloLearn",
    shortIssuer: "SoloLearn",
    category: "Web & Programming",
    kind: "Course",
    issued: "Jun 2025",
    description:
      "Demonstrated theoretical and practical understanding of JavaScript fundamentals, functions, control flow, and interactive browser scripting.",
    topics: ["JavaScript Basics", "Functions & Scope", "DOM Scripting"],
    image: "/certificates/0bd35079-6e9d-416d-939a-e8c5fcef5a23.jpg",
  },
  {
    id: "udemy-php",
    title: "Build 13 Projects with PHP, MySQL, Bootstrap and PDO",
    issuer: "Udemy · Web Coding",
    shortIssuer: "Udemy",
    category: "Web & Programming",
    kind: "Course",
    issued: "Jun 2025",
    description:
      "10.5-hour hands-on course building 13 server-side web projects using PHP, parameterized PDO queries, MySQL databases, and Bootstrap layouts.",
    topics: ["PHP & PDO", "MySQL", "Bootstrap"],
    image: "/certificates/UC-11f569b0-ab81-4c6b-90b4-aef5b5862920.jpg",
  },
  {
    id: "udemy-js-master",
    title: "JavaScript Master Course: Beginner to Expert",
    issuer: "Udemy · Learnify IT",
    shortIssuer: "Udemy",
    category: "Web & Programming",
    kind: "Course",
    issued: "Jun 2025",
    description:
      "6-hour JavaScript course progressing from core language concepts and modern ES6+ patterns to structured client-side application development.",
    topics: ["Modern JS", "ES6+ Patterns", "App Structure"],
    image: "/certificates/UC-2ca1bb5e-3b3f-4516-9a71-35787b0db3e7.jpg",
  },
  {
    id: "udemy-js-projects",
    title: "Learn JavaScript by Creating 10 Practical Projects",
    issuer: "Udemy · Vijay Kumar",
    shortIssuer: "Udemy",
    category: "Web & Programming",
    kind: "Course",
    issued: "May 2025",
    description:
      "6-hour project-driven course building 10 practical browser apps to practice DOM manipulation, event handling, and interactive UI logic.",
    topics: ["10 Projects", "DOM & Events", "UI Logic"],
    image: "/certificates/UC-97f396f4-3bd0-4724-8902-ec8de76f011b.jpg",
  },
  {
    id: "uom-web",
    title: "Web Design for Beginners",
    issuer: "University of Moratuwa · CODL (Dept. of IT)",
    shortIssuer: "UoM",
    category: "Web & Programming",
    kind: "E-Certificate",
    issued: "2024",
    description:
      "Online learning programme by the Department of Information Technology (UoM) covering semantic HTML, CSS styling, and responsive web design.",
    topics: ["HTML & CSS", "Responsive UI", "Web Foundations"],
    image: "/certificates/uom-web.png",
  },
  {
    id: "uom-python",
    title: "Python for Beginners",
    issuer: "University of Moratuwa · CODL (Dept. of CSE)",
    shortIssuer: "UoM",
    category: "Web & Programming",
    kind: "E-Certificate",
    issued: "Mar 2024",
    description:
      "Online learning programme by the Department of Computer Science & Engineering (UoM) covering Python syntax, data structures, and problem solving.",
    topics: ["Python Basics", "Data Structures", "Problem Solving"],
    image: "/certificates/uom-python.png",
  },
  {
    id: "fit-expo-2025-chesswiz",
    title: "FIT Expo 2025: Hardware Exhibition (ChessWiz)",
    issuer: "Faculty of Information Technology, University of Moratuwa",
    shortIssuer: "FIT · UoM",
    category: "Non-Technical & Recognition",
    kind: "Recognition",
    issued: "2025",
    description:
      "Certificate of Appreciation signed by the Dean and Director of Undergraduate Studies for actively exhibiting our microcontroller-based automated chess board, ChessWiz.",
    topics: ["FIT Expo 2025", "ChessWiz", "Hardware Demo"],
    image: "/certificates/fit-expo-2025-chesswiz.jpg",
  },
  {
    id: "slrmun-2025-oc",
    title: "SLRMUN 2025: Organizing Committee",
    issuer: "Rotaract Club of University of Moratuwa",
    shortIssuer: "Rotaract UoM",
    category: "Non-Technical & Recognition",
    kind: "Leadership",
    issued: "Feb 2025",
    description:
      "Certificate of Appreciation recognizing dedication and contribution as an Organizing Committee member for Sri Lanka Rotaract Model United Nations 2025.",
    topics: ["Event Leadership", "Teamwork", "SLRMUN 2025"],
    image: "/certificates/slrmun-2025-oc.jpg",
  },
  {
    id: "slrmun-2025-letter",
    title: "SLRMUN 2025: Letter of Appreciation",
    issuer: "Rotaract Club of University of Moratuwa",
    shortIssuer: "Rotaract UoM",
    category: "Non-Technical & Recognition",
    kind: "Service Letter",
    issued: "2024–2025",
    description:
      "Official Letter of Appreciation from the Rotaract Club of University of Moratuwa recognizing service on the Organizing Committee of project SLRMUN 2025.",
    topics: ["Organizing Committee", "Service Letter", "Rotaract"],
    image: "/certificates/slrmun-2025-letter.jpg",
  },
  {
    id: "binara-padura-oc",
    title: "Binara Padura: Organizing Committee",
    issuer: "Rotaract Club of University of Moratuwa",
    shortIssuer: "Rotaract UoM",
    category: "Non-Technical & Recognition",
    kind: "Service Letter",
    issued: "2024–2025",
    description:
      "Letter of Appreciation from the Rotaract Club of University of Moratuwa for serving on the Organizing Committee of project Binara Padura.",
    topics: ["Organizing Committee", "Community Service", "Rotaract"],
    image: "/certificates/binara-padura-oc.jpg",
  },
  {
    id: "mora-freshers-high-jump-2024",
    title: "MORA Track & Field Freshers' Meet: 2nd Place (High Jump)",
    issuer: "Athletics Team, University of Moratuwa",
    shortIssuer: "MORA Athletics",
    category: "Non-Technical & Recognition",
    kind: "Athletics",
    issued: "Aug 2024",
    description:
      "Secured 2nd Place in the High Jump representing the Faculty of IT at the University of Moratuwa Track & Field Freshers' Meet 2024.",
    topics: ["2nd Place", "High Jump", "University Athletics"],
    image: "/certificates/mora-freshers-high-jump-2024.jpg",
  },
];

/* ---------- navigation (A* map nodes, in page order) ---------- */
export const sections = [
  { id: "about", label: "/about", concept: "profile" },
  { id: "education", label: "/education", concept: "compiler" },
  { id: "experience", label: "/experience", concept: "threads" },
  { id: "projects", label: "/projects", concept: "quicksort" },
  { id: "skills", label: "/skills", concept: "force graph" },
  { id: "awards", label: "/awards", concept: "max-heap" },
  { id: "contact", label: "/contact", concept: "tcp handshake" },
] as const;
