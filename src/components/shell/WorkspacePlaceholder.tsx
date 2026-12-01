"use client";

import { SECTIONS } from "@/data/site";

/**
 * TEMPORARY. One empty block per section that isn't built yet, so the nav bar has
 * something to scroll to. Each block is replaced by the real section as we build them.
 */
const BUILT = new Set(["home", "education", "skills", "projects", "achievements", "certifications", "beyond", "contact"]);

export default function WorkspacePlaceholder() {
  const todo = SECTIONS.map((s, i) => ({ ...s, n: i + 1 })).filter((s) => !BUILT.has(s.id));

  return (
    <>
      {todo.map((s) => (
        <section key={s.id} id={s.id} className="px-6 border-t border-line grid place-items-center min-h-[80vh]">
          <div className="grid gap-3 text-center">
            <p className="font-mono text-xs text-faint">
              {String(s.n).padStart(2, "0")} / {s.id}
            </p>
            <h2 className="font-display text-5xl font-extrabold tracking-tight">{s.label}</h2>
            <p className="text-muted">Coming soon.</p>
          </div>
        </section>
      ))}
    </>
  );
}
