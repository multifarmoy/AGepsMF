import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Link2, Monitor, Plus, Smartphone, Tablet, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compressImage } from "@/lib/compress-image";
import {
  BLOCK_TYPE_LABEL,
  BLOCK_TYPES,
  createRow,
  LINK_KINDS,
  resizeRowPreset,
  ROW_PRESET_META,
  ROW_PRESETS,
  SURFACE_STYLE_LABEL,
  SURFACE_STYLES,
  type BlockType,
  type LinkKind,
  type PageRow,
  type PageSlot,
  type RowPreset,
  type SlotLink,
  type SurfaceStyle,
} from "@/lib/page-builder";
import { productsQueryOptions, type ManagedProduct } from "@/lib/products.pb";
import { inventoryQueryOptions, type ManagedInventoryItem } from "@/lib/inventory.pb";
import { listCmsPagesAdmin, type AdminCmsSummary } from "@/lib/cms.functions";
import { PageSectionsRenderer } from "@/components/PageSectionsRenderer";

const field = "mt-1 w-full rounded-sm border-2 border-border bg-background px-2.5 py-1.5 text-sm";
const labelCls = "block text-xs font-bold uppercase tracking-wider text-muted-foreground";

function SmartLinkPicker({
  value,
  onChange,
  pages,
  products,
  inventory,
  heading = "Link (valikuline)",
}: {
  value?: SlotLink;
  onChange: (next: SlotLink) => void;
  pages: AdminCmsSummary[];
  products: ManagedProduct[];
  inventory: ManagedInventoryItem[];
  heading?: string;
}) {
  const link: SlotLink = value ?? { kind: "none", href: "", label: "", newTab: false };
  const inventoryLinks = inventory.flatMap((item) =>
    item.links.map((l) => ({
      id: `${item.id}|${l.url}`,
      label: `${item.code ? `${item.code} · ` : ""}${item.title} (${l.label})`,
      url: l.url,
    })),
  );

  return (
    <div className="space-y-2 rounded-sm border border-border bg-muted/40 p-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <Link2 className="h-3.5 w-3.5" aria-hidden /> {heading}
        </span>
        <select
          aria-label={heading}
          value={link.kind}
          onChange={(e) => {
            const kind = e.target.value as LinkKind;
            onChange({ kind, href: kind === "none" ? "" : link.href, label: link.label, newTab: link.newTab });
          }}
          className="rounded-sm border border-border bg-background px-2 py-1 text-xs font-semibold"
        >
          {LINK_KINDS.map((k) => (
            <option key={k} value={k}>
              {{
                none: "Lingita",
                page: "Olemasolev leht (Lehed)",
                product: "Toode (Tooted)",
                inventory: "Fail / PDF (Inventuur)",
                custom: "Kohandatud URL",
              }[k]}
            </option>
          ))}
        </select>
      </div>

      {link.kind === "page" && (
        <select
          value={link.href}
          onChange={(e) => {
            const p = pages.find((x) => `/${x.slug}` === e.target.value);
            onChange({ ...link, href: e.target.value, label: link.label || p?.title || "" });
          }}
          className={field}
        >
          <option value="">— Vali leht —</option>
          <optgroup label="Põhilehed">
            <option value="/products">Tooted (EPS)</option>
            <option value="/tooted/finnfoam">Finnfoam XPS / PIR</option>
            <option value="/warmotech">Warmotech</option>
            <option value="/lahendused">Lahendused</option>
            <option value="/kasulikku">Kasulikku</option>
            <option value="/kontakt">Kontakt</option>
            <option value="/sellers">Meeskond</option>
            <option value="/resellers">Kust osta</option>
          </optgroup>
          {pages.length > 0 && (
            <optgroup label="Meie lehed (Lehed)">
              {pages.map((p) => (
                <option key={p.id} value={`/${p.slug}`}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </optgroup>
          )}
        </select>
      )}

      {link.kind === "product" && (
        <select
          value={link.href}
          onChange={(e) => {
            const p = products.find(
              (x) => (x.brand === "eps" ? `/products/${x.slug}` : `/tooted/finnfoam/${x.slug}`) === e.target.value,
            );
            onChange({ ...link, href: e.target.value, label: link.label || p?.name || "" });
          }}
          className={field}
        >
          <option value="">— Vali toode —</option>
          {products.map((p) => {
            const href = p.brand === "eps" ? `/products/${p.slug}` : `/tooted/finnfoam/${p.slug}`;
            return (
              <option key={p.id} value={href}>
                {p.name} ({p.brand === "eps" ? "EPS" : "Finnfoam XPS"})
              </option>
            );
          })}
        </select>
      )}

      {link.kind === "inventory" && (
        <select
          value={link.href}
          onChange={(e) => {
            const hit = inventoryLinks.find((x) => x.url === e.target.value);
            onChange({ ...link, href: e.target.value, label: link.label || hit?.label || "" });
          }}
          className={field}
        >
          <option value="">— Vali fail Inventuurist —</option>
          {inventoryLinks.map((item) => (
            <option key={item.id} value={item.url}>
              {item.label}
            </option>
          ))}
        </select>
      )}

      {link.kind === "custom" && (
        <input
          type="text"
          value={link.href}
          onChange={(e) => onChange({ ...link, href: e.target.value })}
          placeholder="https://... või /tooted/..."
          className={`${field} font-mono text-xs`}
        />
      )}

      {link.kind !== "none" && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <input
            type="text"
            value={link.label}
            onChange={(e) => onChange({ ...link, label: e.target.value })}
            placeholder="Lingi tekst (valikuline)"
            className="min-w-36 flex-1 rounded-sm border border-border bg-background px-2 py-1 text-xs"
          />
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
            <input
              type="checkbox"
              checked={link.newTab}
              onChange={(e) => onChange({ ...link, newTab: e.target.checked })}
              className="h-4 w-4"
            />
            Ava uuel vahelehel
          </label>
        </div>
      )}
    </div>
  );
}

export function PageRowBuilder({
  rows,
  onChange,
  pageTitle,
  pageLede,
}: {
  rows: PageRow[];
  onChange: (next: PageRow[]) => void;
  pageTitle: string;
  pageLede: string;
}) {
  const { data: products = [] } = useQuery(productsQueryOptions);
  const { data: inventory = [] } = useQuery(inventoryQueryOptions);
  const { data: pages = [] } = useQuery({
    queryKey: ["cms-admin", "list"],
    queryFn: listCmsPagesAdmin,
    staleTime: 60_000,
  });

  const [addingPreset, setAddingPreset] = useState(false);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [uploadError, setUploadError] = useState("");

  const addRow = (preset: RowPreset) => {
    onChange([...rows, createRow(preset)]);
    setAddingPreset(false);
  };

  const moveRow = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= rows.length) return;
    const copy = [...rows];
    [copy[index], copy[target]] = [copy[target]!, copy[index]!];
    onChange(copy);
  };

  const updateRow = (index: number, patch: Partial<PageRow>) => {
    onChange(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const updateSlot = (rowIdx: number, slotIdx: number, patch: Partial<PageSlot>) => {
    onChange(
      rows.map((r, i) =>
        i !== rowIdx
          ? r
          : {
              ...r,
              slots: r.slots.map((s, j) => (j === slotIdx ? { ...s, ...patch } : s)),
            },
      ),
    );
  };

  const removeRow = (index: number) => {
    onChange(rows.filter((_, i) => i !== index));
  };

  const previewWidth =
    viewport === "mobile" ? "max-w-[390px]" : viewport === "tablet" ? "max-w-[768px]" : "max-w-full";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border-2 border-border bg-muted/40 p-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider">Reapõhine paigutus ({rows.length} rida)</p>
          <p className="text-xs text-muted-foreground">
            Vali üks 5 kinnitatud veerupaigutusest ja täida lahtrid brändireeglite järgi. Mobiilis virnastuvad veerud automaatselt.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm" onClick={() => setAddingPreset((v) => !v)}>
            <Plus className="h-4 w-4" aria-hidden /> Lisa rida
          </Button>
        </div>
      </div>

      {addingPreset && (
        <div className="rounded-sm border-2 border-accent bg-card p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-accent">Vali rea veerupaigutus</p>
          <div className="grid gap-2 sm:grid-cols-5">
            {ROW_PRESETS.map((preset) => {
              const meta = ROW_PRESET_META[preset];
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => addRow(preset)}
                  className="flex flex-col items-center gap-2 rounded-sm border-2 border-border p-3 text-center transition-colors hover:border-accent hover:bg-muted"
                >
                  <div className={`grid w-full gap-1 ${meta.gridClass.replace("md:", "")}`}>
                    {meta.slotClasses.map((sc, idx) => (
                      <div key={idx} className={`h-6 rounded-sm bg-accent/25 ${sc.replace("md:", "")}`} />
                    ))}
                  </div>
                  <span className="font-mono text-xs font-bold">{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-sm font-bold text-destructive">
          {uploadError}
        </p>
      )}

      {rows.length === 0 ? (
        <div className="rounded-sm border-2 border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Ridu pole veel lisatud. Vajuta <strong>„+ Lisa rida”</strong>, et ehitada leht veergude kaupa (või kasuta allpool tavalist Markdowni).
        </div>
      ) : (
        <div className="space-y-5">
          {rows.map((row, rowIdx) => {
            const meta = ROW_PRESET_META[row.preset];
            return (
              <div key={row.id} className="space-y-3 rounded-sm border-2 border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-sm bg-muted px-2 py-0.5 font-mono text-xs font-bold">
                      Rida {rowIdx + 1}
                    </span>
                    <select
                      aria-label={`Rea ${rowIdx + 1} paigutus`}
                      value={row.preset}
                      onChange={(e) => updateRow(rowIdx, resizeRowPreset(row, e.target.value as RowPreset))}
                      className="rounded-sm border border-border bg-background px-2 py-1 font-mono text-xs font-bold"
                    >
                      {ROW_PRESETS.map((p) => (
                        <option key={p} value={p}>
                          {ROW_PRESET_META[p].label} ({ROW_PRESET_META[p].ratios})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={rowIdx === 0}
                      onClick={() => moveRow(rowIdx, -1)}
                      aria-label="Liiguta rida üles"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={rowIdx === rows.length - 1}
                      onClick={() => moveRow(rowIdx, 1)}
                      aria-label="Liiguta rida alla"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      onClick={() => removeRow(rowIdx)}
                      aria-label="Kustuta rida"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className={`grid gap-4 ${meta.gridClass}`}>
                  {row.slots.map((slot, slotIdx) => (
                    <div
                      key={slot.id}
                      className={`space-y-3 rounded-sm border border-border bg-background p-3 ${meta.slotClasses[slotIdx] ?? ""}`}
                    >
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className={labelCls}>
                          Ploki tüüp
                          <select
                            value={slot.type}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { type: e.target.value as BlockType })}
                            className={field}
                          >
                            {BLOCK_TYPES.map((bt) => (
                              <option key={bt} value={bt}>
                                {BLOCK_TYPE_LABEL[bt]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className={labelCls}>
                          Taust / kaart
                          <select
                            value={slot.surface}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { surface: e.target.value as SurfaceStyle })}
                            className={field}
                          >
                            {SURFACE_STYLES.map((st) => (
                              <option key={st} value={st}>
                                {SURFACE_STYLE_LABEL[st]}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {slot.type === "markdown" && (
                        <label className={labelCls}>
                          Tekst (Markdown — tabelid kerivad mobiilis automaatselt)
                          <textarea
                            rows={6}
                            value={slot.markdown ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { markdown: e.target.value })}
                            placeholder={"## Pealkiri\n\nTekst või | Tabel | Väärtus |"}
                            className={`${field} font-mono text-xs`}
                          />
                        </label>
                      )}

                      {slot.type === "image" && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {slot.imageUrl && (
                              <img src={slot.imageUrl} alt="" className="h-14 w-20 rounded-sm border object-cover" />
                            )}
                            <label className="cursor-pointer rounded-sm border-2 border-border px-2.5 py-1.5 text-xs font-bold hover:border-accent">
                              {slot.imageUrl ? "Vaheta pilt" : "Lae pilt (~300 KB)"}
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  e.target.value = "";
                                  if (!f) return;
                                  setUploadError("");
                                  try {
                                    const url = await compressImage(f);
                                    updateSlot(rowIdx, slotIdx, {
                                      imageUrl: url,
                                      imageAlt: slot.imageAlt || f.name.replace(/\.[^.]+$/, ""),
                                    });
                                  } catch (err) {
                                    setUploadError(err instanceof Error ? err.message : "Pildi lugemine ebaõnnestus");
                                  }
                                }}
                              />
                            </label>
                            {slot.imageUrl && (
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => updateSlot(rowIdx, slotIdx, { imageUrl: "" })}
                              >
                                Eemalda
                              </Button>
                            )}
                          </div>
                          <input
                            type="text"
                            value={slot.imageUrl?.startsWith("data:") ? "" : slot.imageUrl ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { imageUrl: e.target.value })}
                            placeholder="…või kleebi /assets/... või https:// pildi aadress"
                            className={field}
                          />
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={slot.imageAlt ?? ""}
                              onChange={(e) => updateSlot(rowIdx, slotIdx, { imageAlt: e.target.value })}
                              placeholder="Alt-tekst (ligipääsetavus)"
                              className={field}
                            />
                            <input
                              type="text"
                              value={slot.imageCaption ?? ""}
                              onChange={(e) => updateSlot(rowIdx, slotIdx, { imageCaption: e.target.value })}
                              placeholder="Pildi allkiri (valikuline)"
                              className={field}
                            />
                          </div>
                        </div>
                      )}

                      {slot.type === "drawing" && (
                        <div className="space-y-2">
                          <label className={labelCls}>
                            Vali sõlmjoonis / fail Inventuurist
                            <select
                              value={slot.inventoryId ?? ""}
                              onChange={(e) => {
                                const inv = inventory.find((x) => x.id === e.target.value);
                                if (!inv) return;
                                const preview =
                                  inv.links.find((l) => /\.(svg|png|jpe?g|webp)(\?|$)/i.test(l.url))?.url ?? "";
                                updateSlot(rowIdx, slotIdx, {
                                  inventoryId: inv.id,
                                  drawingCode: inv.code,
                                  drawingTitle: inv.title,
                                  drawingPreviewUrl: preview,
                                  drawingLinks: inv.links,
                                });
                              }}
                              className={field}
                            >
                              <option value="">— Vali Inventuurist —</option>
                              {inventory.map((inv) => (
                                <option key={inv.id} value={inv.id}>
                                  [{inv.group}] {inv.code ? `${inv.code} · ` : ""}
                                  {inv.title}
                                </option>
                              ))}
                            </select>
                          </label>
                          <input
                            type="text"
                            value={slot.drawingTitle ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { drawingTitle: e.target.value })}
                            placeholder="Joonise pealkiri"
                            className={field}
                          />
                        </div>
                      )}

                      {slot.type === "product" && (
                        <label className={labelCls}>
                          Vali toode kataloogist (Tooted)
                          <select
                            value={slot.productSlug ? `${slot.productBrand ?? "eps"}:${slot.productSlug}` : ""}
                            onChange={(e) => {
                              const [brand, slug] = e.target.value.split(":");
                              updateSlot(rowIdx, slotIdx, {
                                productBrand: (brand as "eps" | "finnfoam_xps") || "eps",
                                productSlug: slug || "",
                              });
                            }}
                            className={field}
                          >
                            <option value="">— Vali toode —</option>
                            <optgroup label="Estplast EPS">
                              {products
                                .filter((p) => p.brand === "eps")
                                .map((p) => (
                                  <option key={p.id} value={`eps:${p.slug}`}>
                                    {p.name} (λD {p.lambdaD})
                                  </option>
                                ))}
                            </optgroup>
                            <optgroup label="Finnfoam XPS">
                              {products
                                .filter((p) => p.brand === "finnfoam_xps")
                                .map((p) => (
                                  <option key={p.id} value={`finnfoam_xps:${p.slug}`}>
                                    {p.name}
                                  </option>
                                ))}
                            </optgroup>
                          </select>
                        </label>
                      )}

                      {slot.type === "cta" && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={slot.ctaEyebrow ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaEyebrow: e.target.value })}
                            placeholder="Ülapealkiri (nt Kontakt / Müük)"
                            className={field}
                          />
                          <input
                            type="text"
                            value={slot.ctaTitle ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaTitle: e.target.value })}
                            placeholder="Pealkiri (nt Küsi personaalset pakkumist)"
                            className={field}
                          />
                          <textarea
                            rows={3}
                            value={slot.ctaBody ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaBody: e.target.value })}
                            placeholder="Lühike selgitus…"
                            className={field}
                          />
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              type="text"
                              value={slot.ctaPhone ?? ""}
                              onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaPhone: e.target.value })}
                              placeholder="Telefon (+372 ...)"
                              className={field}
                            />
                            <input
                              type="email"
                              value={slot.ctaEmail ?? ""}
                              onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaEmail: e.target.value })}
                              placeholder="E-post (estplast@estplast.ee)"
                              className={field}
                            />
                          </div>
                          <input
                            type="text"
                            value={slot.ctaButtonText ?? ""}
                            onChange={(e) => updateSlot(rowIdx, slotIdx, { ctaButtonText: e.target.value })}
                            placeholder="Nupu tekst (nt Küsi pakkumist)"
                            className={field}
                          />
                        </div>
                      )}

                      <SmartLinkPicker
                        value={slot.link}
                        onChange={(next) => updateSlot(rowIdx, slotIdx, { link: next })}
                        pages={pages}
                        products={products}
                        inventory={inventory}
                        heading={slot.type === "cta" ? "Nupu link" : "Klikitav link"}
                      />
                    </div>
                  ))}
                </div>

                <SmartLinkPicker
                  value={row.rowLink}
                  onChange={(next) => updateRow(rowIdx, { rowLink: next })}
                  pages={pages}
                  products={products}
                  inventory={inventory}
                  heading="Rea alumine link (valikuline)"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Responsive Desktop / Tablet / Mobile Live Preview */}
      {rows.length > 0 && (
        <div className="space-y-3 rounded-sm border-2 border-dashed border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Reapõhise lehe eelvaade
            </span>
            <div className="inline-flex rounded-sm border border-border bg-background p-0.5" role="group" aria-label="Eelvaate seade">
              {(
                [
                  { id: "desktop", label: "Arvuti", Icon: Monitor },
                  { id: "tablet", label: "Tahvel", Icon: Tablet },
                  { id: "mobile", label: "Mobiil", Icon: Smartphone },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-bold ${
                    viewport === id ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden /> {label}
                </button>
              ))}
            </div>
          </div>

          <div className={`mx-auto w-full rounded-sm border border-border bg-background p-5 transition-all ${previewWidth}`}>
            <h2 className="font-display text-3xl uppercase leading-tight">{pageTitle || "Lehe pealkiri"}</h2>
            {pageLede && <p className="mt-2 text-lg text-muted-foreground">{pageLede}</p>}
            <div className="mt-6">
              <PageSectionsRenderer sections={rows} viewport={viewport} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
