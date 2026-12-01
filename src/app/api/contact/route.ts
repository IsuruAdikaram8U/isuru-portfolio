import { contactSchema } from "@/lib/contactSchema";

/**
 * POST /api/contact: delivers messages to Isuru's inbox via Resend's REST API.
 *
 * Environment variables (.env.local / Vercel):
 *   RESEND_API_KEY=...
 *   CONTACT_TO_EMAIL=isadikaram2915@gmail.com
 *   CONTACT_FROM_EMAIL="Portfolio <onboarding@resend.dev>" (optional)
 */

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const LIMIT = 5;

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(ip)) {
    return Response.json(
      { ok: false, error: "Too many messages sent recently. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Please check the highlighted fields." },
      { status: 400 },
    );
  }

  const { name, email, message, website } = parsed.data;
  if (website) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Contact honeypot triggered; skipped Resend delivery.");
    }
    return Response.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    return Response.json(
      { ok: false, error: "Direct inbox isn't configured yet — please email me directly below." },
      { status: 503 },
    );
  }

  const from = process.env.CONTACT_FROM_EMAIL || "Isuru Portfolio <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}`,
        html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Resend error:", res.status, detail);
      return Response.json(
        { ok: false, error: "Couldn't deliver your message right now. Please try emailing me directly." },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch (err) {
    console.error("Resend request failed:", err);
    return Response.json(
      { ok: false, error: "Couldn't deliver your message right now. Please try emailing me directly." },
      { status: 502 },
    );
  }
}
