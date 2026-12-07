import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useTr } from "@/lib/i18n";

export function FinnfoamProductImage({ src, name }: { src: string; name: string }) {
  const tr = useTr();
  const alt = tr({
    et: `${name} – Finnfoami tootefoto`,
    en: `${name} – Finnfoam product photo`,
    ru: `${name} – фотография продукта Finnfoam`,
    lv: `${name} – Finnfoam produkta fotoattēls`,
  });
  return <div className="mb-3 aspect-[16/9] overflow-hidden rounded-sm border border-border bg-background">
    <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-contain p-2" />
  </div>;
}

/** Shared action order and sizing keep the XPS and PIR ranges visually identical. */
export function FinnfoamCardActions({ detailLink, priceLink, dopUrl, sourceUrl }: {
  detailLink: ReactNode;
  priceLink: ReactNode;
  dopUrl?: string | null;
  sourceUrl?: string;
}) {
  const tr = useTr();
  return <div className="mt-auto pt-3">
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline" className="h-auto min-h-9 whitespace-normal border-accent px-3 py-2 text-xs uppercase">{detailLink}</Button>
      <Button asChild className="h-auto min-h-9 whitespace-normal px-3 py-2 text-xs uppercase">{priceLink}</Button>
      {dopUrl && <Button asChild variant="outline" className="h-auto min-h-9 whitespace-normal px-3 py-2 text-xs uppercase"><a href={dopUrl} target="_blank" rel="noopener noreferrer">DoP ↗</a></Button>}
    </div>
    {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-semibold underline-offset-2 hover:underline">
      {tr({ et: "Tootja tooteleht", en: "Manufacturer’s product page", ru: "Страница товара производителя", lv: "Ražotāja produkta lapa" })} ↗
    </a>}
  </div>;
}
