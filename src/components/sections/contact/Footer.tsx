import { profile } from "@/data/profile";
import { FacebookIcon, GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { HolidayFooterPill, HolidaySantaHat } from "@/components/shell/HolidaySpirit";

/** Minimal footer at the bottom of the page with direct contact and social links. */
export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-brand">
          <span className="ft-logo">
            <HolidaySantaHat />
            Isuru<span>.</span>
          </span>
          <p className="ft-note">Designed &amp; built by {profile.name}</p>
        </div>

        <HolidayFooterPill />

        <div className="ft-actions">
          <a className="ft-phone" href={profile.phoneHref} aria-label={`Call ${profile.phone}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
            </svg>
            <span>{profile.phone}</span>
          </a>
          <span className="ft-sep" aria-hidden="true" />
          <a className="ft-link" href={profile.links.github} target="_blank" rel="noopener" aria-label="GitHub">
            <GithubIcon />
          </a>
          <a className="ft-link" href={profile.links.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
            <LinkedinIcon />
          </a>
          <a className="ft-link" href={profile.links.facebook} target="_blank" rel="noopener" aria-label="Facebook">
            <FacebookIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
