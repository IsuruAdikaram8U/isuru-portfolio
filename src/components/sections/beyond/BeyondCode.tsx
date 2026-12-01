"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { beyondInterests, beyondRoles, type BeyondInterest, type BeyondRole } from "@/data/profile";
import { useInView } from "@/hooks/useInView";
import SectionHeader from "@/components/ui/SectionHeader";
import Lightbox from "@/components/ui/Lightbox";
import "./beyond.css";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Beyond Code: asymmetric 12-column bento showcase for campus roles & volunteering,
 * followed by a 4-card bold-bordered strip of personal interests outside lectures.
 */
export default function BeyondCode() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, 0.1);
  const [viewing, setViewing] = useState<BeyondRole | null>(null);
  const close = useCallback(() => setViewing(null), []);

  return (
    <section id="beyond" className="bc" aria-labelledby="beyond-title">
      <SectionHeader
        id="beyond"
        title="Beyond the code"
        sub="Research labs, disaster relief, campus leadership, and what keeps me moving outside lectures."
      />

      <div ref={wrapRef} className="bc-wrap" data-in={inView}>
        <div className="bc-bento">
          {beyondRoles.map((role, i) => {
            // Alternating magazine rhythm: Row 1 = 7 + 5, Row 2 = 5 + 7
            const wide = i % 3 === 0;
            return <RoleCard key={role.id} role={role} index={i} wide={wide} onOpen={setViewing} />;
          })}
        </div>

        <p className="bc-divider bc-up" style={{ "--s": beyondRoles.length } as React.CSSProperties} aria-hidden="true">
          <span />
          off the clock
          <span />
        </p>

        <div className="bc-interests">
          {beyondInterests.map((item, i) => (
            <InterestCard key={item.id} item={item} step={beyondRoles.length + 1 + i * 0.4} />
          ))}
        </div>
      </div>

      {viewing && viewing.photos.length > 0 && (
        <Lightbox photos={viewing.photos} label={`Photos from ${viewing.org}`} onClose={close} />
      )}
    </section>
  );
}

function RoleCard({
  role,
  index,
  wide,
  onOpen,
}: {
  role: BeyondRole;
  index: number;
  wide: boolean;
  onOpen: (r: BeyondRole) => void;
}) {
  const firstPhoto = role.photos[0];
  const style = {
    "--tint": role.accent,
    "--s": index,
  } as React.CSSProperties;

  return (
    <article className="bc-card bc-up" style={style} data-wide={wide}>
      <span className="bc-num" aria-hidden="true">
        {pad(index + 1)}
      </span>

      <div className="bc-card-inner" data-has-photo={Boolean(firstPhoto)}>
        <div className="bc-card-copy">
          <div className="bc-top">
            <span className="bc-cat">
              <RoleIcon category={role.category} />
              {role.category}
            </span>
            <span className="bc-period">{role.period}</span>
          </div>

          <h3 className="bc-role">{role.role}</h3>
          <p className="bc-org">
            {role.org}
            {role.location && <span className="bc-loc"> · {role.location}</span>}
          </p>

          <p className="bc-summary">{role.summary}</p>

          <div className="bc-foot">
            <ul className="bc-chips" aria-label="Highlights">
              {role.highlights.map((tag) => (
                <li key={tag} className="bc-chip">
                  {tag}
                </li>
              ))}
            </ul>

            {role.photos.length > 0 && (
              <button
                type="button"
                className="bc-photo-btn"
                onClick={() => onOpen(role)}
                aria-label={`View photos from ${role.org}`}
              >
                {role.photos.length > 1 ? `${role.photos.length} photos` : "View photo"} ↗
              </button>
            )}
          </div>
        </div>

        {firstPhoto && (
          <button
            type="button"
            className="bc-thumb"
            onClick={() => onOpen(role)}
            aria-label={`Open photo from ${role.org}`}
          >
            <Image src={firstPhoto.src} alt={firstPhoto.alt} fill sizes="(max-width: 900px) 90vw, 280px" />
          </button>
        )}
      </div>
    </article>
  );
}

function InterestCard({ item, step }: { item: BeyondInterest; step: number }) {
  return (
    <article className="bc-interest bc-up" style={{ "--s": step } as React.CSSProperties}>
      <span className="bc-interest-icon" aria-hidden="true">
        <InterestIcon kind={item.icon} />
      </span>
      <h3 className="bc-interest-title">{item.title}</h3>
      <p className="bc-interest-note">{item.note}</p>
    </article>
  );
}

function RoleIcon({ category }: { category: BeyondRole["category"] }) {
  switch (category) {
    case "Research Lab":
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 2.5h4M7 2.5v3.8L3.8 12a1.2 1.2 0 0 0 1 1.8h6.4a1.2 1.2 0 0 0 1-1.8L9 6.3V2.5" />
        </svg>
      );
    case "Volunteering":
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 13.5s-5-3.2-5-6.7A2.8 2.8 0 0 1 8 4.9a2.8 2.8 0 0 1 5 1.9c0 3.5-5 6.7-5 6.7Z" />
        </svg>
      );
    case "Leadership":
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 2 9.8 5.8l4.2.5-3 2.9.8 4.1L8 11.3l-3.8 2 .8-4.1-3-2.9 4.2-.5L8 2Z" />
        </svg>
      );
    case "Exhibition":
    default:
      return (
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2.2" y="3" width="11.6" height="8" rx="1.6" />
          <path d="M5.5 13.5h5M8 11v2.5" />
        </svg>
      );
  }
}

function InterestIcon({ kind }: { kind: BeyondInterest["icon"] }) {
  switch (kind) {
    case "music":
      return (
        <svg viewBox="0 0 24 24">
          <path d="M9 18V6.5l10-2V16" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      );
    case "athletics":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="14.5" cy="5.5" r="2" />
          <path d="M7 19.5 10.5 14l2.5 2 2-4.5-3.2-1.8-3 2.3M14.5 11.5l3.5 1M12.5 16l2.5 4" />
        </svg>
      );
    case "community":
      return (
        <svg viewBox="0 0 24 24">
          <circle cx="9" cy="8.5" r="2.8" />
          <circle cx="16.5" cy="9.5" r="2.2" />
          <path d="M3.8 18.5a5.2 5.2 0 0 1 10.4 0M14.5 18.5a4 4 0 0 1 5.7-3.4" />
        </svg>
      );
    case "camera":
    default:
      return (
        <svg viewBox="0 0 24 24">
          <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-9Z" />
          <circle cx="12" cy="13" r="3.4" />
        </svg>
      );
  }
}
