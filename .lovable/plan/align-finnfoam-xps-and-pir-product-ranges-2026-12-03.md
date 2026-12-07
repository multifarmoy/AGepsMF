# Align Finnfoam XPS and PIR product ranges

- Rebuild the PIR overview with the same compact spacing, typography, three-column cards and guides/documents sizing already used on XPS.
- Give both ranges the same card action order and visual treatment: outlined **Read more**, primary **Ask for price**, then **DoP** where available; retain the existing XPS manufacturer-product link without making the rows inconsistent.
- Add genuine product photographs downloaded from Finnfoam’s official Finnish product pages, mapped by product family so variants never borrow an unrelated facing or edge type.
- Keep all technical values and routes unchanged; localize new image alternative text in ET/EN/RU/LV.
- Verify desktop and mobile cards, image rendering and button destinations in the preview, then check the build and relevant tests.

## Technical notes

- Store downloaded media through Lovable Assets and reference `.asset.json` pointers.
- Reuse one shared card-action component where it removes the XPS/PIR styling drift.
- Do not change product specifications, declarations, quote behavior, header, footer or menus.
