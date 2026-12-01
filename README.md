# Isuru Adikaram — Developer Portfolio

Personal portfolio of **Isuru Adikaram**, 3rd-year B.Sc. (Hons) in Information Technology undergraduate at the University of Moratuwa, focused on Full-Stack & Backend Software Engineering.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling & Motion:** Tailwind CSS v4, Lenis smooth scrolling, custom Light/Dark theme
- **State & Validation:** Zustand, Zod
- **Email Delivery:** Resend API (`/api/contact`)

## Features

- Binary-matrix animated intro screen with floating tech stack icons
- Interactive Education GPA road, orbital Skills hub, and stacked Projects deck with full-screen UI previews
- Competitions podium, filterable Certifications carousel with view-only modal, and curved 3D Beyond Academics gallery
- Rate-limited, Zod-validated Contact form with Resend API integration and honeypot protection
- Media download & hotlink protection via Next.js Proxy (while keeping CV downloads enabled)

## Local Development

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Configure these in `.env.local` (for local testing) and in your hosting dashboard (e.g. Vercel):

| Variable | Required | Description |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Resend API key for contact form delivery |
| `CONTACT_TO_EMAIL` | Yes | Recipient inbox email address |
| `CONTACT_FROM_EMAIL` | No | Optional verified sender address |
