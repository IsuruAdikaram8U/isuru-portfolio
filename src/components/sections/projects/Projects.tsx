"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects, type Project } from "@/data/profile";
import { useSwipe } from "@/hooks/useSwipe";
import { GithubIcon } from "@/components/ui/SocialIcons";
import Lightbox from "@/components/ui/Lightbox";
import SectionHeader from "@/components/ui/SectionHeader";
import "./projects.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** how many projects the list shows at once; the rest scroll into view as you go */
const VISIBLE = 5;

/**
 * Projects as a deck: one card at a time. The list on the left shows a window of
 * 5 projects and slides to keep the chosen one in view; ‹ / ›, the ← → keys and a
 * swipe all change the card. The list, the card and the arrows fit on one screen.
 */
export default function Projects() {
  const total = projects.length;
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<-1 | 0 | 1>(0);
  const [first, setFirst] = useState(0); // first project shown in the list window
  const [preview, setPreview] = useState<{ src: string; alt: string; name: string } | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const preloadedAllRef = useRef(false);
  const current = projects[index];

  // on small screens the list is a sideways row of chips: keep the chosen chip in view
  useEffect(() => {
    const list = listRef.current;
    const tab = list?.children[index] as HTMLElement | undefined;
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: tab.offsetLeft - list.clientWidth / 2 + tab.offsetWidth / 2, behavior: "smooth" });
  }, [index]);

  // Preload & decode adjacent project screenshots immediately so swipes never stall waiting on network/decode
  useEffect(() => {
    const neighbors = [
      projects[(index + 1) % total],
      projects[(index - 1 + total) % total],
    ];
    for (const p of neighbors) {
      if (!p?.image) continue;
      const img = new window.Image();
      img.src = p.image.src;
      img.decode?.().catch(() => undefined);
    }
  }, [index, total]);

  // Warm the remaining lightweight WebP screenshots once the user scrolls near Projects
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || preloadedAllRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || preloadedAllRef.current) return;
        preloadedAllRef.current = true;
        for (const p of projects) {
          if (!p.image) continue;
          const img = new window.Image();
          img.src = p.image.src;
        }
        io.disconnect();
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // allow other sections (e.g. Achievements "Built TrustLens LK →") to jump directly to a specific project card
  useEffect(() => {
    const onSelect = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const target = projects.findIndex((p) => p.id === id);
      if (target < 0) return;
      setDir(0);
      setIndex(target);
      const maxFirst = Math.max(0, total - VISIBLE);
      setFirst(Math.max(0, Math.min(maxFirst, target - Math.floor(VISIBLE / 2))));
    };
    window.addEventListener("portfolio:select-project", onSelect);
    return () => window.removeEventListener("portfolio:select-project", onSelect);
  }, [total]);

  const go = (target: number, stepDir?: -1 | 0 | 1) => {
    const i = ((target % total) + total) % total;
    if (i === index) return;
    setDir(stepDir ?? (target > index ? 1 : -1));
    setIndex(i);
    // keep the chosen project centered inside the visible window when possible
    const maxFirst = Math.max(0, total - VISIBLE);
    setFirst(Math.max(0, Math.min(maxFirst, i - Math.floor(VISIBLE / 2))));
  };

  const deckSwipe = useSwipe({
    onSwipeLeft: () => go(index + 1, 1),
    onSwipeRight: () => go(index - 1, -1),
  });

  const hiddenAbove = first;
  const hiddenBelow = Math.max(0, total - first - VISIBLE);

  return (
    <section ref={sectionRef} id="projects" className="pj" aria-labelledby="projects-title">
      <SectionHeader
        id="projects"
        title="Things I've built"
        sub="From enterprise microservices and cybersecurity to a chess board that moves its own pieces."
      />

      <div
        className="pj-deck"
        onKeyDown={(e) => {
          if (preview) return;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") go(index + 1);
          else if (e.key === "ArrowLeft" || e.key === "ArrowUp") go(index - 1);
          else return;
          e.preventDefault();
        }}
      >
        {/* ---------- left: list window + arrows ---------- */}
        <div className="pj-side-nav">
          <div
            className="pj-window"
            data-above={hiddenAbove > 0}
            data-below={hiddenBelow > 0}
            style={{ "--rows": Math.min(VISIBLE, total) } as React.CSSProperties}
          >
            <div
              ref={listRef}
              className="pj-index"
              role="tablist"
              aria-label="Projects"
              aria-orientation="vertical"
              style={{ "--first": first } as React.CSSProperties}
            >
              {projects.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  id={`pj-tab-${p.id}`}
                  aria-selected={i === index}
                  aria-controls="pj-panel"
                  tabIndex={i === index ? 0 : -1}
                  className="pj-tab"
                  style={{ "--tint": p.accent } as React.CSSProperties}
                  onClick={() => go(i)}
                >
                  <span className="pj-tab-n">{pad(i + 1)}</span>
                  <span className="pj-tab-name">{p.name}</span>
                  <span className="pj-tab-type">{p.type}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pj-nav">
            <button type="button" className="pj-arrow" onClick={() => go(index - 1)} aria-label="Previous project">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10 3 5 8l5 5" />
              </svg>
            </button>
            <p className="pj-count" aria-live="polite">
              <b>{pad(index + 1)}</b> / {pad(total)}
            </p>
            <button type="button" className="pj-arrow" onClick={() => go(index + 1)} aria-label="Next project">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
          </div>
        </div>

        {/* ---------- right: the card, with two cards peeking out underneath ---------- */}
        <div
          className="pj-pile"
          style={{ "--tint": current.accent, touchAction: "pan-y" } as React.CSSProperties}
          {...deckSwipe}
        >
          {/* key = project id: a new card mounts (and animates in) each time */}
          <ProjectCard
            key={current.id}
            project={current}
            dir={dir}
            onPreview={(img) => setPreview({ src: img.src, alt: img.alt, name: current.name })}
          />
        </div>
      </div>

      {preview && (
        <Lightbox
          photos={[{ src: preview.src, alt: preview.alt }]}
          label={`${preview.name} UI screenshot`}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}

function ProjectCard({
  project: p,
  dir,
  onPreview,
}: {
  project: Project;
  dir: -1 | 0 | 1;
  onPreview: (img: NonNullable<Project["image"]>) => void;
}) {
  const isFuture = p.type === "Future project" || p.status === "Future idea" || p.status === "Upcoming";
  const repoUrl = p.links.github ?? p.links.githubFrontend ?? p.links.githubBackend;
  const hasLinks = Boolean(p.links.github || p.links.githubFrontend || p.links.githubBackend || p.links.live);
  const host = p.links.live
    ? new URL(p.links.live).host
    : repoUrl
      ? repoUrl.replace("https://", "")
      : isFuture
        ? `${p.id} · future project`
        : p.id === "portfolio"
          ? "isuru-portfolio · you are here"
          : p.id;

  return (
    <article id="pj-panel" role="tabpanel" aria-labelledby={`pj-tab-${p.id}`} className="pj-card" data-dir={dir}>
      {/* left: screenshot, technologies, links */}
      <div className="pj-media">
        <div className="pj-shot">
          <div className="pj-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <p>{host}</p>
          </div>
          {p.image ? (
            <button
              type="button"
              className="pj-view pj-view-shot"
              style={p.image.bg ? { background: p.image.bg } : undefined}
              onClick={() => onPreview(p.image!)}
              aria-label={`Inspect ${p.name} UI screenshot`}
            >
              <Image
                src={p.image.src}
                alt={p.image.alt}
                fill
                sizes="(max-width: 900px) 92vw, 480px"
                style={{
                  objectFit: p.image.fit ?? "cover",
                  objectPosition: p.image.position ?? "top center",
                }}
                decoding="async"
                unoptimized
                draggable={false}
              />
              <span className="pj-zoom" aria-hidden="true">
                <svg viewBox="0 0 16 16">
                  <path d="M9.5 2.5h4v4M13.5 2.5 8.5 7.5M6.5 13.5h-4v-4M2.5 13.5l5-5" />
                </svg>
                view
              </span>
            </button>
          ) : (
            <div className="pj-view">
              <div className="pj-ph" data-future={isFuture || undefined} aria-hidden="true">
                {isFuture && <span className="pj-ph-tag">Future Project Idea</span>}
                <b>{p.name}</b>
                <span>{isFuture ? "concept & blueprint · planned next build" : "screenshot coming soon"}</span>
              </div>
            </div>
          )}
        </div>

        <ul className="pj-tech" aria-label="Built with">
          {p.tech.map((t) => (
            <li key={t.name}>
              {t.icon ? (
                <Image src={`/tech/${t.icon}.svg`} alt="" width={15} height={15} data-light={t.light} unoptimized />
              ) : (
                <span className="pj-glyph" aria-hidden="true">
                  {t.glyph}
                </span>
              )}
              {t.name}
            </li>
          ))}
        </ul>

        {hasLinks && (
          <div className="pj-links">
            {p.links.github && (
              <a className="pj-btn" href={p.links.github} target="_blank" rel="noopener">
                <GithubIcon />
                GitHub
              </a>
            )}
            {p.links.githubFrontend && (
              <a className="pj-btn" href={p.links.githubFrontend} target="_blank" rel="noopener">
                <GithubIcon />
                Frontend
              </a>
            )}
            {p.links.githubBackend && (
              <a className="pj-btn" href={p.links.githubBackend} target="_blank" rel="noopener">
                <GithubIcon />
                Backend
              </a>
            )}
            {p.links.live && (
              <a className="pj-btn pj-btn-live" href={p.links.live} target="_blank" rel="noopener">
                Live site
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M5 11 11 5M6 5h5v5" />
                </svg>
              </a>
            )}
          </div>
        )}
      </div>

      {/* right: what it is and what Isuru built */}
      <div className="pj-body">
        <p className="pj-meta">
          <span className="pj-type" data-future={isFuture || undefined}>
            {p.type}
          </span>
          {p.status && (
            <span className="pj-status" data-kind={isFuture ? "upcoming" : "active"}>
              <i aria-hidden="true" />
              {p.status}
            </span>
          )}
        </p>

        <h3 className="pj-name">{p.name}</h3>
        <p className="pj-sub">{p.subtitle}</p>
        <p className="pj-context">{p.context}</p>

        {isFuture && <p className="pj-plan-label">Planned Concept &amp; Architecture</p>}

        <ul className="pj-built" data-future={isFuture || undefined}>
          {p.built.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
