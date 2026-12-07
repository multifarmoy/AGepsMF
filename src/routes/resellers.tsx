import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { useT, useTr } from "@/lib/i18n";
import { ResellerMap, type ResellerPin } from "@/components/ResellerMap";
import coordinates from "@/content/reseller-coordinates.json";

const REGION_NAMES: Record<string, { en: string; ru: string }> = {
  Harjumaa: { en: "Harju County", ru: "Харьюмаа" }, "Lääne-Virumaa": { en: "Lääne-Viru County", ru: "Ляэне-Вирумаа" }, "Ida-Virumaa": { en: "Ida-Viru County", ru: "Ида-Вирумаа" },
  Järvamaa: { en: "Järva County", ru: "Ярвамаа" }, Läänemaa: { en: "Lääne County", ru: "Ляэнемаа" }, Tartumaa: { en: "Tartu County", ru: "Тартумаа" },
  Viljandimaa: { en: "Viljandi County", ru: "Вильяндимаа" }, Pärnumaa: { en: "Pärnu County", ru: "Пярнумаа" }, Põlvamaa: { en: "Põlva County", ru: "Пыльвамаа" },
  Saaremaa: { en: "Saare County", ru: "Сааремаа" }, Võrumaa: { en: "Võru County", ru: "Вырумаа" },
};

export const Route = createFileRoute("/resellers")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Kust osta — Estplast", "Estplasti EPS-soojustuse edasimüüjad üle Eesti — maakondade kaupa."], en: ["Where to buy — Estplast", "Resellers of Estplast EPS insulation across Estonia, by county."], ru: ["Где купить — Estplast", "Продавцы утеплителя EPS Estplast по всей Эстонии — по уездам."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: ResellersPage,
});

type Reseller = { name: string; href?: string; address: string; phone: string; email?: string };
type Region = { region: string; items: Reseller[] };

