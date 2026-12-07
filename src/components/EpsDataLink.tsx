import { Link } from "@tanstack/react-router";
import { useTr } from "@/lib/i18n";

export function EpsDataLink() {
  const tr = useTr();
  return (
    <section className="border-t-2 border-border bg-muted/40">
      <div className="container-editorial flex flex-wrap items-center justify-between gap-4 py-10">
        <div>
          <h2 className="font-display text-2xl uppercase md:text-3xl">Estplast EPS · {tr({ et: "tehnilised andmed", en: "technical data", ru: "технические данные", lv: "tehniskie dati" })}</h2>
          <p className="mt-1 text-lg text-muted-foreground">{tr({ et: "Kõik 13 plaati ühes tabelis: λ, survetugevus, soojustakistus, mõõdud ja pakendid.", en: "All 13 boards in one table: λ, compressive strength, thermal resistance, sizes and packs.", ru: "Все 13 плит в одной таблице: λ, прочность на сжатие, термосопротивление, размеры и упаковка.", lv: "Visas 13 plātnes vienā tabulā: λ, spiedes izturība, siltuma pretestība, izmēri un iepakojumi." })}</p>
        </div>
        <Link to="/andmed/$brand" params={{ brand: "estplast-eps" }} className="rounded-sm border-2 border-foreground px-6 py-4 font-bold uppercase hover:bg-foreground hover:text-background">
          {tr({ et: "Kõik EPS tooted · andmed →", en: "All EPS products · data →", ru: "Все плиты EPS · данные →", lv: "Visi EPS produkti · dati →" })}
        </Link>
      </div>
    </section>
  );
}
