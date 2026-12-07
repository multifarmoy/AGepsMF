import { langPath } from "@/lib/lang-path";
/**
 * Personal business-card landing pages (/kert, /artis), built from the approved mobile mockups.
 * Phone numbers and e-mails must match the team list in content.ts (a test checks this).
 */
export type CardLang = "et" | "en" | "ru" | "lv";
export type CardSlug = "kert" | "artis";

export type CardText = {
  badge: string;
  eyebrow: string;
  /** Line under the big first name, e.g. "Müügijuht, Estplast Tootmine". */
  title: string;
  /** Short role in the side menu. */
  role: string;
  intro: string;
  quote: string;
  call: string;
  menu: string;
  close: string;
  place: string;
  /** Small share button: label and the confirmation after the link is copied. */
  share: string;
  copied: string;
  nav: [string, string, string, string, string, string, string];
};

export type TeamCard = {
  slug: CardSlug;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  photo: string;
  /** Languages offered in the card's footer; the first is the default when it is not a site language. */
  langs: CardLang[];
  /** Personal LinkedIn profile, when the person has given one; the company page is shown otherwise. */
  linkedin?: string;
  /** WhatsApp chat on the same mobile number. Off until the person confirms they use WhatsApp for customers. */
  whatsapp: boolean;
  /** Where "ask for a quote" goes: the site enquiry form (prefilled with the name) or a direct e-mail. */
  quote: "form" | "email";
  text: Partial<Record<CardLang, CardText>>;
};

/** Site address in the card's language, so a visitor who reads the card in Russian lands on Russian pages. */
export const cardHref = (lang: CardLang, path: string) => langPath(lang, path);

export const SITE_URL = "https://estplastdemo.lovable.app";
export const SITE_LANGS: CardLang[] = ["et", "en", "ru"];
/** Side-menu targets, in the order of CardText.nav. */
export const CARD_NAV = ["/", "/products", "/kasulikku", "/uudised", "/sellers", "/resellers", "/kontakt"] as const;

const RU_NAV: CardText["nav"] = ["Главная", "Продукция", "Полезное", "Новости", "Команда", "Где купить", "Запрос"];

const KERT_ET: CardText = {
  badge: "Warmotech termoprofiilide müük",
  eyebrow: "Räägi müügijuhiga",
  title: "Müügijuht, Estplast Tootmine",
  role: "Müügijuht",
  intro: "Aitan leida õige soojustuslahenduse ja arvutan koguse kaasa. Kirjuta või helista — vastan samal päeval.",
  quote: "Küsi pakkumist",
  call: "Helista",
  menu: "Menüü",
  close: "Sulge menüü",
  place: "Maardu · estplast.ee",
  share: "Jaga kontakti",
  copied: "Link kopeeritud",
  nav: ["Avaleht", "Tooted", "Kasulikku", "Uudised", "Meeskond", "Kust osta", "Päring"],
};

