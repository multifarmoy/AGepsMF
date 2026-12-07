import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Download, Mail, Phone, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { renderCmsMarkdown } from "@/lib/cms";
import {
  isSafeLinkHref,
  ROW_PRESET_META,
  SURFACE_CLASSES,
  type PageRow,
  type PageSlot,
  type SlotLink,
} from "@/lib/page-builder";
import { productsQueryOptions, type ManagedProduct } from "@/lib/products.pb";
import { inventoryQueryOptions, type ManagedInventoryItem } from "@/lib/inventory.pb";

function SmartLinkWrap({
  link,
  className,
  children,
}: {
  link?: SlotLink;
  className?: string;
  children: ReactNode;
}) {
  if (!link || link.kind === "none" || !isSafeLinkHref(link.href)) {
    return <div className={className}>{children}</div>;
  }
  const ext = link.newTab || /^https?:\/\//i.test(link.href);
  return (
    <a
      href={link.href}
      target={ext ? "_blank" : undefined}
      rel={ext ? "noopener noreferrer" : undefined}
      className={`block transition-colors hover:border-accent ${className ?? ""}`}
    >
      {children}
    </a>
  );
}

function DrawingSlotView({
  slot,
  inventory,
  dark,
}: {
  slot: PageSlot;
  inventory: ManagedInventoryItem[];
  dark: boolean;
}) {
  const [zoomOpen, setZoomOpen] = useState(false);
  const inv = slot.inventoryId ? inventory.find((i) => i.id === slot.inventoryId) : undefined;
  const title = slot.drawingTitle || inv?.title || "Sõlmjoonis";
  const code = slot.drawingCode || inv?.code || "";
  const links = slot.drawingLinks?.length ? slot.drawingLinks : inv?.links ?? [];
  const preview =
    slot.drawingPreviewUrl ||
    links.find((l) => /\.(svg|png|jpe?g|webp)(\?|$)/i.test(l.url))?.url ||
    "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          {code && (
            <span className={`font-mono text-xs font-bold uppercase tracking-widest ${dark ? "text-band-foreground/75" : "text-accent"}`}>
              {code}
            </span>
          )}
          <h3 className="font-display text-lg uppercase leading-snug">{title}</h3>
        </div>
      </div>

      {preview ? (
        <>
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            className="group relative block w-full overflow-hidden rounded-sm border border-border bg-white p-2 text-left transition-colors hover:border-accent"
            aria-label={`Suurenda joonist: ${title}`}
          >
            <img src={preview} alt={title} loading="lazy" className="max-h-72 w-full object-contain" />
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-background/95 px-2 py-1 text-xs font-bold text-foreground shadow-sm">
              <ZoomIn className="h-3.5 w-3.5" aria-hidden /> Suurenda
            </span>
          </button>
          <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
            <DialogContent className="max-w-5xl">
              <DialogTitle>{code ? `${code} · ` : ""}{title}</DialogTitle>
              <DialogDescription>Tehniline sõlmjoonis — suurem vaade.</DialogDescription>
              <div className="max-h-[75vh] overflow-auto rounded-sm border border-border bg-white p-3">
                <img src={preview} alt={title} className="mx-auto h-auto max-w-full" />
              </div>
              {links.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-sm border-2 border-border px-3 py-1.5 text-xs font-bold uppercase hover:border-accent"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden /> {l.label}
                    </a>
                  ))}
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <div className={`rounded-sm border border-dashed p-4 text-sm ${dark ? "border-band-foreground/40 text-band-foreground/80" : "border-border text-muted-foreground"}`}>
          Sõlmjoonise eelvaade puudub (saadaval allalaaditavate failidena).
        </div>
      )}

      {links.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 text-xs font-bold uppercase ${
                dark
                  ? "border-band-foreground/40 text-band-foreground hover:bg-band-foreground/10"
                  : "border-border text-accent hover:border-accent"
              }`}
            >
              <Download className="h-3.5 w-3.5" aria-hidden /> {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function ProductSlotView({
  slot,
  products,
  dark,
}: {
  slot: PageSlot;
  products: ManagedProduct[];
  dark: boolean;
}) {
  const prod = products.find(
    (p) => p.slug === slot.productSlug && (!slot.productBrand || p.brand === slot.productBrand),
  );
  if (!prod) {
    return (
      <p className={`text-sm ${dark ? "text-band-foreground/75" : "text-muted-foreground"}`}>
        Vali toode vasakult redaktorist.
      </p>
    );
  }
  const defaultHref = prod.brand === "eps" ? `/products/${prod.slug}` : `/tooted/finnfoam/${prod.slug}`;
  const effectiveLink: SlotLink =
    slot.link && slot.link.kind !== "none" && isSafeLinkHref(slot.link.href)
      ? slot.link
      : { kind: "product", href: defaultHref, label: prod.name, newTab: false };

  return (
    <SmartLinkWrap link={effectiveLink} className="group flex h-full flex-col gap-3">
      {prod.imageUrl && (
        <div className="aspect-[4/3] overflow-hidden rounded-sm bg-muted ring-1 ring-border">
          <img
            src={prod.imageUrl}
            alt={prod.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col">
        <span className={`text-xs font-bold uppercase tracking-widest ${dark ? "text-band-foreground/75" : "text-accent"}`}>
          {prod.brand === "eps" ? "Estplast EPS" : "Finnfoam XPS"}
        </span>
        <h3 className="mt-1 font-display text-xl uppercase leading-tight group-hover:underline">{prod.name}</h3>
        {prod.use && (
          <p className={`mt-2 text-sm leading-relaxed ${dark ? "text-band-foreground/85" : "text-muted-foreground"}`}>
            {prod.use}
          </p>
        )}
        <div className="mt-3 overflow-x-auto">
          <table className={`w-full border-collapse text-xs ${dark ? "text-band-foreground" : ""}`}>
            <tbody>
              {prod.lambdaD && (
                <tr className={`border-t ${dark ? "border-band-foreground/25" : "border-border"}`}>
                  <td className="py-1 pr-2 opacity-80">λD</td>
                  <td className="py-1 font-mono font-bold">{prod.lambdaD} W/(m·K)</td>
                </tr>
              )}
              {prod.compressionKPa && (
                <tr className={`border-t ${dark ? "border-band-foreground/25" : "border-border"}`}>
                  <td className="py-1 pr-2 opacity-80">Survetugevus</td>
                  <td className="py-1 font-mono font-bold">≥ {prod.compressionKPa} kPa</td>
                </tr>
              )}
              {prod.dimensions && (
                <tr className={`border-t ${dark ? "border-band-foreground/25" : "border-border"}`}>
                  <td className="py-1 pr-2 opacity-80">Mõõdud</td>
                  <td className="py-1 font-mono font-bold">{prod.dimensions} mm</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <span className={`mt-auto inline-flex items-center gap-1 pt-3 text-xs font-bold uppercase tracking-wider ${dark ? "text-band-foreground" : "text-accent"}`}>
          {effectiveLink.label || "Vaata toodet"} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>
    </SmartLinkWrap>
  );
}

function SlotView({
  slot,
  products,
  inventory,
}: {
  slot: PageSlot;
  products: ManagedProduct[];
  inventory: ManagedInventoryItem[];
}) {
  const dark = slot.surface === "dark-green";
  const surfaceClass = SURFACE_CLASSES[slot.surface] || SURFACE_CLASSES.default;

  if (slot.type === "markdown") {
    const html = renderCmsMarkdown(slot.markdown || "");
    const content = (
      <div
        className={`data-doc guide-article max-w-none [&_table]:min-w-full ${dark ? "[&_*]:text-band-foreground [&_a]:underline" : ""}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
    return (
      <SmartLinkWrap link={slot.link} className={`h-full min-w-0 ${surfaceClass}`}>
        {content}
      </SmartLinkWrap>
    );
  }

  if (slot.type === "image") {
    const figure = (
      <figure className="space-y-2">
        {slot.imageUrl ? (
          <img
            src={slot.imageUrl}
            alt={slot.imageAlt || ""}
            loading="lazy"
            className="w-full rounded-sm object-cover"
          />
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center rounded-sm border border-dashed border-border text-sm text-muted-foreground">
            Pilt lisamata
          </div>
        )}
        {slot.imageCaption && (
          <figcaption className={`text-xs ${dark ? "text-band-foreground/80" : "text-muted-foreground"}`}>
            {slot.imageCaption}
          </figcaption>
        )}
      </figure>
    );
    return (
      <SmartLinkWrap link={slot.link} className={`h-full min-w-0 ${surfaceClass}`}>
        {figure}
      </SmartLinkWrap>
    );
  }

  if (slot.type === "drawing") {
    return (
      <div className={`h-full min-w-0 ${surfaceClass}`}>
        <DrawingSlotView slot={slot} inventory={inventory} dark={dark} />
      </div>
    );
  }

  if (slot.type === "product") {
    return (
      <div className={`h-full min-w-0 ${surfaceClass}`}>
        <ProductSlotView slot={slot} products={products} dark={dark} />
      </div>
    );
  }

  // CTA / Contact card
  const hasCtaLink = !!slot.link && slot.link.kind !== "none" && isSafeLinkHref(slot.link.href);
  const ctaHref = hasCtaLink ? slot.link!.href : "/kontakt";
  const ctaExt = hasCtaLink && (slot.link!.newTab || /^https?:\/\//i.test(slot.link!.href));

  return (
    <div className={`flex h-full min-w-0 flex-col justify-between gap-4 ${surfaceClass}`}>
      <div>
        {slot.ctaEyebrow && (
          <p className={`text-xs font-bold uppercase tracking-widest ${dark ? "text-band-foreground/80" : "text-accent"}`}>
            {slot.ctaEyebrow}
          </p>
        )}
        <h3 className="mt-1 font-display text-2xl uppercase leading-tight">
          {slot.ctaTitle || "Küsi pakkumist"}
        </h3>
        {slot.ctaBody && (
          <p className={`mt-2 whitespace-pre-line text-base ${dark ? "text-band-foreground/90" : "text-muted-foreground"}`}>
            {slot.ctaBody}
          </p>
        )}
        {(slot.ctaPhone || slot.ctaEmail) && (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            {slot.ctaPhone && (
              <a href={`tel:${slot.ctaPhone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-1.5 underline">
                <Phone className="h-4 w-4" aria-hidden /> {slot.ctaPhone}
              </a>
            )}
            {slot.ctaEmail && (
              <a href={`mailto:${slot.ctaEmail}`} className="inline-flex items-center gap-1.5 underline">
                <Mail className="h-4 w-4" aria-hidden /> {slot.ctaEmail}
              </a>
            )}
          </div>
        )}
      </div>

      <div>
        <a
          href={ctaHref}
          target={ctaExt ? "_blank" : undefined}
          rel={ctaExt ? "noopener noreferrer" : undefined}
          className={`inline-flex min-h-11 items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-bold uppercase tracking-wide transition-opacity hover:opacity-90 ${
            dark ? "bg-band-foreground text-band" : "bg-accent text-accent-foreground"
          }`}
        >
          {slot.ctaButtonText || slot.link?.label || "Võta ühendust"}
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </a>
      </div>
    </div>
  );
}

/**
 * Renders constrained row-layout CMS sections.
 * `viewport` allows the admin editor to preview Desktop, Tablet (2-col/stacked), or Mobile (single-column) live.
 */
export function PageSectionsRenderer({
  sections,
  viewport = "desktop",
}: {
  sections: PageRow[];
  viewport?: "desktop" | "tablet" | "mobile";
}) {
  const { data: products = [] } = useQuery(productsQueryOptions);
  const { data: inventory = [] } = useQuery(inventoryQueryOptions);

  if (!sections.length) return null;

  return (
    <div className="space-y-8">
      {sections.map((row) => {
        const meta = ROW_PRESET_META[row.preset] ?? ROW_PRESET_META["1"];
        const gridClass =
          viewport === "mobile"
            ? "grid-cols-1"
            : viewport === "tablet"
              ? row.preset === "1"
                ? "grid-cols-1"
                : "grid-cols-1 sm:grid-cols-2"
              : meta.gridClass;

        const hasRowLink = !!row.rowLink && row.rowLink.kind !== "none" && isSafeLinkHref(row.rowLink.href);

        const rowBody = (
          <div className={`grid gap-6 ${gridClass}`}>
            {row.slots.map((slot, idx) => {
              const spanClass = viewport === "desktop" ? meta.slotClasses[idx] ?? "col-span-1" : "col-span-1";
              return (
                <div key={slot.id} className={`min-w-0 ${spanClass}`}>
                  <SlotView slot={slot} products={products} inventory={inventory} />
                </div>
              );
            })}
          </div>
        );

        if (hasRowLink) {
          const ext = row.rowLink!.newTab || /^https?:\/\//i.test(row.rowLink!.href);
          return (
            <div key={row.id} className="space-y-2">
              {rowBody}
              <div className="flex justify-end">
                <a
                  href={row.rowLink!.href}
                  target={ext ? "_blank" : undefined}
                  rel={ext ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-wide text-accent underline"
                >
                  {row.rowLink!.label || "Loe edasi"} <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
          );
        }

        return <div key={row.id}>{rowBody}</div>;
      })}
    </div>
  );
}
