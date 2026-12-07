import { createFileRoute, Link } from "@tanstack/react-router";
import { EnvelopeCalculator } from "@/calculator/EnvelopeCalculator";
import { MATERIALS, PRESETS } from "@/calculator/data";
import { NoCopy } from "@/components/NoCopy";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { useCalculatorHost } from "@/components/CalculatorHost";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { useT, useTr } from "@/lib/i18n";
import { seoMeta } from "@/lib/lang-path";

type Search = { material?: string; wall?: string; windows?: number; target?: number; l?: number; w?: number; h?: number };

export const Route = createFileRoute("/kalkulaator_/hoone")({
  // Prefilled from the quick calculator: ?wall=&material=&windows=&target=&l=&w=&h=
  validateSearch: (search: Record<string, unknown>): Search => {
    const num = (v: unknown, min: number, max: number) => { const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN; return Number.isFinite(n) && n >= min && n <= max ? n : undefined; };
    const out: Search = {};
    if (typeof search.material === "string" && MATERIALS.some((m) => m.id === search.material && m.insulation)) out.material = search.material;
    if (typeof search.wall === "string" && PRESETS.wall.some((p) => p.id === search.wall)) out.wall = search.wall;
    const win = num(search.windows, 0, 60); if (win !== undefined) out.windows = Math.round(win);
    const t = num(search.target, 0.05, 1); if (t !== undefined) out.target = t;
    const l = num(search.l, 1, 500); if (l !== undefined) out.l = l;
    const w = num(search.w, 1, 500); if (w !== undefined) out.w = w;
    const h = num(search.h, 1, 100); if (h !== undefined) out.h = h;
    return out;
  },
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, {
        et: ["Hoone soojustuse kalkulaator ja materjalide nimekiri — Estplast", "Aadressiotsing, seinakihid, aknad, katus ja põrand, soojakadu enne ja pärast ning materjalide nimekiri hindade ja käibemaksuga ühes dokumendis."],
        en: ["Building insulation calculator and bill of materials — Estplast", "Address lookup, wall layers, windows, roof and floor, heat loss before and after, and a priced bill of materials with VAT in one document."],
        ru: ["Калькулятор утепления здания и список материалов — Estplast", "Поиск по адресу, слои стены, окна, крыша и пол, теплопотери до и после и список материалов с ценами и НДС в одном документе."],
        lv: ["Ēkas siltināšanas kalkulators un materiālu saraksts — Estplast", "Adreses meklēšana, sienas slāņi, logi, jumts un grīda, siltuma zudumi pirms un pēc un materiālu saraksts ar cenām un PVN vienā dokumentā."],
      }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: BuildingCalculatorPage,
});

function BuildingCalculatorPage() {
  const host = useCalculatorHost();
  const s = Route.useSearch();
  const tr = useTr();
  const { lang } = useT();
  const dims = s.l && s.w && s.h ? { length: s.l, width: s.w, height: s.h } : undefined;
  return (
    <SiteLayout>
      <PageHero
        variant="plain"
        size="compact"
        eyebrow={tr({ et: "Tööriistad", en: "Tools", ru: "Инструменты", lv: "Rīki" })}
        title={tr({ et: "Hoone kalkulaator", en: "Building calculator", ru: "Калькулятор здания", lv: "Ēkas kalkulators" })}
        lede={<>
          {/* whitespace-pre-line: the \n below are real line breaks, not soft wrapping. */}
          <span className="whitespace-pre-line">
            {tr({
              et: "Arvuta kogus ja soojapidavus hoone erinevatele osadele:\n\u00A0\u00A01) leia hoone mõõdud aadressi järgi\n\u00A0\u00A02) vali konstruktiooni materjalid ja EPS\n\u00A0\u00A03) salvesta täidetud päringuvorm + eeldatav energiaraport\nvõi vali lihtne",
              en: "Work out quantities and thermal performance for each part of the building:\n\u00A0\u00A01) find the building size by address\n\u00A0\u00A02) choose the construction materials and EPS\n\u00A0\u00A03) save the completed enquiry + expected energy report\nor choose the",
              ru: "Рассчитайте количество и теплозащиту для разных частей здания:\n\u00A0\u00A01) найдите размеры здания по адресу\n\u00A0\u00A02) выберите материалы конструкции и EPS\n\u00A0\u00A03) сохраните заполненный запрос + ожидаемый энергоотчёт\nили выберите",
              lv: "Aprēķiniet daudzumu un siltumnoturību dažādām ēkas daļām:\n\u00A0\u00A01) atrodiet ēkas izmērus pēc adreses\n\u00A0\u00A02) izvēlieties konstrukcijas materiālus un EPS\n\u00A0\u00A03) saglabājiet aizpildīto pieprasījumu + paredzamo energoatskaiti\nvai izvēlieties",
            })}{" "}
          </span>
          <Link to="/kalkulaator" search={{ material: undefined }} className="font-bold text-accent underline">
            {tr({ et: "KOGUSE kiirkalkulaator", en: "QUANTITY quick calculator", ru: "Быстрый калькулятор КОЛИЧЕСТВА", lv: "DAUDZUMA ātrais kalkulators" })}
          </Link>
        </>}
      />
      <NoCopy>
        <EnvelopeCalculator key={JSON.stringify(s)} lang={lang === "lv" || lang === "ru" || lang === "et" ? lang : "en"} lockMode initialMode="pro" calculator={host.calculator} initialMaterialId={s.material} initialWall={s.wall} initialWindowPct={s.windows} initialTargetU={s.target} {...(dims ? { initialDims: dims } : {})}
          lookupBuildings={host.lookupBuildings} submitQuote={host.submitQuote} analysePhoto={host.analysePhoto} streetViewKey={host.streetViewKey} onOpenWarmotech={host.onOpenWarmotech} />
      </NoCopy>
    </SiteLayout>
  );
}
