"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { education, educationRoad, type EducationStop } from "@/data/profile";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import SectionHeader from "@/components/ui/SectionHeader";
import "./education.css";

/**
 * Education as a road. The newest stop (university, still going) is at the top,
 * school is further down, and the road begins at the bottom. A sign at the very
 * top shows where the road goes next. The centre line lights up as you scroll.
 */
export default function Education() {
  const mapRef = useRef<HTMLDivElement>(null);
  const roadElRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLSpanElement>(null);
  const holdRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  // Light the road from the top using GPU-composited translate3d + smooth rAF interpolation.
  // Avoids per-scroll clip-path/filter/top repaints and bridges coarse mobile touch scroll bursts.
  useEffect(() => {
    const mapEl = mapRef.current;
    const roadEl = roadElRef.current;
    const clipEl = clipRef.current;
    const holdEl = holdRef.current;
    const headEl = headRef.current;
    if (!mapEl || !roadEl || !clipEl || !holdEl || !headEl) return;

    let frame = 0;
    let visible = false;
    let initialized = false;
    let snapIfEdge = false;
    let current = 0;
    let lastTime = 0;
    let lastTop = Number.NaN;
    let lastHeight = 0;
    let lastMoveTime = 0;

    const apply = (progress: number, height: number) => {
      const y = progress * height;
      const shift = Math.max(0, height - y);
      const shiftStr = shift.toFixed(2);
      if (shift > 0.005) {
        clipEl.style.transform = `translate3d(0, -${shiftStr}px, 0)`;
        holdEl.style.transform = `translate3d(0, ${shiftStr}px, 0)`;
      } else {
        clipEl.style.transform = "translate3d(0, 0, 0)";
        holdEl.style.transform = "translate3d(0, 0, 0)";
      }
      headEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      headEl.style.opacity = Math.min(1, progress * 40).toFixed(3);
    };

    const tick = (now: number) => {
      frame = 0;
      const r = mapEl.getBoundingClientRect();
      const h = r.height;
      if (h <= 0) return;

      const reach = window.innerHeight * 0.6 - r.top;
      const target = Math.max(0, Math.min(1, reach / h));
      const moved = Number.isNaN(lastTop) || Math.abs(r.top - lastTop) > 0.25 || Math.abs(h - lastHeight) > 0.5;
      if (moved) {
        lastTop = r.top;
        lastHeight = h;
        lastMoveTime = now;
      }

      if (!initialized || reduced || (snapIfEdge && (target === 0 || target === 1))) {
        current = target;
        initialized = true;
      } else {
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
        const alpha = 1 - Math.exp(-dt * 20);
        current += (target - current) * alpha;
        if (Math.abs(target - current) < 0.0004) current = target;
      }
      snapIfEdge = false;

      lastTime = now;
      apply(current, h);

      // Keep tracking smoothly while converging or while momentum scroll is still moving
      const settling = Math.abs(target - current) >= 0.0004;
      const scrolling = visible && now - lastMoveTime < 140;
      if (settling || scrolling) {
        frame = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      lastMoveTime = performance.now();
      if (!frame) {
        lastTime = lastMoveTime;
        frame = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      if (visible || !initialized) wake();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? false;
        if (!visible && nextVisible) snapIfEdge = true;
        visible = nextVisible;
        roadEl.dataset.active = visible ? "true" : "false";
        if (visible) wake();
      },
      { rootMargin: "250px 0px" },
    );
    io.observe(mapEl);

    const ro = new ResizeObserver(() => {
      lastHeight = 0;
      wake();
    });
    ro.observe(mapEl);

    wake();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("resize", wake);
    };
  }, [reduced]);

  return (
    <section id="education" className="ed" aria-labelledby="education-title">
      <SectionHeader id="education" title="The road so far" sub="From school to university. The newest stop is at the top, and the road keeps going." />

      <div className="ed-map" ref={mapRef}>
        <div className="ed-road" ref={roadElRef} data-active="false" aria-hidden="true">
          <span className="ed-lane" />
          <span className="ed-lit-clip" ref={clipRef}>
            <span className="ed-lit-hold" ref={holdRef}>
              <span className="ed-lit" />
            </span>
          </span>
          <span className="ed-headlight" ref={headRef} />
        </div>

        <p className="ed-sign">
          <span className="ed-sign-tag">next stop</span>
          <span>{educationRoad.next}</span>
        </p>

        <ol className="ed-stops">
          {education.map((stop, i) => (
            <Stop key={stop.id} stop={stop} side={i % 2 === 0 ? "left" : "right"} />
          ))}
        </ol>

        <div className="ed-start">
          <span className="ed-start-dot" aria-hidden="true" />
          <span className="ed-sign-tag">start · {educationRoad.start.year}</span>
          <span className="ed-start-place">{educationRoad.start.place}</span>
          {educationRoad.start.highlight && (
            <span className="ed-start-badge">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 1.8 9.8 5.6l4.1.5-3 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1-3-2.9 4.1-.5L8 1.8Z" />
              </svg>
              {educationRoad.start.highlight}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

function Stop({ stop, side }: { stop: EducationStop; side: "left" | "right" }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, 0.35);

  return (
    <li ref={ref} className="ed-stop" data-side={side} data-in={inView} data-current={stop.current ?? false}>
      <article className="ed-card">
        <div className="ed-card-top">
          <span className="ed-logo">
            {/* unoptimized: serve the crest file as it is, so Next.js doesn't shrink or re-compress it */}
            <Image src={stop.logo.src} alt={stop.logo.alt} width={stop.logo.width} height={stop.logo.height} unoptimized />
          </span>
          <span className="ed-meta">
            <span className="ed-level">{stop.level}</span>
            <span className="ed-years">{stop.years}</span>
          </span>
          {stop.current && (
            <span className="ed-now">
              <span aria-hidden="true" />
              now
            </span>
          )}
        </div>

        <h3 className="ed-school">{stop.school}</h3>
        <p className="ed-qual">{stop.qualification}</p>
        {stop.status && (
          <p className="ed-status">
            <span aria-hidden="true">▸</span> {stop.status} <span className="ed-status-dim">· still learning</span>
          </p>
        )}

        <p className="ed-headline">
          <b>{stop.headline.value}</b>
          <span>{stop.headline.label}</span>
        </p>

        {stop.highlight && (
          <p className="ed-highlight">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 1.8 9.8 5.6l4.1.5-3 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1-3-2.9 4.1-.5L8 1.8Z" />
            </svg>
            {stop.highlight}
          </p>
        )}

        {stop.results.length > 0 && (
          <ul className="ed-chips">
            {stop.results.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}

        {stop.gpaPath && <GpaPath path={stop.gpaPath} show={inView} />}
      </article>

      <span className="ed-pin" aria-hidden="true">
        <StopIcon id={stop.id} />
      </span>

      <span className="ed-year" aria-hidden="true">
        {stop.year}
      </span>
    </li>
  );
}

/**
 * Semester GPAs as a straight little road: one checkpoint per semester.
 * Dean's List semesters are big glowing checkpoints with a star and a tag;
 * the semester that's still running is a dashed "?" at the end.
 */
function GpaPath({ path, show }: { path: NonNullable<EducationStop["gpaPath"]>; show: boolean }) {
  const n = path.length;
  const lastDone = path.reduce((acc, p, i) => (p.value !== null ? i : acc), 0);
  const col = 100 / n; // each checkpoint sits in the middle of its own column

  return (
    <div className="ed-gpa" data-show={show}>
      <p className="ed-gpa-title">
        <span>Semester GPA</span>
      </p>

      <div className="ed-gpa-road">
        {/* finished part of the road (solid), then the part still ahead (dashed) */}
        <span
          className="ed-gpa-done"
          aria-hidden="true"
          style={{ left: `${col / 2}%`, width: `${lastDone * col}%` }}
        />
        <span
          className="ed-gpa-ahead"
          aria-hidden="true"
          style={{ left: `${col / 2 + lastDone * col}%`, width: `${(n - 1 - lastDone) * col}%` }}
        />

        <ol className="ed-gpa-list" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {path.map((p, i) => {
          const open = p.value === null;
          return (
            <li
              key={p.term}
              className="ed-gpa-cp"
              data-dl={p.deansList ?? false}
              data-open={open}
              style={{ "--i": i } as React.CSSProperties}
            >
              <b className="ed-gpa-val">{open ? "?" : p.value?.toFixed(2)}</b>
              <span className="ed-gpa-node" aria-hidden="true">
                {p.deansList && (
                  <svg viewBox="0 0 16 16">
                    <path d="M8 1.8 9.8 5.6l4.1.5-3 2.9.8 4.1L8 11.1l-3.7 2 .8-4.1-3-2.9 4.1-.5L8 1.8Z" />
                  </svg>
                )}
              </span>
              <span className="ed-gpa-term">
                {p.term}
                {open && " · now"}
              </span>
              {p.deansList && <span className="ed-gpa-tag">Dean&apos;s List</span>}
              {open && <span className="sr-only">in progress</span>}
            </li>
          );
        })}
        </ol>
      </div>
    </div>
  );
}

/** graduation cap (university), flask (A/L science), open book (O/L) */
function StopIcon({ id }: { id: EducationStop["id"] }) {
  return (
    <svg viewBox="0 0 24 24">
      {id === "uni" && (
        <>
          <path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9Z" />
          <path d="M6.5 11v4.5c1.6 1.6 3.4 2.3 5.5 2.3s3.9-.7 5.5-2.3V11" />
          <path d="M21.5 9v5" />
        </>
      )}
      {id === "al" && (
        <>
          <path d="M9.5 3.5h5M10.5 3.5v5.2L5.2 18a1.8 1.8 0 0 0 1.6 2.6h10.4a1.8 1.8 0 0 0 1.6-2.6l-5.3-9.3V3.5" />
          <path d="M7.6 14.5h8.8" />
        </>
      )}
      {id === "ol" && (
        <>
          <path d="M12 6.5C10.2 5.2 7.7 4.5 3.5 4.5v13c4.2 0 6.7.7 8.5 2 1.8-1.3 4.3-2 8.5-2v-13c-4.2 0-6.7.7-8.5 2Z" />
          <path d="M12 6.5v13" />
        </>
      )}
    </svg>
  );
}
