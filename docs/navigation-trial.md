# Header navigation trial

The trial groups the desktop header into Products, Tools, Where to buy, Resources and Company, followed by a quote button. Sales team remains under Company; the retailer directory remains Where to buy. The desktop hamburger is hidden; mobile/tablet keeps it and adds a language/quote row.

## Immediate rollback

Set `HEADER_TRIAL_ENABLED` to `false` in `src/components/navigation-trial.ts`. The original header is retained in `SiteLayout.tsx`; this does not remove breadcrumbs or contextual product links. No public URL, authentication or sales/retailer content was changed.

## Wayfinding and contextual navigation

Shared `PageHero` renders `Wayfinding` before the hero, so public pages get translated breadcrumb and parent navigation consistently; personal seller cards keep their separate approved layout.

EPS product heroes link to the existing selected-product comparison and house calculator. Warmotech heroes link to the project Optimator. Finnfoam detail pages link to the source-backed EPS/XPS comparison article; no new XPS calculator or formula was introduced.

## Verification

- Four languages, eight representative pages, four viewport widths: 314, 390, 901 and 1280 px. Checked visible header controls stay inside the viewport and pages have no horizontal overflow.
- EPS comparison carries the selected board; Warmotech opens the editable project tool; parent navigation returns to Warmotech; quote CTA opens the contact form.
- 41 focused navigation, route-nesting, comparison-link and language-path tests passed; no runtime errors in flow verification.