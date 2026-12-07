import type { BuiltLang } from "@/content/content";

export interface ContactPageCopy {
  eyebrow: string;
  title: string;
  lede: string;
  addressLabel: string;
  phoneLabel: string;
  emailLabel: string;
  formTitle: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  submit: string;
  sending: string;
  savedTitle: string;
  savedBody: string;
  savedNote: string;
  reference: string;
  newEnquiry: string;
  error: string;
  privacy: string;
  privacyLink: string;
}

const et: ContactPageCopy = {
  eyebrow: "Estplast Tootmine OÜ — Maardu, Eesti",
  title: "Kontakt",
  lede: "Küsi pakkumist, nõu või tehnilist infot — vastame esimesel võimalusel.",
  addressLabel: "Aadress",
  phoneLabel: "Telefon",
  emailLabel: "E-post",
  formTitle: "Kirjuta meile",
  name: "Nimi / ettevõte",
  email: "E-post",
  phone: "Telefon",
  message: "Sõnum",
  submit: "Saada päring",
  sending: "Saadan…",
  savedTitle: "Päring on saadetud.",
  savedBody: "Sinu sõnum on salvestatud ja müügimeeskond võtab sinuga ühendust sisestatud e-posti või telefoni kaudu.",
  savedNote: "Kiirema vastuse saamiseks helista otse müüjale.",
  reference: "Viide",
  newEnquiry: "Saada uus päring",
  error: "Päringu saatmine ebaõnnestus. Proovi uuesti; sinu andmed on alles.",
  privacy: "Kontaktandmeid kasutatakse päringule vastamiseks.",
  privacyLink: "Privaatsuspoliitika",
};

const en: ContactPageCopy = {
  eyebrow: "Estplast Tootmine OÜ — Maardu, Estonia",
  title: "Contact",
  lede: "Ask for a quote, advice or technical information — we reply as soon as possible.",
  addressLabel: "Address",
  phoneLabel: "Phone",
  emailLabel: "Email",
  formTitle: "Write to us",
  name: "Name / company",
  email: "Email",
  phone: "Phone",
  message: "Message",
  submit: "Send enquiry",
  sending: "Sending…",
  savedTitle: "Enquiry sent.",
  savedBody: "Your message is saved and our sales team will contact you via the email or phone you provided.",
  savedNote: "For a faster answer, call our salesperson directly.",
  reference: "Reference",
  newEnquiry: "Send another enquiry",
  error: "Sending failed. Please try again; your details are still here.",
  privacy: "Contact details are used only to answer your enquiry.",
  privacyLink: "Privacy policy",
};

const ru: ContactPageCopy = {
  eyebrow: "Estplast Tootmine OÜ — Маарду, Эстония",
  title: "Контакт",
  lede: "Запросите предложение, консультацию или техническую информацию — ответим при первой возможности.",
  addressLabel: "Адрес",
  phoneLabel: "Телефон",
  emailLabel: "Эл. почта",
  formTitle: "Напишите нам",
  name: "Имя / компания",
  email: "Эл. почта",
  phone: "Телефон",
  message: "Сообщение",
  submit: "Отправить запрос",
  sending: "Отправляю…",
  savedTitle: "Запрос отправлен.",
  savedBody: "Ваше сообщение сохранено, и отдел продаж свяжется с вами по указанной почте или телефону.",
  savedNote: "Для более быстрого ответа позвоните продавцу напрямую.",
  reference: "Номер",
  newEnquiry: "Отправить новый запрос",
  error: "Отправка не удалась. Попробуйте ещё раз; ваши данные сохранены.",
  privacy: "Контактные данные используются только для ответа на запрос.",
  privacyLink: "Политика конфиденциальности",
};

const lv: ContactPageCopy = {
  eyebrow: "Estplast Tootmine OÜ — Maardu, Igaunija",
  title: "Kontakti",
  lede: "Pieprasiet piedāvājumu, konsultāciju vai tehnisko informāciju — atbildēsim, cik ātri vien iespējams.",
  addressLabel: "Adrese",
  phoneLabel: "Tālrunis",
  emailLabel: "E-pasts",
  formTitle: "Rakstiet mums",
  name: "Vārds / uzņēmums",
  email: "E-pasts",
  phone: "Tālrunis",
  message: "Ziņa",
  submit: "Nosūtīt pieprasījumu",
  sending: "Sūta…",
  savedTitle: "Pieprasījums nosūtīts.",
  savedBody: "Jūsu ziņa ir saglabāta, un mūsu pārdošanas komanda sazināsies ar jums pa norādīto e-pastu vai tālruni.",
  savedNote: "Lai saņemtu atbildi ātrāk, zvaniet tieši pārdevējam.",
  reference: "Atsauce",
  newEnquiry: "Nosūtīt jaunu pieprasījumu",
  error: "Nosūtīšana neizdevās. Lūdzu, mēģiniet vēlreiz; jūsu dati ir saglabāti.",
  privacy: "Kontaktinformāciju izmantojam tikai, lai atbildētu uz jūsu pieprasījumu.",
  privacyLink: "Privātuma politika",
};

export const contactPageCopy: Record<BuiltLang, ContactPageCopy> & { lv: ContactPageCopy } = { et, en, ru, lv };