export const teamCards: Record<CardSlug, TeamCard> = {
  kert: {
    slug: "kert",
    firstName: "Kert",
    lastName: "Prants",
    phone: "+372 520 0681",
    email: "kert@estplast.ee",
    photo: "/images/team/kert-prants-card.jpg",
    langs: ["et", "en", "ru"],
    whatsapp: false,
    quote: "form",
    text: {
      et: KERT_ET,
      en: {
        badge: "Warmotech thermal profiles sales",
        eyebrow: "Talk to the sales manager",
        title: "Sales manager, Estplast Tootmine",
        role: "Sales manager",
        intro: "I help you find the right insulation solution and work out the quantities with you. Write or call — I reply the same day.",
        quote: "Ask for a quote",
        call: "Call",
        menu: "Menu",
        close: "Close menu",
        place: "Maardu · estplast.ee",
        share: "Share contact",
        copied: "Link copied",
        nav: ["Home", "Products", "Guides", "News", "Team", "Where to buy", "Enquiry"],
      },
      ru: {
        badge: "Продажи термопрофилей Warmotech",
        eyebrow: "Поговорите с менеджером",
        title: "Менеджер по продажам, Estplast Tootmine",
        role: "Менеджер по продажам",
        intro: "Помогу подобрать правильное утепление и вместе рассчитаю количество. Пишите или звоните — отвечу в тот же день.",
        quote: "Запросить цену",
        call: "Позвонить",
        menu: "Меню",
        close: "Закрыть меню",
        place: "Маарду · estplast.ee",
        share: "Поделиться контактом",
        copied: "Ссылка скопирована",
        nav: RU_NAV,
      },
    },
  },
  artis: {
    slug: "artis",
    firstName: "Artis",
    lastName: "Gaujers",
    phone: "+371 2917 1699",
    email: "artis.gaujers@finnfoam.lv",
    photo: "/images/team/artis-gaujers-card.jpg",
    linkedin: "https://linkedin.com/in/artis-gaujers-b49618247",
    langs: ["lv", "ru", "en"],
    whatsapp: false,
    quote: "email",
    text: {
      lv: {
        badge: "Warmotech termoprofilu tirdzniecība",
        eyebrow: "Jūsu pārdošanas inženieris",
        title: "Pārdošanas inženieris · Latvija",
        role: "Pārdošanas inženieris",
        intro: "Palīdzu atrast īsto siltumtehnisko risinājumu jūsu projekta vajadzībām. Sazinieties — ar prieku palīdzēšu.",
        quote: "Pieprasīt piedāvājumu",
        call: "Zvanīt",
        menu: "Izvēlne",
        close: "Aizvērt izvēlni",
        place: "Latvija · estplast.ee",
        share: "Dalīties ar kontaktu",
        copied: "Saite nokopēta",
        nav: ["Sākums", "Produkti", "Noderīgi", "Jaunumi", "Komanda", "Kur iegādāties", "Pieprasījums"],
      },
      en: {
        badge: "Warmotech thermal profiles sales",
        eyebrow: "Your sales engineer",
        title: "Sales engineer · Latvia",
        role: "Sales engineer",
        intro: "I help you find the right thermal solution for your project. Get in touch — I'm happy to help.",
        quote: "Ask for a quote",
        call: "Call",
        menu: "Menu",
        close: "Close menu",
        place: "Latvia · estplast.ee",
        share: "Share contact",
        copied: "Link copied",
        nav: ["Home", "Products", "Guides", "News", "Team", "Where to buy", "Enquiry"],
      },
      ru: {
        badge: "Продажи термопрофилей Warmotech",
        eyebrow: "Ваш инженер по продажам",
        title: "Инженер по продажам · Латвия",
        role: "Инженер по продажам",
        intro: "Помогу подобрать подходящее теплотехническое решение для вашего проекта. Свяжитесь со мной — с радостью помогу.",
        quote: "Запросить цену",
        call: "Позвонить",
        menu: "Меню",
        close: "Закрыть меню",
        place: "Латвия · estplast.ee",
        share: "Поделиться контактом",
        copied: "Ссылка скопирована",
        nav: RU_NAV,
      },
    },
  },
};

export const cardList: TeamCard[] = [teamCards.kert, teamCards.artis];

/** First language shown: Kert follows the site language; Artis opens in Latvian. */
export function initialCardLang(card: TeamCard, siteLang: CardLang): CardLang {
  const own = card.langs[0];
  if (!SITE_LANGS.includes(own)) return own;
  return card.langs.includes(siteLang) ? siteLang : own;
}

/** Public link to a card, used by the share buttons. */
export const cardUrl = (c: TeamCard) => `${SITE_URL}/${c.slug}`;

export const COMPANY_LINKEDIN = "https://www.linkedin.com/company/estplasttootmine/";
export const whatsappHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
export const fullName = (c: TeamCard) => `${c.firstName} ${c.lastName}`;

/** Leaf head() for a card page: the person's own photo as the share picture. */
export function cardHead(card: TeamCard) {
  const t = card.text[card.langs[0]]!;
  const title = `${fullName(card)} — ${t.role} | Estplast`;
  const img = `${SITE_URL}${card.photo}`;
  return {
    meta: [
      { title },
      { name: "description", content: `${t.intro} ${card.phone} · ${card.email}` },
      { property: "og:title", content: title },
      { property: "og:description", content: t.intro },
      { property: "og:type", content: "profile" },
      { property: "og:image", content: img },
      { property: "og:image:width", content: "738" },
      { property: "og:image:height", content: "845" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:image", content: img },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/${card.slug}` }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: fullName(card),
          jobTitle: t.role,
          telephone: card.phone.replace(/\s/g, ""),
          email: `mailto:${card.email}`,
          image: img,
          url: `${SITE_URL}/${card.slug}`,
          worksFor: { "@type": "Organization", name: "Estplast Tootmine OÜ", url: SITE_URL },
        }),
      },
    ],
  };
}
