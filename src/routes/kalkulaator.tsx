import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useCalculatorHost } from "@/components/CalculatorHost";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { EnvelopeCalculator } from "@/calculator/EnvelopeCalculator";
import { MATERIALS, PRESETS } from "@/calculator/data";
import type { CalculatorMode } from "@/calculator/EnvelopeCalculator";
import { NoCopy } from "@/components/NoCopy";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { useT, useTr } from "@/lib/i18n";

export const Route = createFileRoute("/kalkulaator")({
  // Deep links from guides: ?mode=simple|pro&wall=block|brick|timber&material=epsSilver&windows=15&target=0.17
  validateSearch: (search: Record<string, unknown>): { material: string | undefined; mode?: CalculatorMode; wall?: string; windows?: number; target?: number } => {
    const num = (v: unknown, min: number, max: number) => { const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN; return Number.isFinite(n) && n >= min && n <= max ? n : undefined; };
    return {
      material: typeof search.material === "string" && MATERIALS.some((m) => m.id === search.material && m.insulation) ? search.material : undefined,
      ...(search.mode === "simple" || search.mode === "pro" ? { mode: search.mode } : {}),
      ...(typeof search.wall === "string" && PRESETS.wall.some((p) => p.id === search.wall) ? { wall: search.wall } : {}),
      ...(num(search.windows, 0, 60) !== undefined ? { windows: Math.round(num(search.windows, 0, 60)!) } : {}),
      ...(num(search.target, 0.05, 1) !== undefined ? { target: num(search.target, 0.05, 1) } : {}),
    };
  },
  // Old ?mode=pro links open the building calculator page.
  beforeLoad: ({ search }) => {
    if (search.mode === "pro") throw redirect({ to: "/kalkulaator/hoone", search: { ...(search.material ? { material: search.material } : {}), ...(search.wall ? { wall: search.wall } : {}), ...(search.windows !== undefined ? { windows: search.windows } : {}), ...(search.target !== undefined ? { target: search.target } : {}) } });
  },
  head: () => ({
    meta: [
      { title: "U-arvu ja soojustuse kalkulaator — Estplast" },
      { name: "description", content: "Leia hoone aadressi järgi, vali EPS paksus ning võrdle renoveerimise eelset ja järgset U-arvu, talvist soojuskadu ja materjalikoguseid." },
      { property: "og:title", content: "U-arvu ja soojustuse kalkulaator — Estplast" },
      { property: "og:description", content: "Aadressiotsing, kontrollitud EPS λD ning hoone välispiirete U-arvu ja küttevõimsuse võrdlus enne ja pärast renoveerimist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: CalculatorPage,
});

function CalculatorPage() {
  const host = useCalculatorHost();
  const { material, wall, windows, target } = Route.useSearch();
  const tr = useTr();
  const { lang } = useT();
  return (
    <SiteLayout>
      <PageHero
        variant="plain"
        size="compact"
        eyebrow={tr({ et: "Tööriistad", en: "Tools", ru: "Инструменты", lv: "Rīki" })}
        title={tr({ et: "Soojustuse kalkulaator", en: "Insulation calculator", ru: "Калькулятор утепления", lv: "Siltināšanas kalkulators" })}
        lede={<>
          {tr({
            et: "Maja mõõdud ja paksus → EPS-plaatide ja pakkide arv.",
            en: "House size and thickness → EPS sheet and package count.",
            ru: "Размеры дома и толщина → количество листов и упаковок EPS.",
            lv: "Mājas izmēri un biezums → EPS plākšņu un iepakojumu skaits.",
          })}{" "}
          <Link
            to="/kasulikku/$slug"
            params={{ slug: "kuidas-kasutada-soojustuse-kalkulaatorit" }}
            className="font-bold text-accent underline"
          >
            {tr({ et: "Kasutusjuhend", en: "How-to guide", ru: "Инструкция", lv: "Rokasgrāmata" })}
          </Link>
        </>}
      >
      </PageHero>
      <NoCopy>
      <EnvelopeCalculator key={[material, wall, windows, target].join("|")} lockMode initialMode="simple" calculator={host.calculator} initialMaterialId={material} initialWall={wall} initialWindowPct={windows} initialTargetU={target} lang={lang === "lv" || lang === "ru" || lang === "et" ? lang : "en"} submitQuote={host.submitQuote} onOpenDetail={host.onOpenDetail} />
      </NoCopy>
    </SiteLayout>
  );
}