const regions: Region[] = [
  {
    region: "Harjumaa",
    items: [
      { name: "Ames Kaubandus OÜ", href: "http://www.ames.ee/", address: "Laki 30, Tallinn", phone: "6 088 751" },
      { name: "Atlas Segud AS", href: "http://www.atlassegud.ee/", address: "Viadukti 30, Tallinn", phone: "6 700 089" },
      { name: "Agrotarve AS", href: "http://www.agrotarve.ee/", address: "Vana Narva mnt 30, Maardu", phone: "6 379 100" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Peterburi tee 71, Tallinn", phone: "6 205 849" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Kadaka tee 65, Tallinn", phone: "6 660 191" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Peterburi tee 64, Tallinn", phone: "6 061 444" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Pärnu mnt 558, Laagri", phone: "6 508 888" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Paldiski mnt 33a, Keila", phone: "6 747 587" },
      { name: "Proisolatsioon OÜ", href: "https://proisolatsioon.ee/?page_id=24", address: "Veerme 31, 11625 Tallinn", phone: "+372 6777 775" },
      { name: "Ehomer OÜ", href: "https://www.ehomer.ee/et/", address: "Veerme 31, 11625 Tallinn", phone: "+372 600 7207" },
      { name: "Ehituskaup24 Tabasalu (Soosing OÜ)", href: "https://www.ehituskaup24.ee/", address: "Ranna tee 6, Tabasalu, 76901", phone: "+372 603 2313", email: "tabasalu@soosing.ee" },
      { name: "Ehituskaup24 Viimsi (Soosing OÜ)", href: "https://www.ehituskaup24.ee/", address: "Tulbi tee 4, Viimsi, 74001", phone: "+372 609 1734", email: "viimsi@soosing.ee" },
      { name: "Ehituskaup24 Aruküla (Soosing OÜ)", href: "https://www.ehituskaup24.ee/", address: "Tallinna mnt 8a, Aruküla, 75327", phone: "+372 607 0255", email: "arukyla@soosing.ee" },
    ],
  },
  {
    region: "Lääne-Virumaa",
    items: [
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Ringtee 2, Rakvere", phone: "3 220 900" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Tallinna mnt 40, Loksa", phone: "6 232 772" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Võidu 93, Rakvere", phone: "32 781 85" },
    ],
  },
  {
    region: "Ida-Virumaa",
    items: [
      { name: "Silbet AS", href: "http://www.silbet.ee/", address: "Ahtme 117, Kohtla-Järve", phone: "33 258 55" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Narva mnt 141, Jõhvi", phone: "43 530 00" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Tartu mnt 14, Jõhvi", phone: "33 637 96" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Rahu 4, Narva", phone: "35 99 411" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Järveküla tee 87, Kohtla-Järve", phone: "33 95 402" },
    ],
  },
  {
    region: "Järvamaa",
    items: [{ name: "Espak Paide OÜ", address: "Kaare 35c, Türi", phone: "38 785 11" }],
  },
  {
    region: "Läänemaa",
    items: [
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Tallinna mnt 75b, Uuemõisa", phone: "47 241 54" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Tallinna mnt 68a, Uuemõisa", phone: "47 255 35" },
    ],
  },
  {
    region: "Tartumaa",
    items: [
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Ringtee 69, Tartu", phone: "73 057 00" },
      { name: "Tevo Kaup AS", href: "http://www.tevokaup.ee/", address: "Riia 140a, Tartu", phone: "73 020 01" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Kalda tee 3, Tartu", phone: "74 408 18" },
    ],
  },
  {
    region: "Viljandimaa",
    items: [{ name: "Bauhof", href: "http://www.bauhof.ee/", address: "Reinu tee 29a, Viljandi", phone: "43 530 00" }],
  },
  {
    region: "Pärnumaa",
    items: [
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Papiniidu 5, Pärnu", phone: "44 484 28" },
      { name: "Ehituse ABC", href: "http://www.optimera.ee/", address: "Riia mnt 108b, Pärnu", phone: "44 302 13" },
    ],
  },
  {
    region: "Põlvamaa",
    items: [{ name: "Bauhof", href: "http://www.bauhof.ee/", address: "Jaama 12a, Põlva", phone: "79 990 90" }],
  },
  {
    region: "Saaremaa",
    items: [
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Põlluvahe tee 2, Sikassaare", phone: "45 306 12" },
      { name: "Bauhof", href: "http://www.bauhof.ee/", address: "Viljandi 80a, Valga", phone: "76 660 60" },
    ],
  },
  {
    region: "Võrumaa",
    items: [
      { name: "Ehituskaup24 Antsla (Soosing OÜ)", href: "https://www.ehituskaup24.ee/", address: "Pärna 48, Antsla, 66404", phone: "+372 5686 8329", email: "urmas.kera@soosing.ee" },
    ],
  },
];

const coordinateByAddress: Record<string, { latitude: number; longitude: number } | null> = coordinates;
const mapPins: ResellerPin[] = regions.flatMap((r) => r.items.flatMap((shop) => {
  const point = coordinateByAddress[shop.address];
  return point ? [{ ...shop, latitude: point.latitude, longitude: point.longitude }] : [];
}));
const unmappedShops = regions.flatMap((r) => r.items.filter((shop) => !coordinateByAddress[shop.address]));

function ResellersPage() {
  const tr = useTr();
  const { dictLang } = useT();
  const rn = (r: string) => (dictLang === "et" ? r : REGION_NAMES[r]?.[dictLang] ?? r);
  return (
    <SiteLayout>
      {/* HERO */}
      <PageHero
        variant="plain"
        eyebrow={tr({ et: "Edasimüügivõrk", en: "Reseller network", ru: "Дилерская сеть" })}
        title={tr({ et: "Kust osta", en: "Where to buy", ru: "Где купить" })}
        lede={tr({ et: "Estplasti EPS-soojustusplaate saab osta nii otse tehasest kui ka enam kui 30 partneri kauplusest üle Eesti. Vali oma maakond.", en: "You can buy Estplast EPS insulation boards straight from the factory or from more than 30 partner shops all over Estonia. Pick your county.", ru: "Плиты EPS Estplast можно купить напрямую на заводе или в более чем 30 магазинах-партнёрах по всей Эстонии. Выберите свой уезд." })}
      >
          <nav className="flex flex-wrap gap-2" aria-label={tr({ et: "Maakonnad", en: "Counties", ru: "Уезды" })}>
            {regions.map((r) => (
              <a
                key={r.region}
                href={`#${slug(r.region)}`}
                className="rounded-sm border border-border bg-card px-3 py-1.5 text-xs font-bold uppercase tracking-widest hover:border-accent hover:text-accent"
              >
                {rn(r.region)}
              </a>
            ))}
          </nav>
      </PageHero>

      <ResellerMap pins={mapPins} />
      {unmappedShops.length > 0 && <p className="container-editorial mt-3 text-sm text-muted-foreground">
        {tr({ et: "Asukoht täpsustamisel", en: "Location awaiting clarification", ru: "Местоположение уточняется", lv: "Atrašanās vieta tiek precizēta" })}: {unmappedShops.map((shop) => `${shop.name} (${shop.address})`).join("; ")}.
      </p>}

      {/* REGIONS */}
      <section>
        <div className="container-editorial py-20 space-y-16">
          {regions.map((r) => (
            <div key={r.region} id={slug(r.region)} className="scroll-mt-24">
              <div className="mb-6 flex flex-wrap items-baseline gap-4 border-b-2 border-border pb-3">
                <h2 className="min-w-0 font-display text-2xl uppercase md:text-3xl">{rn(r.region)}</h2>
                <span className="text-xs uppercase tracking-widest text-muted-foreground">
                  {r.items.length} {r.items.length === 1 ? tr({ et: "kauplus", en: "shop", ru: "магазин" }) : tr({ et: "kauplust", en: "shops", ru: "магазина(ов)" })}
                </span>
              </div>
              <ul className="divide-y divide-border">
                {r.items.map((it, i) => (
                  <li key={i} className="grid grid-cols-1 gap-3 py-4 md:grid-cols-12 md:items-center md:gap-6">
                    <div className="md:col-span-4">
                      {it.href ? (
                        <a href={it.href} target="_blank" rel="noreferrer" className="font-semibold hover:text-accent">
                          {it.name}
                        </a>
                      ) : (
                        <span className="font-semibold">{it.name}</span>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground md:col-span-5">{it.address}</div>
                    <div className="text-sm md:col-span-3 md:text-right">
                      <a href={`tel:${it.phone.replace(/\s/g, "")}`} className="font-semibold hover:text-accent whitespace-nowrap">
                        {it.phone}
                      </a>
                      {it.email && (
                        <div>
                          <a href={`mailto:${it.email}`} className="text-xs text-muted-foreground hover:text-accent">
                            {it.email}
                          </a>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

function slug(s: string) {
  return s
    .toLowerCase()
    .replaceAll("ä", "a")
    .replaceAll("õ", "o")
    .replaceAll("ö", "o")
    .replaceAll("ü", "u")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
