"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { competitions, projects, type Competition } from "@/data/profile";
import { useInView } from "@/hooks/useInView";
import { scrollToSection } from "@/lib/scroll";
import SectionHeader from "@/components/ui/SectionHeader";
import Lightbox from "@/components/ui/Lightbox";
import "./achievements.css";

type Open = (c: Competition, start?: number) => void;

type Tier = "gold" | "silver" | "bronze" | "steel";

const TIER: Record<Competition["result"], Tier> = {
  Champion: "gold",
  Finalist: "silver",
  "Semi-Finalist": "bronze",
  "Top 20": "steel",
  "Top 30": "steel",
  Participant: "steel",
};

const champions = competitions.filter((c) => TIER[c.result] === "gold");
const finals = competitions.filter((c) => TIER[c.result] === "silver");
const semis = competitions.filter((c) => TIER[c.result] === "bronze");
const ranked = competitions.filter((c) => c.result === "Top 20" || c.result === "Top 30");
const participated = competitions.filter((c) => c.result === "Participant");
const leads = competitions.filter((c) => c.teamLead).length;

const projectName = new Map(projects.map((p) => [p.id, p.name]));

function openProject(id: string) {
  window.dispatchEvent(new CustomEvent("portfolio:select-project", { detail: id }));
  scrollToSection("projects");
}

/**
 * Achievements as podium tiers: the championship on top in gold, then finals (silver),
 * semi-finals (bronze) and the other top placings. The rows get wider as they go down,
 * like a pyramid, and appear one after another.
 */
export default function Achievements() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, 0.15);
  const [viewing, setViewing] = useState<{ c: Competition; start: number } | null>(null); // whose photos are open
  const open = useCallback((c: Competition, start = 0) => setViewing({ c, start }), []);
  const close = useCallback(() => setViewing(null), []);

  return (
    <section id="achievements" className="aw" aria-labelledby="achievements-title">
      <SectionHeader
        id="achievements"
        title="Competitions & wins"
        sub={`${competitions.length} competitions so far: ${champions.length} championship, ${finals.length} finals, ${semis.length} semi-finals, and team lead in ${leads}.`}
      />

      <div className="aw-podium" ref={ref} data-in={inView}>
        {champions.map((c) => (
          <ChampionCard key={c.id} c={c} onOpen={open} />
        ))}

        <TierLabel text="finals" step={1} />
        <div className="aw-row" data-tier="silver" data-count={finals.length}>
          {finals.map((c, i) => (
            <AwardCard key={c.id} c={c} step={2 + i * 0.5} onOpen={open} />
          ))}
        </div>

        <TierLabel text="semi-finals" step={3} />
        <div className="aw-row" data-tier="bronze" data-count={semis.length}>
          {semis.map((c, i) => (
            <AwardCard key={c.id} c={c} step={4 + i * 0.5} onOpen={open} />
          ))}
        </div>

        <TierLabel text="top placings" step={5} />
        <div className="aw-row aw-row-small" data-tier="steel" data-count={ranked.length}>
          {ranked.map((c, i) => (
            <RankCard key={c.id} c={c} step={6 + i * 0.5} onOpen={open} />
          ))}
        </div>

        {participated.length > 0 && (
          <>
            <TierLabel text="participation" step={7} />
            <div className="aw-row aw-row-small" data-tier="steel" data-count={participated.length}>
              {participated.map((c, i) => (
                <RankCard key={c.id} c={c} step={8 + i * 0.5} onOpen={open} />
              ))}
            </div>
          </>
        )}
      </div>

      {viewing && (
        <Lightbox
          photos={viewing.c.photos}
          start={viewing.start}
          label={`Photos from ${viewing.c.event}`}
          onClose={close}
        />
      )}
    </section>
  );
}

/**
 * The card's photo: the first event photo (click → all photos, full screen),
 * or a "photo coming soon" slot while there are none yet.
 */
function PhotoSlot({ c, onOpen, sizes }: { c: Competition; onOpen: Open; sizes: string }) {
  const first = c.photos[0];

  if (!first) {
    return (
      <div className="aw-photo aw-photo-empty" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
          <circle cx="12" cy="13" r="3.4" />
        </svg>
        <span>photo coming soon</span>
      </div>
    );
  }

  const hasCert = c.photos.length > 1 && c.photos.some((p) => p.kind === "certificate");

  return (
    <button
      type="button"
      className="aw-photo"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(c, 0);
      }}
      aria-label={`View photos from ${c.event}`}
    >
      <Image src={first.src} alt={first.alt} fill sizes={sizes} unoptimized draggable={false} />
      <span className="aw-photo-zoom" aria-hidden="true">
        <svg viewBox="0 0 16 16">
          <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
        </svg>
        {hasCert ? "photo & cert" : c.photos.length > 1 ? `${c.photos.length} photos` : "view"}
      </span>
    </button>
  );
}

const step = (n: number) => ({ "--s": n }) as React.CSSProperties;

