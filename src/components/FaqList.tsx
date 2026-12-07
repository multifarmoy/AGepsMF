import { localizedFaq } from "@/content/faq";
import { useT } from "@/lib/i18n";

export function FaqList() {
  const { dictLang } = useT();
  const items = localizedFaq(dictLang);
  return (
    <div className="divide-y-2 divide-border border-y-2 border-border">
      {items.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold md:text-xl [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 break-words">{f.q}</span>
            <span aria-hidden className="shrink-0 text-2xl text-accent transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="pb-6 text-base leading-relaxed text-foreground/80 break-words md:text-lg">{f.a}{f.more && <> <a href={f.more.href} className="font-semibold text-accent hover:underline">{f.more.label} →</a></>}</p>
        </details>
      ))}
    </div>
  );
}
