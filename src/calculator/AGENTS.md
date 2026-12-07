# Calculator module

- Quick (/kalkulaator) and building (/kalkulaator/hoone) calculators are separate pages over the same `EnvelopeCalculator` (`lockMode`), so they share server rules; the quick page hands its choices over as search params via the injected `onOpenDetail`.
- The building page has one EPS picker (wall layers feed the house heat-loss block) and one result document (`ProjectReport`: technical summary → BOM with user prices → VAT from `pricing.ts`); Warmotech openings leave through the injected `onOpenWarmotech` hand-off.
- The board comparison is an optional `Calculator.boards` callback (hidden when the host does not supply it), so the standalone app keeps working until it wires `/api/public/v1/envelope` mode "boards".
- Packs and sheets follow each product's declared packaging in `data.ts` (`sheetM2`, `packs` per thickness, `packM3` fallback), copied from `src/content/data/estplast-eps.md`, because board sizes and boards per pack differ by product; the quick view only offers thicknesses a product is declared in.
- The building page UI is translated via `makeTx` with a `lang` prop (ET/EN/RU/LV); the report HTML and sales enquiry summary stay Estonian because staff read them.
- Layout alternatives are noindex mockup routes (e.g. /kalkulaator/hoone-v2) over the same server calculation, so the live layout stays until the user picks one.
