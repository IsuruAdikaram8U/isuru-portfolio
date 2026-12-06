"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { hero, profile } from "@/data/profile";
import { contactSchema } from "@/lib/contactSchema";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import SectionHeader from "@/components/ui/SectionHeader";
import { FacebookIcon, GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import "./contact.css";

type Status = "idle" | "sending" | "sent" | "error";
type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

const CHEVRONS = Array.from({ length: 12 }, (_, i) => i);
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Contact: compact single-screen glass card with direct channels
 * and a mailbox-to-mailbox chevron delivery track.
 */
export default function Contact() {
  const cardRef = useRef<HTMLDivElement>(null);
  const inView = useInView(cardRef, 0.15);
  const reduce = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden spam trap
  const [errors, setErrors] = useState<FieldErrors>({});

  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const emailRef = useRef<HTMLSpanElement>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    const el = msgRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextH = Math.min(el.scrollHeight, 260);
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > 260 ? "auto" : "hidden";
  }, [message]);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const onEdit = (setter: (v: string) => void, field: keyof FieldErrors) => (value: string) => {
    setter(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status === "error") {
      setServerError(null);
      setStatus("idle");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending" || status === "sent") return;

    const parsed = contactSchema.safeParse({ name, email, message, website });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      setServerError(null);
      return;
    }

    setErrors({});
    setServerError(null);
    setStatus("sending");

    try {
      const [res] = await Promise.all([
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        }),
        wait(reduce ? 0 : 1050),
      ]);

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Couldn't deliver your message right now.");
      }

      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");

      // Return smoothly back to the normal Send state
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        setStatus("idle");
      }, 2600);
    } catch (err) {
      setStatus("error");
      setServerError(err instanceof Error ? err.message : "Couldn't deliver your message right now.");
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = emailRef.current;
      if (el) {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };

  const sending = status === "sending";
  const sent = status === "sent";
  const hasDraft = Boolean(name.trim() || email.trim() || message.trim());

  return (
    <section id="contact" className="ct" aria-labelledby="contact-title">
      <SectionHeader
        id="contact"
        title="Let's build something"
        sub="Open to software engineering internships and collaborations. Drop a note and I'll get back to you."
      />

      <div className="ct-wrap" ref={cardRef} data-in={inView}>
        <div className="ct-panel" data-status={status}>
          {/* Top strip: availability + social icons */}
          <div className="ct-panel-top">
            <span className="ct-avail">
              <span className="ct-dot" aria-hidden="true" />
              {hero.status}
            </span>

            <div className="ct-socials">
              <a className="ct-social" href={profile.phoneHref} aria-label={`Call ${profile.phone}`} title={profile.phone}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
                </svg>
              </a>
              <a className="ct-social" href={profile.links.github} target="_blank" rel="noopener" aria-label="GitHub">
                <GithubIcon />
              </a>
              <a className="ct-social" href={profile.links.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a className="ct-social" href={profile.links.facebook} target="_blank" rel="noopener" aria-label="Facebook">
                <FacebookIcon />
              </a>
            </div>
          </div>

          {/* Form */}
          <form className="ct-form" onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              name="contact_hp_x9"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute("readonly")}
              autoComplete="new-password"
              data-lpignore="true"
              data-1p-ignore="true"
              aria-hidden="true"
              className="ct-trap"
            />

            <div className="ct-row">
              <label className="ct-field">
                <span className="ct-label">Your name</span>
                <input
                  type="text"
                  name="name"
                  placeholder="Alex Perera"
                  value={name}
                  onChange={(e) => onEdit(setName, "name")(e.target.value)}
                  disabled={sending}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "ct-err-name" : undefined}
                />
                {errors.name && (
                  <span id="ct-err-name" className="ct-err" role="alert">
                    {errors.name}
                  </span>
                )}
              </label>

              <label className="ct-field">
                <span className="ct-label">Email address</span>
                <input
                  type="email"
                  name="email"
                  placeholder="alex@company.com"
                  value={email}
                  onChange={(e) => onEdit(setEmail, "email")(e.target.value)}
                  disabled={sending}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "ct-err-email" : undefined}
                />
                {errors.email && (
                  <span id="ct-err-email" className="ct-err" role="alert">
                    {errors.email}
                  </span>
                )}
              </label>
            </div>

            <label className="ct-field">
              <span className="ct-label">Message</span>
              <textarea
                ref={msgRef}
                name="message"
                rows={4}
                placeholder="Write your message..."
                value={message}
                onChange={(e) => onEdit(setMessage, "message")(e.target.value)}
                disabled={sending}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "ct-err-msg" : undefined}
              />
              {errors.message && (
                <span id="ct-err-msg" className="ct-err" role="alert">
                  {errors.message}
                </span>
              )}
            </label>

            {serverError && (
              <p className="ct-alert" role="alert">
                {serverError}
              </p>
            )}

            <div className="ct-submit-row">
              <button
                type="submit"
                className="ct-btn"
                data-state={status}
                disabled={sending || sent}
              >
                <span className="ct-btn-label">
                  {sending ? "Sending..." : sent ? "Message sent" : "Send message"}
                </span>
                <span className="ct-btn-icon" aria-hidden="true">
                  {sent ? (
                    <svg viewBox="0 0 16 16">
                      <path d="M3.2 8.4 6.5 11.6 12.8 4.8" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24">
                      <path d="M22 2 11 13" />
                      <path d="M22 2 15 22 11 13 2 9 22 2Z" />
                    </svg>
                  )}
                </span>
              </button>

              <div className="ct-email-box" data-highlight={status === "error"} data-copied={copied}>
                <span className="ct-email-val" ref={emailRef}>
                  {profile.email}
                </span>
                <button
                  type="button"
                  className="ct-copy"
                  data-copied={copied}
                  onClick={copyEmail}
                  aria-label="Copy email address"
                >
                  <span className="ct-copy-label">{copied ? "Copied ✓" : "Copy"}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Bottom track: Sending Mailbox --->>---> Receiving Mailbox */}
          <div className="ct-mail-track" data-status={status} data-draft={hasDraft} aria-live="polite">
            <div className="ct-box ct-box-out">
              <span className="ct-box-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" />
                  <path d="M4 13h4.5l1.5 2h4l1.5-2H20" />
                  <path d="M12 10V3m0 0-3 3m3-3 3 3" />
                </svg>
              </span>
              <span className="ct-box-label">Outbox</span>
            </div>

            <div className="ct-route">
              {/* Row of chevrons (>>) that animates smoothly left -> right ONLY when Send is clicked */}
              <div className="ct-chevrons" aria-hidden="true">
                {CHEVRONS.map((i) => (
                  <svg
                    key={i}
                    className="ct-chev"
                    style={{ "--i": i } as CSSProperties}
                    viewBox="0 0 10 16"
                  >
                    <path d="M2 2.5 8 8l-6 5.5" />
                  </svg>
                ))}
              </div>

              {(sent || status === "error") && (
                <span className="ct-route-caption">
                  {sent ? "Sent" : "Not sent"}
                </span>
              )}
            </div>

            <div className="ct-box ct-box-in">
              <span className="ct-box-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M4 12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v6a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18v-6Z" />
                  <path d="M4 13h4.5l1.5 2h4l1.5-2H20" />
                  <path className="ct-flag" d="M16 8V3.5h3.5" />
                </svg>
                <span className="ct-box-ring" />
              </span>
              <span className="ct-box-label">{profile.firstName}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
