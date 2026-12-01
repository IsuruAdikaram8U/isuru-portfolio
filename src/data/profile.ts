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

export type BeyondRole = {
  id: string;
  category: "Research Lab" | "Volunteering" | "Leadership" | "Exhibition";
  org: string;
  role: string;
  period: string;         // dummy dates until updated
  location?: string;
  featured?: boolean;
  summary: string;
  highlights: string[];
  accent: string;
  /** optional event photos: /images/beyond/<id>-1.webp … */
  photos: Photo[];
};

export type BeyondInterest = {
  id: string;
  title: string;
  note: string;
  icon: "music" | "athletics" | "community" | "camera";
};

/** a technology chip on a project card: logo file in /public/tech, or a glyph when there's no logo */
export type TechChip = { name: string; icon?: string; glyph?: string; light?: "white" | "invert" };

export type Project = {
  id: string;
  name: string;
  subtitle: string;
  type: "Group project" | "Self project" | "Hackathon";
  context: string;        // e.g. "2nd-year Group Software Project"
  status?: string;        // e.g. "In development"
  accent: string;         // the card's tint colour
  built: string[];        // what Isuru personally built (from the CV bullets)
  tech: TechChip[];
  links: { github?: string; live?: string };
  /** screenshot: /images/projects/<id>.webp (16:10). Until it exists, the card shows a placeholder. */
  image?: { src: string; alt: string };
};

export type SkillItem = {
  name: string;
  short?: string;  // shorter label for the small tile (the full name is kept for screen readers)
  icon?: string;   // logo file in /public/tech (without .svg)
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

export type Photo = { src: string; alt: string };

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

export type CertificationCategory = "Cloud & Security" | "Networking" | "Web & Programming";

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  shortIssuer: string;
  category: CertificationCategory;
  kind: "Course" | "Career Path" | "Certification" | "E-Certificate";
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
  title: "Software Engineer Intern",
  tagline: "Full-stack and backend developer building scalable systems with Java, Spring Boot, React and REST APIs.",
  location: "Moratuwa, Sri Lanka",
  email: "isadikaram2915@gmail.com",
  // phone is intentionally NOT included: keep it on the CV only (spam bots scrape public sites).
  links: {
    github: "https://github.com/IsuruAdikaram8U",
    linkedin: "https://www.linkedin.com/in/isuru-adikaram-65a261323",
    cv: "/cv/Isuru_Adikaram_SE_Intern_CV.pdf", // Note: replace with a web copy without References/phone before publishing
  },
  openTo: "Full-stack / backend software engineering internship",
};

/* ---------- home (hero) ---------- */
export const hero = {
  status: "Open to internships",
  focus: "Full-Stack & Backend",
  lead: "IT undergraduate at the University of Moratuwa. I build scalable systems and real-time web apps with Java, Spring Boot and React.",
  photo: { src: "/images/my edited photo.png", alt: "Isuru Adikaram smiling, in a dark grey t-shirt", width: 1254, height: 1254 },
  building: { name: "Lectra", text: "a smart academic timetable system", url: "https://github.com/IsuruAdikaram8U/lectra" },
};

/* ---------- stats (shown in Home, under the hero) ---------- */
export type Stat = { value: number; decimals?: number; suffix?: string; label: string; note: string };

export const stats: Stat[] = [
  { value: 3.77, decimals: 2, label: "CGPA", note: "out of 4.00" },
  { value: 2, suffix: "×", label: "Dean's List", note: "semesters 3 and 4" },
  { value: 9, label: "Competitions", note: "1 championship, 2 finals" },
  { value: 4, label: "Projects", note: "web, real-time and hardware" },
];

