"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hero, profile } from "@/data/profile";
import { contactSchema } from "@/lib/contactSchema";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import SectionHeader from "@/components/ui/SectionHeader";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import "./contact.css";

type Status = "idle" | "sending" | "sent" | "error";
type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

// Wide gentle arc spanning full width (0 -> 600) between the left and right mailboxes
const ARC_W = 600;
const ARC_H = 44;
const ARC_PATH = "M 4 32 Q 300 4 596 32";

/**
 * Contact: compact single-screen glass card with direct channels,
 * paper-plane send button, and a mailbox-to-mailbox dashed delivery track.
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
  const trackRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGPathElement>(null);
  const envRef = useRef<HTMLSpanElement>(null);
  const resetTimer = useRef<number | null>(null);
  const rafRef = useRef<number>(0);

  const setProgress = useCallback((t: number | null) => {
    const track = trackRef.current;
    const env = envRef.current;
    const path = arcRef.current;
    if (!track || !env || !path) return;

    if (t === null) {
      track.style.setProperty("--p", "0");
      env.style.opacity = "0";
      return;
    }

    const clamped = Math.max(0, Math.min(1, t));
    track.style.setProperty("--p", clamped.toFixed(4));

    const len = path.getTotalLength();
    const pt = path.getPointAtLength(clamped * len);
    const tilt = (0.5 - clamped) * -14;
    env.style.left = `${((pt.x / ARC_W) * 100).toFixed(2)}%`;
    env.style.top = `${((pt.y / ARC_H) * 100).toFixed(2)}%`;
    env.style.transform = `translate(-50%, -50%) rotate(${tilt.toFixed(1)}deg)`;
    env.style.opacity = "1";
  }, []);

  const flyEnvelope = useCallback(
    (durationMs: number) =>
      new Promise<void>((resolve) => {
        if (reduce || durationMs <= 0) {
          setProgress(1);
          if (envRef.current) envRef.current.style.opacity = "0";
          resolve();
          return;
        }
        cancelAnimationFrame(rafRef.current);
        const start = performance.now();
        const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

        const step = (now: number) => {
          const raw = Math.min(1, (now - start) / durationMs);
          setProgress(ease(raw));
          if (raw < 1) {
            rafRef.current = requestAnimationFrame(step);
          } else {
            // Keep the lit path at 100% while hiding the envelope into the inbox
            if (envRef.current) envRef.current.style.opacity = "0";
            resolve();
          }
        };
        rafRef.current = requestAnimationFrame(step);
      }),
    [reduce, setProgress],
  );

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const onEdit = (setter: (v: string) => void, field: keyof FieldErrors) => (value: string) => {
    setter(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (status === "error") {
      setServerError(null);
      setStatus("idle");
      setProgress(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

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
        flyEnvelope(reduce ? 0 : 1000),
      ]);

      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Couldn't deliver your message right now.");
      }

      setProgress(1);
      if (envRef.current) envRef.current.style.opacity = "0";
      setStatus("sent");
      setName("");
      setEmail("");
      setMessage("");

      // Return smoothly back to the normal Send state
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => {
        setStatus("idle");
        setProgress(null);
      }, 2600);
    } catch (err) {
      cancelAnimationFrame(rafRef.current);
      setProgress(null);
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
              <a className="ct-social" href={profile.links.github} target="_blank" rel="noopener" aria-label="GitHub">
                <GithubIcon />
              </a>
              <a className="ct-social" href={profile.links.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
            </div>
          </div>

          {/* Form */}
          <form className="ct-form" onSubmit={handleSubmit} noValidate>
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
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
                name="message"
                rows={3}
                placeholder="Tell me about the role, project, or idea…"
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
              <button type="submit" className="ct-btn" data-state={status} disabled={sending}>
                <span className="ct-btn-label">{sending ? "Sending…" : sent ? "Sent ✓" : "Send message"}</span>
                {!sending && !sent && (
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 8h10m0 0L9 4m4 4-4 4" />
                  </svg>
                )}
              </button>

              <div className="ct-email-box" data-highlight={status === "error"}>
                <span className="ct-email-val" ref={emailRef}>
                  {profile.email}
                </span>
                <button type="button" className="ct-copy" onClick={copyEmail} aria-label="Copy email address">
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
            </div>
          </form>

          {/* Bottom track: Sending Mailbox ---✉---> Receiving Mailbox */}
          <div ref={trackRef} className="ct-mail-track" data-status={status} data-draft={hasDraft} aria-live="polite">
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
              <svg className="ct-route-svg" viewBox={`0 0 ${ARC_W} ${ARC_H}`} preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="ct-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--accent)" />
                    <stop offset="55%" stopColor="var(--violet)" />
                    <stop offset="100%" stopColor="var(--ok)" />
                  </linearGradient>
                </defs>
                <path className="ct-arc-dash" d={ARC_PATH} vectorEffect="non-scaling-stroke" />
                <path className="ct-arc-glow" d={ARC_PATH} vectorEffect="non-scaling-stroke" />
                <path ref={arcRef} className="ct-arc-lit" d={ARC_PATH} vectorEffect="non-scaling-stroke" />
              </svg>

              <span ref={envRef} className="ct-envelope" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </span>

              <span className="ct-route-caption">
                {sending ? "Delivering…" : sent ? "Delivered ✓" : status === "error" ? "Not sent" : "Ready"}
              </span>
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
