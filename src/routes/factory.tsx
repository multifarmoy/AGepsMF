import { seoMeta } from "@/lib/lang-path";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useT, useTr } from "@/lib/i18n";
import { factory } from "@/content/factory";
import { content } from "@/content/content";
import factoryImg from "@/assets/factory.jpg";
import { Eyebrow, PageHero } from "@/components/PageHero";

const HERO = "https://estplastdemo.lovable.app/images/hero/screenshot-13.jpg";

export const Route = createFileRoute("/factory")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Tehas Maardus — Estplasti lugu, ajalugu ja tulevik", "Estplast toodab EPS-soojustusplaate Maardus üle 30 aasta. Tutvu tehase loo, tootmisprotsessi, ringmajanduse ja visiooniga."], en: ["Factory in Maardu — Estplast's story, history and future", "Estplast has made EPS insulation boards in Maardu for over 30 years. Discover the factory's story, production, circular economy and vision."], ru: ["Завод в Маарду — история и будущее Estplast", "Estplast производит теплоизоляционные плиты EPS в Маарду более 30 лет. История завода, производство, циркулярная экономика и планы."] }),
      { property: "og:type", content: "website" },
      { property: "og:image", content: HERO },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: HERO },
    ],
  }),
  component: FactoryPage,
});

function FactoryPage() {
  const { dictLang: lang } = useT();
  const tr = useTr();
  const f = factory[lang];
  const contacts = content[lang].sellersPage.contacts.items.slice(0, 2);

  return (
    <SiteLayout>
      <PageHero
        variant="photo"
        wordmark={false}
        eyebrow={f.eyebrow}
        title={f.title}
        lede={f.lede}
        image={{ src: "/images/hero/screenshot-13.jpg", alt: "Estplasti EPS-plaadid Maardu tehase laos" }}
        facts={f.facts}
      />

      {/* STORY */}
      <section className="border-b border-border">
        <div className="container-editorial grid gap-12 py-20 md:grid-cols-12">
          <div className="min-w-0 md:col-span-5">
            <Eyebrow>{f.story.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words xl:text-5xl">{f.story.title}</h2>
          </div>
          <div className="space-y-5 text-lg leading-relaxed md:col-span-7 md:text-xl">
            {f.story.body.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          </div>
        </div>
      </section>

      {/* HISTORY */}
      <section className="border-b border-border bg-muted/40 dashed-bg">
        <div className="container-editorial py-20">
          <Eyebrow>{f.history.eyebrow}</Eyebrow>
          <h2 className="mt-4 font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words xl:text-5xl">{f.history.title}</h2>
          <ol className="mt-12 grid gap-0 border-l-4 border-accent lg:grid-cols-5 lg:border-l-0 lg:border-t-4">
            {f.history.items.map((h) => (
              <li key={h.k} className="relative pb-10 pl-6 lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-8">
                <span className="absolute -left-[10px] top-1 h-4 w-4 rounded-full border-4 border-accent bg-background lg:-top-[10px] lg:left-0" aria-hidden />
                <div className="font-display text-2xl uppercase text-accent">{h.k}</div>
                <h3 className="mt-2 text-lg font-bold">{h.t}</h3>
                <p className="mt-2 text-base text-muted-foreground">{h.b}</p>
              </li>
            ))}
          </ol>
          <a href="/kasulikku/mis-on-eps" className="mt-10 inline-flex items-center gap-3 rounded-sm border-2 border-accent bg-background px-5 py-4 text-lg font-bold hover:bg-accent hover:text-accent-foreground">{tr({ et: "Loe pikemalt: mis on EPS ja kuidas seda Maardus tehakse (fotodega) →", en: "Read more: what EPS is and how we make it in Maardu (with photos, in Estonian) →", ru: "Подробнее: что такое EPS и как его делают в Маарду (с фото, на эстонском) →" })}</a>
        </div>
      </section>

      {/* PROCESS */}
      <section className="border-b border-border">
        <div className="container-editorial grid grid-cols-[minmax(0,1fr)] gap-12 py-20 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <Eyebrow>{f.process.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words xl:text-5xl">{f.process.title}</h2>
            <p className="mt-5 text-lg text-muted-foreground">{f.process.lede}</p>
            <img src={factoryImg} alt="" loading="lazy" className="mt-8 aspect-[16/10] w-full rounded-sm border-2 border-border object-cover" />
          </div>
          <ol className="min-w-0 divide-y-2 divide-border border-y-2 border-border lg:col-span-7">
            {f.process.steps.map((s) => (
              <li key={s.k} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-3 py-6 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-4">
                <span className="font-display text-4xl text-accent">{s.k}</span>
                <div className="min-w-0"><h3 className="text-[clamp(1rem,5.6vw,1.25rem)] font-bold uppercase sm:text-xl">{s.t}</h3><p className="mt-1 text-lg text-muted-foreground">{s.b}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CIRCULAR */}
      <section className="border-b border-border bg-accent/5">
        <div className="container-editorial grid gap-8 py-20 md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <Eyebrow>{f.circular.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words xl:text-5xl">{f.circular.title}</h2>
            <p className="mt-5 max-w-2xl text-lg md:text-xl">{f.circular.body}</p>
          </div>
          <div className="flex flex-col gap-3 md:col-span-5">
            <a href="/kasulikku/keskkonnadeklaratsioon" className="rounded-sm border-2 border-border bg-background px-5 py-4 text-lg font-bold hover:border-accent">{f.circular.epd} →</a>
            <a href="/kasulikku/jaakide-kogumise-juhend" className="rounded-sm border-2 border-border bg-background px-5 py-4 text-lg font-bold hover:border-accent">{f.circular.guide} →</a>
          </div>
        </div>
      </section>

      {/* VISION */}
      <section className="border-b border-border">
        <div className="container-editorial py-20">
          <Eyebrow>{f.vision.eyebrow}</Eyebrow>
          <h2 className="mt-4 max-w-3xl font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words md:text-6xl">{f.vision.title}</h2>
          <p className="mt-5 max-w-2xl text-lg md:text-xl">{f.vision.body}</p>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {f.vision.pillars.map((p) => (
              <div key={p.k} className="rounded-sm border-2 border-border bg-card p-6">
                <div className="font-display text-2xl uppercase text-accent">{p.k}</div>
                <h3 className="mt-3 text-xl font-bold">{p.t}</h3>
                <p className="mt-2 text-lg text-muted-foreground">{p.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-sky text-sky-foreground">
        <div className="container-editorial grid gap-10 py-20 md:grid-cols-12 md:items-center">
          <div className="md:col-span-6">
            <h2 className="font-display text-[clamp(1.9rem,6vw,2.6rem)] uppercase leading-[0.95] break-words xl:text-5xl">{f.cta.title}</h2>
            <p className="mt-4 text-lg md:text-xl">{f.cta.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/kontakt" className="inline-flex h-14 items-center rounded-sm bg-foreground px-7 text-lg font-bold text-background hover:opacity-90">{f.cta.primary}</Link>
              <Link to="/sellers" className="inline-flex h-14 items-center rounded-sm border-2 border-current px-7 text-lg font-bold hover:bg-foreground/10">{f.cta.secondary}</Link>
            </div>
          </div>
          <ul className="space-y-3 md:col-span-6">
            {contacts.map((c) => (
              <li key={c.email} className="rounded-sm border-2 border-current/30 bg-background/40 p-5">
                <div className="text-sm font-bold uppercase tracking-widest">{c.role}</div>
                <div className="mt-1 text-xl font-bold">{c.name}</div>
                <div className="mt-2 flex flex-wrap gap-x-5 text-lg font-semibold">
                  <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="underline">{c.phone}</a>
                  <a href={`mailto:${c.email}`} className="underline">{c.email}</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteLayout>
  );
}