function TierLabel({ text, step: n }: { text: string; step: number }) {
  return (
    <p className="aw-label aw-up" style={step(n)} aria-hidden="true">
      <span />
      {text}
      <span />
    </p>
  );
}

function LeadBadge() {
  return (
    <span className="aw-lead">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.8 9.8 5.6l4.1.5-3 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1-3-2.9 4.1-.5L8 1.8Z" />
      </svg>
      Team lead
    </span>
  );
}

function CardActions({ c, onOpen }: { c: Competition; onOpen: Open }) {
  const certIndex = c.photos.findIndex((p) => p.kind === "certificate");
  if (!c.project && certIndex < 0) return null;

  return (
    <div className="aw-actions">
      {c.project && (
        <a
          className="aw-project"
          href="#projects"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openProject(c.project!);
          }}
        >
          Built {projectName.get(c.project) ?? c.project} →
        </a>
      )}
      {certIndex >= 0 && (
        <button
          type="button"
          className="aw-cert-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(c, certIndex);
          }}
          aria-label={`View certificate for ${c.event}`}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="6" r="3.6" />
            <path d="M5.8 9.2 4.8 14l3.2-1.5L11.2 14l-1-4.8" />
          </svg>
          View certificate
        </button>
      )}
    </div>
  );
}

function ChampionCard({ c, onOpen }: { c: Competition; onOpen: Open }) {
  const clickable = c.photos.length > 0;
  return (
    <article
      className="aw-champ aw-up"
      style={step(0)}
      data-tier="gold"
      data-clickable={clickable || undefined}
      onClick={clickable ? () => onOpen(c, 0) : undefined}
    >
      <span className="aw-shine" aria-hidden="true" />
      <div className="aw-trophy" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M7 4h10v4.5a5 5 0 0 1-10 0V4Z" />
          <path d="M7 6H4.5v1.2A3.3 3.3 0 0 0 7.6 10.5M17 6h2.5v1.2a3.3 3.3 0 0 1-3.1 3.3" />
          <path d="M12 13.5V17M8.5 20h7M9.5 17h5l.6 3H8.9l.6-3Z" />
        </svg>
      </div>
      <div className="aw-champ-text">
        <p className="aw-result">
          {c.result}
          {c.teamLead && <LeadBadge />}
        </p>
        <h3 className="aw-champ-event">{c.event}</h3>
        <p className="aw-org">{c.organiser}</p>
        <p className="aw-foot">
          {c.category} · {c.year}
        </p>
        <CardActions c={c} onOpen={onOpen} />
      </div>
      <div className="aw-champ-photo">
        <PhotoSlot c={c} onOpen={onOpen} sizes="(max-width: 760px) 90vw, 340px" />
      </div>
    </article>
  );
}

function AwardCard({ c, step: n, onOpen }: { c: Competition; step: number; onOpen: Open }) {
  const clickable = c.photos.length > 0;
  return (
    <article
      className="aw-card aw-up"
      style={step(n)}
      data-clickable={clickable || undefined}
      onClick={clickable ? () => onOpen(c, 0) : undefined}
    >
      <PhotoSlot c={c} onOpen={onOpen} sizes="(max-width: 760px) 90vw, 500px" />
      <div className="aw-card-top">
        <span className="aw-medal" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M8 2.5h3L13.4 8M16 2.5h-3L10.6 8" />
            <circle cx="12" cy="14.5" r="6" />
            <path d="M12 11.6v5.8" />
          </svg>
        </span>
        <p className="aw-result">{c.result}</p>
        {c.teamLead && <LeadBadge />}
      </div>
      <h3 className="aw-event">{c.event}</h3>
      <p className="aw-org">{c.organiser}</p>
      <p className="aw-foot">
        {c.category} · {c.year}
      </p>
      <CardActions c={c} onOpen={onOpen} />
    </article>
  );
}

function RankCard({ c, step: n, onOpen }: { c: Competition; step: number; onOpen: Open }) {
  const rank = c.result.replace(/\D/g, "");
  const clickable = c.photos.length > 0;
  return (
    <article
      className="aw-rank aw-up"
      style={step(n)}
      data-clickable={clickable || undefined}
      onClick={clickable ? () => onOpen(c, 0) : undefined}
    >
      <span className="aw-rank-n" aria-hidden="true">
        {rank ? (
          `#${rank}`
        ) : (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="9" r="5" />
            <path d="M9 13.5 7.5 21l4.5-2.2L16.5 21 15 13.5" />
          </svg>
        )}
      </span>
      <div className="aw-rank-text">
        <h3 className="aw-rank-event">
          {c.event} <span>· {c.year}</span>
        </h3>
        <p className="aw-rank-meta">
          {c.result} · {c.organiser}
        </p>
        <p className="aw-rank-cat">{c.category}</p>
      </div>
      {/* small cards have no room for a photo: a view button opens the photo/certificate instead */}
      {clickable && (
        <button
          type="button"
          className="aw-rank-cam"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(c, 0);
          }}
          aria-label={`View certificate from ${c.event}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
            <circle cx="12" cy="13" r="3.4" />
          </svg>
        </button>
      )}
    </article>
  );
}
