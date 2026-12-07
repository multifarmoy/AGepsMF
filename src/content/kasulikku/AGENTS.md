# Kasulikku guides

- Re-typeset manufacturer PDFs show only technical drawings as cropped images (under `public/images/kasulikku/<product>/`) and link photos to the original PDF page, so every translation carries the same image list and pages stay light.
- A line that is entirely `**bold**` becomes a heading when compiled; keep closing punctuation outside the bold for emphasised sentences.
- Guides deep-link calculators through validated search params (`/vordlus?b=slug:mm,…`, `/kalkulaator?mode&wall&material&windows&target`); guide links bypass the router, so translations hard-code their language prefix.
- Staff text edits live in `content_overrides` (public read, sales write) and are compiled with `compileGuide(…, { safe: true })`; these files stay the original, so revert = delete the row.
