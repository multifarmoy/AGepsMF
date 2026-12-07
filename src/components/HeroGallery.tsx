import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DEFAULT_HERO_SLIDES } from "@/components/HeroSlideshow";
import { linkedinPosts } from "@/content/linkedin-posts";

type Item = { url: string; label: string; group: string };

/** Photos already on the site that staff can reuse as hero slides. */
function galleryItems(): Item[] {
  const items: Item[] = [
    ...DEFAULT_HERO_SLIDES.map((s, i) => ({ url: s.url, label: `Avalehe slaid ${i + 1}`, group: "Avalehe slaidid" })),
    ...linkedinPosts.filter((p) => p.image).map((p) => ({ url: p.image as string, label: p.title.et, group: "Uudiste pildid" })),
    { url: "/images/kasulikku/Screenshot_14.png", label: "Kasulikku", group: "Kasulikku" },
  ];
  const seen = new Set<string>();
  return items.filter((it) => (seen.has(it.url) ? false : (seen.add(it.url), true)));
}

type Props = { open: boolean; onOpenChange: (o: boolean) => void; inUse: Set<string>; onAdd: (urls: string[]) => void };

export function HeroGallery({ open, onOpenChange, inUse, onAdd }: Props) {
  const items = useMemo(galleryItems, []);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const groups = [...new Set(items.map((i) => i.group))];
  const toggle = (url: string) => setPicked((p) => { const n = new Set(p); if (n.has(url)) n.delete(url); else n.add(url); return n; });
  const close = (o: boolean) => { if (!o) setPicked(new Set()); onOpenChange(o); };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vali galeriist</DialogTitle>
          <DialogDescription>Märgi pildid, mida soovid slaidideks lisada. „Kasutusel" tähistab pilte, mis on juba nimekirjas.</DialogDescription>
        </DialogHeader>
        {groups.map((g) => (
          <section key={g} className="space-y-2">
            <h3 className="text-sm font-bold uppercase tracking-wider">{g}</h3>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {items.filter((i) => i.group === g).map((it) => {
                const on = picked.has(it.url);
                return (
                  <li key={it.url}>
                    <label className={`block cursor-pointer overflow-hidden rounded-sm border-2 ${on ? "border-accent" : "border-border"}`}>
                      <div className="relative aspect-video bg-muted">
                        <img src={it.url} alt={it.label} loading="lazy" className="h-full w-full object-cover" />
                        <input type="checkbox" checked={on} onChange={() => toggle(it.url)} aria-label={`Vali ${it.label}`}
                          className="absolute left-2 top-2 h-5 w-5 accent-accent" />
                        {inUse.has(it.url) && <span className="absolute right-1 top-1 rounded-sm bg-background/90 px-1.5 py-0.5 text-xs font-bold">Kasutusel</span>}
                      </div>
                      <div className="truncate px-2 py-1 text-xs">{it.label}</div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <DialogFooter>
          <Button variant="outline" onClick={() => close(false)}>Loobu</Button>
          <Button disabled={!picked.size} onClick={() => { onAdd(items.filter((i) => picked.has(i.url)).map((i) => i.url)); close(false); }}>
            Lisa valitud ({picked.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
