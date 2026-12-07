# Answering the client's 10 requirements — in the demo itself

The strategy: instead of writing a promise-list, make the demo already show most of the ten points working. Then the offer is just a price on something they can click.

## What gets built into the demo

1. **News & articles subpage** — `/uudised` route with a list of article cards (date, title, excerpt, tag) and per-article pages. Replaces their "PDF-only" workaround; PDFs can still be attached to an article. Content comes from a typed content file now, and moves to the CMS later without changing the layout.
2. **RU language** — the language switcher already shows RU; this activates it. Full Russian translation of every existing string plus the new pages. EE stays default, EN stays available.
3. **Privacy policy page** — `/privaatsuspoliitika`, GDPR-shaped (data collected, cookies/analytics, contact, rights), linked from the footer.
4. **SEO basics across all routes** — unique title/description/og tags per page, canonical URLs, `robots.txt`, `sitemap.xml`, JSON-LD Organization markup. Verified against the SEO checker.
5. **Admin/CMS preview page** — `/admin` mock showing exactly what they will be able to edit themselves: news, hot-deals banner, contacts, product texts, and file uploads (PDF certificates, images). Estonian labels. Non-functional demo, but it visually answers "access to the content management system" and "no hidden extra fees".
6. **Analytics preview page** — `/admin/analytics` mock with pageviews, sources, top pages and a "Christmas banner → contact" conversion example, so they see what Plausible-style analytics will give them.
7. **CVI foundation on the site** — the color tokens, typography scale, spacing and component styles already in `DesignRules.md` are cleaned up and presented as a live `/brand` style page (palette with hex codes, type scale, logo variants, button/card states). That page doubles as the first page of the brand book.

Items already covered and just called out in the offer: SSL (automatic), hosting, URL redirects for ~1 year, technical support.

## About Figma / CVI

Live Figma access needs the Lovable Desktop app plus Figma Desktop in Dev Mode — there is no cloud Figma connector, and the link is read-only anyway (it can read a Figma file, not create one). So the CVI will not be authored inside Figma automatically.

Practical route: generate the CVI here (palette, type scale, logo variants, usage rules, exported as a PDF brand book plus a `/brand` page on the site), and hand over the Figma file as a manual final step only if they insist on Figma delivery. If you want live Figma reading later, install the desktop app from https://lovable.dev/download and connect it under Settings → Connectors → Local MCP servers.

## Pricing (AI-era realistic, Eastern EU)

Presented as one offer with CVI as a separate line item:

| Line | Range |
|---|---|
| CVI: palette, fonts, logo variants, brand book PDF, live style page | 600 – 900 € |
| Website: all pages, news module, EE/RU, SEO, privacy policy, redirects | 1 600 – 2 200 € |
| Custom admin / CMS in Estonian (news, banners, contacts, files) | 500 – 800 € |
| **One-time total** | **2 700 – 3 900 €** |
| Hosting + analytics + support + updates | 60 – 90 € / month |

Notes for the pitch: no per-seat or plugin fees, no WordPress licence stack, source code belongs to them, and the monthly covers hosting, SSL, backups, Plausible analytics and small content help.

## Technical notes

- New routes: `uudised`, `uudised.$slug`, `privaatsuspoliitika`, `brand`, `admin`, `admin.analytics`.
- `src/content/content.ts` gains an `ru` dictionary; `BuiltLang` becomes `"et" | "en" | "ru"` and `builtLangs` in `src/lib/i18n.tsx` is extended, which automatically activates RU in the existing switcher.
- News data lives in a typed `src/content/news.ts` so it can be swapped for a Lovable Cloud table later without touching the UI.
- Admin and analytics pages are static mocks — no backend, no auth — clearly marked as demo in the UI. Scope note on making them real later: a custom admin means we own auth, roles, validation, file uploads, an audit trail and every dependency bump — realistically 5–8 days to build and a recurring maintenance tax, with the security surface (login, RLS, upload handling) sitting on us. **Recommendation: don't build a custom CMS — self-host Directus on the VPS.** It ships roles/permissions, media library, versioning, translations (EE/RU) and a REST/GraphQL API on day one, is maintained by a funded team, and the site keeps reading it as plain data, so the front end stays exactly as it is now. Our build work drops to ~2 days of schema + wiring. Analytics stays separate: self-hosted Plausible, embedded read-only for the client. The mock `/admin` and `/admin/analytics` pages stay in the demo purely to show what those two tools will look like to them.
- `public/robots.txt` and `public/sitemap.xml` added; canonical + og:url use `https://estplastdemo.lovable.app`.
