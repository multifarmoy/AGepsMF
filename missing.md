# Legacy `estplast.ee` Asset References (`wp-content` & `pdf`)

These files still reference URLs on the legacy WordPress site (`estplast.ee/wp-content/...` or `estplast.ee/pdf/...`).
Review and replace/upload them to PocketBase (`products` / `inventory_files`) or `public/assets/` before switching `estplast.ee` DNS off WordPress.

Total references found: **32**

| File | Line | URL |
|---|---|---|
| `src/content/content.ts` | 773 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60.jpg` |
| `src/content/content.ts` | 780 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60.jpg` |
| `src/content/content.ts` | 787 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg` |
| `src/content/content.ts` | 794 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg` |
| `src/content/content.ts` | 801 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-80.jpg` |
| `src/content/content.ts` | 808 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-100.jpg` |
| `src/content/content.ts` | 822 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-120-Perimeeter-Pluss.jpg` |
| `src/content/content.ts` | 829 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-120-Perimeeter-W.jpg` |
| `src/content/content.ts` | 836 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-150-Perimeeter-Pluss.jpg` |
| `src/content/content.ts` | 843 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-200-Perimeeter-Pluss.jpg` |
| `src/content/content.ts` | 850 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-200-Perimeeter-W.jpg` |
| `src/content/content.ts` | 857 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-250-Perimeeter-Pluss.jpg` |
| `src/content/kasulikku/elamute-ehitusfuusikaline-uuring.md` | 3 | `https://estplast.ee/pdf/Elamute_ehitusf____sikaline_uuring.pdf` |
| `src/content/kasulikku/fassaadide-hingamise-arvutus.md` | 3 | `https://estplast.ee/pdf/Fassaadide_hingamise_arvutus.pdf` |
| `src/content/kasulikku/fassaadide-renoveerimise-abimaterjal.md` | 3 | `https://estplast.ee/pdf/Fassaadide_renoveerimise_abimaterjal.pdf` |
| `src/content/kasulikku/keskkonnadeklaratsioon.md` | 3 | `https://estplast.ee/pdf/KESKKONNADEKLARATSIOON.pdf` |
| `src/content/kasulikku/suurpaneelelamute-uuringu-loppraport.md` | 3 | `https://estplast.ee/pdf/Suurpaneelelamute_uuringu_l__ppraport.pdf` |
| `src/content/kasulikku/tulekindel-ehitus-eps-ga.md` | 3 | `https://estplast.ee/pdf/Tulekindel_ehitus_EPS-ga_0.pdf` |
| `src/content/news.ts` | 72 | `https://estplast.ee/wp-content/uploads/2021/04/ff.jpg` |
| `src/content/news.ts` | 105 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg` |
| `src/content/news.ts` | 181 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-100.jpg` |
| `src/content/news.ts` | 260 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-80.jpg` |
| `src/content/product-specs.ts` | 25 | `https://estplast.ee/pdf/${encodeURIComponent(spec.pdfName` |
| `src/routes/index.tsx` | 41 | `https://estplast.ee/wp-content/uploads/2021/04/ff.jpg` |
| `src/routes/index.tsx` | 42 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-60-Silver.jpg` |
| `src/routes/index.tsx` | 43 | `https://estplast.ee/wp-content/uploads/2021/02/EPS-200-Perimeeter-Pluss.jpg` |
| `public/kasulikku/elamute-ehitusfuusikaline-uuring.md` | 3 | `https://estplast.ee/pdf/Elamute_ehitusf____sikaline_uuring.pdf` |
| `public/kasulikku/fassaadide-hingamise-arvutus.md` | 3 | `https://estplast.ee/pdf/Fassaadide_hingamise_arvutus.pdf` |
| `public/kasulikku/fassaadide-renoveerimise-abimaterjal.md` | 3 | `https://estplast.ee/pdf/Fassaadide_renoveerimise_abimaterjal.pdf` |
| `public/kasulikku/keskkonnadeklaratsioon.md` | 3 | `https://estplast.ee/pdf/KESKKONNADEKLARATSIOON.pdf` |
| `public/kasulikku/suurpaneelelamute-uuringu-loppraport.md` | 3 | `https://estplast.ee/pdf/Suurpaneelelamute_uuringu_l__ppraport.pdf` |
| `public/kasulikku/tulekindel-ehitus-eps-ga.md` | 3 | `https://estplast.ee/pdf/Tulekindel_ehitus_EPS-ga_0.pdf` |

### Note on `src/content/product-specs.ts`

Line 26 constructs 13 EPS technical datasheet PDF URLs dynamically from `spec.pdfName`:
- `https://estplast.ee/pdf/EPS%2060.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%2060%20Fassaad.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%2060%20Silver.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%2060%20Silver%20Fassaad.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%2080.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20100.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20100%20Silver.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20120%20Perimeeter%20Pluss.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20120%20Perimeeter%20W.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20150%20Perimeeter%20Pluss.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20200%20Perimeeter%20Pluss.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20200%20Perimeeter%20W.pdf?rand=9255`
- `https://estplast.ee/pdf/EPS%20250%20Perimeeter%20Pluss.pdf?rand=9255`