/* ---------- education (a road: newest at the top) ---------- */
export const educationRoad = {
  next: "Software engineering internship", // the sign at the top of the road
  start: { year: "2013", place: "Ranabima Royal College, Peradeniya" }, // where the road begins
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

/* ---------- beyond the code (leadership, volunteering & campus life — dummy dates/highlights) ---------- */
export const beyondRoles: BeyondRole[] = [
  {
    id: "ies",
    category: "Research Lab",
    org: "IoT & Embedded Systems Research Labs (IES Labs)",
    role: "Web Developer",
    period: "2025 – Present", // dummy
    location: "Faculty of IT, University of Moratuwa",
    featured: true,
    summary:
      "Built and maintained web pages and project showcases for the IoT and embedded systems lab at the Faculty of IT.",
    highlights: ["Lab website", "Project showcases", "Team work"], // dummy
    accent: "#6f8dff",
    photos: [],
  },
  {
    id: "dmc",
    category: "Volunteering",
    org: "Disaster Management Centre (DMC), Sri Lanka",
    role: "Emergency Data & Operations Volunteer",
    period: "Late 2025", // dummy
    location: "Sri Lanka · Cyclone Ditwah Response",
    featured: true,
    summary:
      "Helped collect and verify incident data during the Cyclone Ditwah response so relief teams had accurate updates.",
    highlights: ["Data verification", "Field reporting", "Relief ops"], // dummy
    accent: "#5ad7a1",
    photos: [],
  },
  {
    id: "rotaract",
    category: "Leadership",
    org: "Rotaract Club, University of Moratuwa",
    role: "Organizing Committee Member",
    period: "2024 – 2025", // dummy
    location: "University of Moratuwa",
    summary:
      "Part of the organizing teams behind SLRMUN 2025 and the Binara Padura musical evening at university.",
    highlights: ["SLRMUN 2025", "Binara Padura", "Logistics"], // dummy
    accent: "#ff9e64",
    photos: [],
  },
  {
    id: "expo",
    category: "Exhibition",
    org: "FIT Expo 2025, Faculty of IT",
    role: "Project Exhibitor",
    period: "2025", // dummy
    location: "University of Moratuwa",
    summary:
      "Ran live demos of our ChessWiz automated chess board for industry visitors, lecturers, and school students.",
    highlights: ["Live hardware demo", "ESP32 & React", "FIT Expo"], // dummy
    accent: "#b694ff",
    photos: [],
  },
];

// Dummy personal interests outside coding — edit freely with your real hobbies
export const beyondInterests: BeyondInterest[] = [
  {
    id: "music",
    title: "Choir & Music",
    note: "Singing with campus choirs and playing acoustic sessions to switch off after long coding days.",
    icon: "music",
  },
  {
    id: "athletics",
    title: "High Jump & Track",
    note: "Training on the track and competing in high jump events whenever semester schedules allow.",
    icon: "athletics",
  },
  {
    id: "community",
    title: "Helping Juniors",
    note: "Walking juniors through Git, backend basics, and prepping teams for their first hackathons.",
    icon: "community",
  },
  {
    id: "camera",
    title: "Travel & Photos",
    note: "Weekend trips around Kandy and the hill country with a camera.",
    icon: "camera",
  },
];

/* ---------- projects (stacking cards) ---------- */
// Links come from the CV. Screenshots: drop /public/images/projects/<id>.webp (16:10) and add `image`.
export const projects: Project[] = [
  {
    id: "servesync", name: "ServeSync", subtitle: "Multi-Branch Restaurant Management Platform",
    type: "Group project", context: "2nd-year Group Software Project", accent: "#ff9e64",
    built: [
      "Built the Kitchen module end-to-end: status-cascading order queues, per-item chef assignment across cooks, automated inventory control and a chef-driven menu workflow.",
      "Built the Receptionist module end-to-end: order queues with kitchen/hold/cancel actions, table and reservation management, and cash payment collection with an automated table-locking scheduler.",
      "Engineered a real-time WebSocket notification system and Cloudinary-powered menu image uploads.",
    ],
    tech: [
      { name: "Java", icon: "java" },
      { name: "Spring Boot", icon: "spring" },
      { name: "React", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "MySQL", icon: "mysql" },
      { name: "Aiven", icon: "aiven" },
      { name: "WebSocket", glyph: "⇄" },
      { name: "Cloudinary", icon: "cloudinary" },
    ],
    links: { github: "https://github.com/Byte-knight-team/BK_SP_Backend", live: "https://cravehouse.netlify.app/" },
  },
  {
    id: "lectra", name: "Lectra", subtitle: "Smart Academic Timetable Management System",
    type: "Self project", context: "Self project", status: "In development", accent: "#6f8dff",
    built: [
      "Building an academic scheduling platform that automates clash-free timetable and exam generation across lecturers, modules, halls and student batches.",
      "Engineering a constraint-based scheduling engine with real-time clash detection and automatic timetable generation.",
      "Implementing secure JWT and OAuth 2.0 authentication with role-based access control, a Gemini-powered AI assistant, PDF export, and a fully containerised development environment with Docker Compose.",
    ],
    tech: [
      { name: "Python", icon: "python" },
      { name: "Django REST", icon: "django", light: "white" },
      { name: "PostgreSQL", icon: "postgresql" },
      { name: "Next.js", icon: "nextjs", light: "invert" },
      { name: "JWT", icon: "jwt" },
      { name: "OAuth 2.0", glyph: "OA" },
      { name: "Gemini API", icon: "gemini" },
      { name: "Docker", icon: "docker" },
    ],
    links: { github: "https://github.com/IsuruAdikaram8U/lectra" },
  },
  {
    id: "chesswiz", name: "ChessWiz", subtitle: "Smart Automated Chess Board & Interactive Chess Web Platform",
    type: "Group project", context: "1st-year Microcontroller-Based Applications Project", accent: "#b694ff",
    built: [
      "Chose ESP32 for WiFi and sensor-scanning coordination, Arduino for precise real-time stepper motor and electromagnet control, and Node.js with Socket.io and Stockfish AI for an AI-powered web interface synced with the physical board.",
      "Built move detection through a Hall sensor matrix and synchronised board state in real time with a React web app that supports online play.",
      "Programmed the ESP32 Hall sensor grid and move-detection logic, and designed the PCB layout and 3D models of the internal mechanism.",
    ],
    tech: [
      { name: "ESP32", icon: "esp32" },
      { name: "Arduino", icon: "arduino" },
      { name: "Embedded C++", icon: "cplusplus" },
      { name: "React", icon: "react" },
      { name: "Node.js", icon: "nodejs" },
      { name: "Socket.io", icon: "socketio", light: "white" },
      { name: "Stockfish AI", glyph: "♞" },
    ],
    links: { github: "https://github.com/Team-ZEUS-ChessWiz/ChessWiz" },
  },
  {
    id: "agrosense", name: "AgroSense", subtitle: "Agricultural Decision-Support Platform",
    type: "Hackathon", context: "Devthon 3.0 Hackathon · Semi-Finalist", accent: "#5ad7a1",
    built: [
      "Built a Spring Boot backend and React frontend that deliver weather-responsive crop recommendations, disease risk mitigation and real-time market transparency.",
      "Integrated the OpenWeatherMap API for hyperlocal data and Cloudinary for media storage.",
      "Developed personalised dashboards, crop risk analysis and an admin management panel on an Aiven-hosted MySQL database.",
    ],
    tech: [
      { name: "Java", icon: "java" },
      { name: "Spring Boot", icon: "spring" },
      { name: "React", icon: "react" },
      { name: "Vite", icon: "vitejs" },
      { name: "Tailwind CSS", icon: "tailwindcss" },
      { name: "MySQL", icon: "mysql" },
      { name: "Aiven", icon: "aiven" },
      { name: "JWT", icon: "jwt" },
      { name: "Cloudinary", icon: "cloudinary" },
      { name: "OpenWeatherMap", glyph: "☁︎" },
    ],
    links: { github: "https://github.com/Fourth-X-Born/agro-sense-AI-backend", live: "https://agrosense-web.netlify.app/" },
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
      { name: "AWS", icon: "amazonwebservices" },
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
  { id: "codesplash", result: "Champion", teamLead: false, event: "CodeSplash'26", organiser: "Computer Science Students' Association, University of Kelaniya", category: "Hackathon & Web Development", year: 2026, photos: [] },
  { id: "jpura", result: "Finalist", teamLead: true, event: "J'PuraXtreme 3.0", organiser: "IEEE Computer Society SBC, University of Sri Jayewardenepura", category: "Inter-University Coding Competition", year: 2026, photos: [] },
  { id: "coderally", result: "Finalist", teamLead: true, event: "CodeRally 7.0", organiser: "IEEE Computer Society SBC, Informatics Institute of Technology (IIT)", category: "Hackathon & Coding Competition", year: 2026, photos: [] },
  { id: "hackx", result: "Semi-Finalist", teamLead: true, event: "hackX 11.0", organiser: "Industrial Management Science Students' Association, University of Kelaniya", category: "Inter-University Startup Challenge", year: 2026, photos: [] },
  { id: "devthon", result: "Semi-Finalist", teamLead: false, event: "Devthon 3.0", organiser: "University of Moratuwa", category: "Web Development Competition", year: 2026, project: "agrosense", photos: [] },
  { id: "coderush", result: "Top 20", teamLead: false, event: "CodeRush", organiser: "INTECS, University of Moratuwa", category: "Hackathon & Coding Competition", year: 2024, photos: [] },
  { id: "genzipher", result: "Top 30", teamLead: false, event: "GenZipher 1.0", organiser: "University of Colombo School of Computing (UCSC)", category: "CTF & Development Hackathon", year: 2026, photos: [] },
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
