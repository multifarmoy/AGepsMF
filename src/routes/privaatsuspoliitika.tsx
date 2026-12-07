import { seoMeta } from "@/lib/lang-path";
import { createFileRoute } from "@tanstack/react-router";
import { BRAND_SHARE_META } from "@/lib/share-image";
import { SiteLayout } from "@/components/SiteLayout";
import { PageHero } from "@/components/PageHero";
import { useT } from "@/lib/i18n";
import type { BuiltLang } from "@/content/content";

export const Route = createFileRoute("/privaatsuspoliitika")({
  head: ({ match }) => ({
    meta: [
      ...seoMeta(match.context.lang, { et: ["Privaatsuspoliitika — Estplast", "Kuidas Estplast Tootmine OÜ kogub, kasutab ja kaitseb isikuandmeid oma veebilehel. GDPR-i kohane teave."], en: ["Privacy policy — Estplast", "How Estplast Tootmine OÜ collects, uses and protects personal data on its website. GDPR information."], ru: ["Политика конфиденциальности — Estplast", "Как Estplast Tootmine OÜ собирает, использует и защищает персональные данные на своём сайте. Информация по GDPR."] }),
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }, ...BRAND_SHARE_META,
    ],
  }),
  component: PrivacyPage,
});

type Section = { h: string; p: string[] };

