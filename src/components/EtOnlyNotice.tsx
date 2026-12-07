import { useT } from "@/lib/i18n";

/** Shown to English/Russian visitors on pages whose content exists only in Estonian. */
export function EtOnlyNotice({ className = "" }: { className?: string }) {
  const { dictLang } = useT();
  if (dictLang === "et") return null;
  const text = dictLang === "ru"
    ? "Эта страница пока доступна только на эстонском языке. Вопросы — estplast@estplast.ee, ответим и по-русски."
    : "This page is currently available in Estonian only. Questions? Write to estplast@estplast.ee — we answer in English.";
  return <p role="note" lang={dictLang} className={`rounded-sm border-2 border-accent bg-card px-4 py-3 text-base font-semibold ${className}`}>{text}</p>;
}
