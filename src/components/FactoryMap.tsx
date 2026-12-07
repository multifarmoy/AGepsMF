import { useTr } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { ExternalLink, Navigation } from "lucide-react";

const Q = "Estplast Tootmine OÜ, Tiigi 1, 74117 Maardu";
const ACCESS_MAP = "https://www.google.com/maps/d/u/0/viewer?mid=1UpfLFYxhL0BjNezGfT2P6m5nMZZLGwE";
const ACCESS_EMBED = "https://www.google.com/maps/d/u/0/embed?mid=1UpfLFYxhL0BjNezGfT2P6m5nMZZLGwE&ehbc=2E312F&noprof=1";

/** Pinned map of the Maardu factory (keyless Google Maps embed). */
export function FactoryMap({ className = "", siteAccess = false }: { className?: string; siteAccess?: boolean }) {
  const q = encodeURIComponent(Q);
  const tr = useTr();
  return (
    <div className={className}>
      {siteAccess && <div className="mb-3">
        <h2 className="font-display text-xl uppercase">{tr({ et: "Laod, kontor ja parkimine", en: "Warehouses, office and parking", ru: "Склады, офис и парковка", lv: "Noliktavas, birojs un stāvvieta" })}</h2>
        <p className="mt-2 text-sm text-body-soft">{tr({ et: "Tiigi 1, Maardu · Ladu 1 · Ladu 2 · Kontor · Külaliste parkimine", en: "Tiigi 1, Maardu · Warehouse 1 · Warehouse 2 · Office · Visitor parking", ru: "Tiigi 1, Маарду · Склад 1 · Склад 2 · Офис · Парковка для посетителей", lv: "Tiigi 1, Maardu · Noliktava 1 · Noliktava 2 · Birojs · Apmeklētāju stāvvieta" })}</p>
      </div>}
      <div className="overflow-hidden rounded-sm border-2 border-border">
        <iframe
          title={siteAccess ? tr({ et: "Estplasti ladude, kontori ja parkimise juurdepääsukaart", en: "Estplast warehouse, office and parking access map", ru: "Карта подъезда к складам, офису и парковке Estplast", lv: "Piekļuves karte Estplast noliktavām, birojam un stāvvietai" }) : tr({ et: "Estplast tehas kaardil — Tiigi 1, Maardu", en: "Estplast factory on the map — Tiigi 1, Maardu", ru: "Завод Estplast на карте — Tiigi 1, Маарду", lv: "Estplast rūpnīca kartē — Tiigi 1, Maardu" })}
          src={siteAccess ? ACCESS_EMBED : `https://www.google.com/maps?q=${q}&z=15&output=embed`}
          className="block h-[320px] w-full md:h-[400px]"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      </div>
      {siteAccess ? <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild variant="outline"><a href={ACCESS_MAP} target="_blank" rel="noopener noreferrer"><ExternalLink />{tr({ et: "Ava juurdepääsukaart", en: "Open access map", ru: "Открыть карту подъезда", lv: "Atvērt piekļuves karti" })}</a></Button>
        <Button asChild variant="outline"><a href={`https://www.google.com/maps/dir/?api=1&destination=${q}`} target="_blank" rel="noopener noreferrer"><Navigation />{tr({ et: "Juhised Tiigi 1 juurde", en: "Directions to Tiigi 1", ru: "Маршрут до Tiigi 1", lv: "Norādes uz Tiigi 1" })}</a></Button>
      </div> : <a href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold uppercase tracking-widest text-accent hover:underline">{tr({ et: "Ava Google Mapsis ↗", en: "Open in Google Maps ↗", ru: "Открыть в Google Maps ↗", lv: "Atvērt Google Maps ↗" })}</a>}
    </div>
  );
}
