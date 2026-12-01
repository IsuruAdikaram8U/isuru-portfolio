"use client";

import { profile } from "@/data/profile";
import { useOS } from "@/store/useOS";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";

/** Minimal footer at the bottom of the page with social links and Replay intro. */
export default function Footer() {
  const replayIntro = useOS((s) => s.replayIntro);

  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-brand">
          <span className="ft-logo">
            Isuru<span>.</span>
          </span>
          <p className="ft-note">Designed &amp; built by {profile.name}</p>
        </div>

        <div className="ft-actions">
          <button
            type="button"
            className="ft-replay"
            onClick={() => {
              window.scrollTo(0, 0);
              replayIntro();
            }}
          >
            ↺ Replay intro
          </button>
          <a className="ft-link" href={profile.links.github} target="_blank" rel="noopener" aria-label="GitHub">
            <GithubIcon />
          </a>
          <a className="ft-link" href={profile.links.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
            <LinkedinIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