const copy: Record<BuiltLang, { title: string; updated: string; intro: string; sections: Section[] }> = {
  et: {
    title: "Privaatsuspoliitika",
    updated: "Viimati uuendatud: 1. jaanuar 2026",
    intro:
      "Estplast Tootmine OÜ (registrikood, Tiigi 1, 74117 Maardu) austab teie privaatsust. Selles dokumendis kirjeldame, milliseid andmeid me veebilehel kogume, milleks neid kasutame ja millised õigused teil on.",
    sections: [
      {
        h: "1. Vastutav töötleja",
        p: [
          "Isikuandmete vastutav töötleja on Estplast Tootmine OÜ, Tiigi 1, 74117 Maardu, Eesti. Andmekaitse küsimustes kirjutage estplast@estplast.ee.",
        ],
      },
      {
        h: "2. Milliseid andmeid me kogume",
        p: [
          "Hinnapäringu kaudu: nimi, e-posti aadress, telefoninumber, tarnekoht, sõnum ning valitud toote või kalkulaatori sisendid, tulemused ja andmeallikad. Päring salvestatakse, et müügimeeskond saaks sellele vastata ja järeltegevusi jälgida.",
          "Automaatselt: veebilehe külastusstatistika (vaadatud lehed, ligikaudne asukoht riigi täpsusega, seadme tüüp, viitav sait). Statistikat kogutakse anonümiseeritult, ilma külastajat tuvastamata.",
        ],
      },
      {
        h: "3. Küpsised ja analüütika",
        p: [
          "Veebileht ei kasuta turundus- ega jälgimisküpsiseid. Kasutame ainult tehnilisi seadistusküpsiseid, mis salvestavad teie valitud keele ja tumeda/heleda kuvarežiimi.",
          "Külastusstatistikaks kasutame privaatsussõbralikku analüütikalahendust, mis ei kasuta küpsiseid ega loo külastaja profiili. Seetõttu ei ole veebilehel küpsiste nõusolekuakent.",
        ],
      },
      {
        h: "4. Andmete säilitamine",
        p: [
          "Päringuvormi kaudu saadetud andmeid säilitame kuni 24 kuud alates viimasest suhtlusest. Raamatupidamisdokumente säilitame seadusega nõutud tähtaja jooksul (7 aastat).",
          "Anonümiseeritud külastusstatistikat säilitame kuni 24 kuud.",
        ],
      },
      {
        h: "5. Andmete jagamine",
        p: [
          "Me ei müü ega rendi teie andmeid kolmandatele isikutele. Andmeid võidakse jagada üksnes teenusepakkujatega, kes on vajalikud veebilehe toimimiseks (majutus, e-posti teenus), ning ainult ulatuses, mis on selleks hädavajalik.",
          "Kõik teenusepakkujad asuvad Euroopa Majanduspiirkonnas või tagavad samaväärse kaitsetaseme.",
        ],
      },
      {
        h: "6. Teie õigused",
        p: [
          "Teil on õigus küsida ligipääsu oma andmetele, nõuda nende parandamist või kustutamist, piirata töötlemist ja esitada vastuväiteid. Selleks kirjutage estplast@estplast.ee.",
          "Kui leiate, et teie andmeid on töödeldud õigusvastaselt, on teil õigus pöörduda Andmekaitse Inspektsiooni poole (aki.ee).",
        ],
      },
      {
        h: "7. Turvalisus",
        p: [
          "Veebileht kasutab krüpteeritud HTTPS-ühendust (SSL-sertifikaat). Ligipääs haldusliidesele on parooliga kaitstud ja piiratud nimeliste kasutajatega.",
        ],
      },
    ],
  },
  en: {
    title: "Privacy policy",
    updated: "Last updated: 1 January 2026",
    intro:
      "Estplast Tootmine OÜ (Tiigi 1, 74117 Maardu, Estonia) respects your privacy. This document describes what data we collect on this website, what we use it for, and what rights you have.",
    sections: [
      {
        h: "1. Data controller",
        p: [
          "The data controller is Estplast Tootmine OÜ, Tiigi 1, 74117 Maardu, Estonia. For data protection matters write to estplast@estplast.ee.",
        ],
      },
      {
        h: "2. What data we collect",
        p: [
          "Through quote requests: name, email address, phone number, delivery location, message, and selected product or calculator inputs, results and sources. Requests are saved so authorized sales staff can respond and track follow-up.",
          "Automatically: website usage statistics (pages viewed, approximate country-level location, device type, referring site). Statistics are collected anonymously, without identifying the visitor.",
        ],
      },
      {
        h: "3. Cookies and analytics",
        p: [
          "This website uses no marketing or tracking cookies. We only use technical preference cookies that store your chosen language and light/dark display mode.",
          "For usage statistics we use a privacy-friendly analytics solution that sets no cookies and builds no visitor profiles. That is why the site has no cookie consent banner.",
        ],
      },
      {
        h: "4. Data retention",
        p: [
          "Data submitted through the enquiry form is kept for up to 24 months from the last contact. Accounting documents are kept for the period required by law (7 years).",
          "Anonymised usage statistics are kept for up to 24 months.",
        ],
      },
      {
        h: "5. Sharing data",
        p: [
          "We do not sell or rent your data. Data may be shared only with service providers necessary for running the website (hosting, email), and only to the extent strictly required.",
          "All service providers are located in the European Economic Area or guarantee an equivalent level of protection.",
        ],
      },
      {
        h: "6. Your rights",
        p: [
          "You have the right to request access to your data, ask for correction or deletion, restrict processing and object to it. Write to estplast@estplast.ee.",
          "If you believe your data has been processed unlawfully, you may contact the Estonian Data Protection Inspectorate (aki.ee).",
        ],
      },
      {
        h: "7. Security",
        p: [
          "The website uses an encrypted HTTPS connection (SSL certificate). Access to the administration interface is password protected and limited to named users.",
        ],
      },
    ],
  },
  ru: {
    title: "Политика конфиденциальности",
    updated: "Последнее обновление: 1 января 2026 г.",
    intro:
      "Estplast Tootmine OÜ (Tiigi 1, 74117 Маарду, Эстония) уважает вашу конфиденциальность. В этом документе описано, какие данные мы собираем на сайте, для чего их используем и какие права у вас есть.",
    sections: [
      {
        h: "1. Ответственный обработчик",
        p: [
          "Ответственным обработчиком персональных данных является Estplast Tootmine OÜ, Tiigi 1, 74117 Маарду, Эстония. По вопросам защиты данных пишите на estplast@estplast.ee.",
        ],
      },
      {
        h: "2. Какие данные мы собираем",
        p: [
          "Через запрос предложения: имя, электронная почта, телефон, место доставки, сообщение, выбранный продукт или данные расчёта, результаты и источники. Запрос сохраняется для ответа отдела продаж и дальнейшей обработки.",
          "Автоматически: статистика посещений (просмотренные страницы, приблизительное местоположение с точностью до страны, тип устройства, источник перехода). Статистика собирается анонимно, без идентификации посетителя.",
        ],
      },
      {
        h: "3. Cookie и аналитика",
        p: [
          "Сайт не использует маркетинговые и отслеживающие cookie. Мы применяем только технические cookie настроек, которые сохраняют выбранный язык и светлый/тёмный режим отображения.",
          "Для статистики посещений используется решение, дружественное к приватности: оно не устанавливает cookie и не создаёт профиль посетителя. Поэтому на сайте нет окна согласия на cookie.",
        ],
      },
      {
        h: "4. Хранение данных",
        p: [
          "Данные, отправленные через форму запроса, хранятся до 24 месяцев с момента последнего контакта. Бухгалтерские документы хранятся в течение установленного законом срока (7 лет).",
          "Анонимная статистика посещений хранится до 24 месяцев.",
        ],
      },
      {
        h: "5. Передача данных",
        p: [
          "Мы не продаём и не сдаём в аренду ваши данные. Данные могут передаваться только поставщикам услуг, необходимым для работы сайта (хостинг, электронная почта), и только в строго необходимом объёме.",
          "Все поставщики услуг находятся в Европейской экономической зоне или обеспечивают эквивалентный уровень защиты.",
        ],
      },
      {
        h: "6. Ваши права",
        p: [
          "Вы вправе запросить доступ к своим данным, потребовать их исправления или удаления, ограничить обработку и возразить против неё. Пишите на estplast@estplast.ee.",
          "Если вы считаете, что ваши данные обработаны неправомерно, вы можете обратиться в Инспекцию по защите данных Эстонии (aki.ee).",
        ],
      },
      {
        h: "7. Безопасность",
        p: [
          "Сайт использует зашифрованное соединение HTTPS (SSL-сертификат). Доступ к административному интерфейсу защищён паролем и ограничен именованными пользователями.",
        ],
      },
    ],
  },
};

function PrivacyPage() {
  const { dictLang } = useT();
  const c = copy[dictLang];

  return (
    <SiteLayout>
      <PageHero variant="plain" size="compact" eyebrow={c.updated} title={c.title} lede={c.intro} />

      <section>
        <div className="container-editorial max-w-3xl py-16">
          <div className="space-y-12">
            {c.sections.map((s) => (
              <div key={s.h}>
                <h2 className="border-b border-border pb-3 font-display text-2xl">{s.h}</h2>
                <div className="mt-5 space-y-4 text-lg leading-relaxed text-foreground/85">
                  {s.p.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
