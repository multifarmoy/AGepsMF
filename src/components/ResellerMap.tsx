import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap } from "leaflet";
import { LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTr } from "@/lib/i18n";

export type ResellerPin = {
  name: string;
  address: string;
  phone: string;
  email?: string;
  href?: string;
  latitude: number;
  longitude: number;
};

export function ResellerMap({ pins }: { pins: ResellerPin[] }) {
  const tr = useTr();
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const [failed, setFailed] = useState(false);
  const labels = {
    map: tr({ et: "Kauplused kaardil", en: "Shops on the map", ru: "Магазины на карте", lv: "Veikali kartē" }),
    all: tr({ et: "Kõik kauplused", en: "All shops", ru: "Все магазины", lv: "Visi veikali" }),
    website: tr({ et: "Koduleht ↗", en: "Website ↗", ru: "Сайт ↗", lv: "Mājaslapa ↗" }),
    directions: tr({ et: "Teekond ↗", en: "Directions ↗", ru: "Маршрут ↗", lv: "Maršruts ↗" }),
    error: tr({ et: "Kaart pole hetkel saadaval. Kaupluste kontaktid leiad allpool.", en: "The map is currently unavailable. Shop contacts are listed below.", ru: "Карта сейчас недоступна. Контакты магазинов приведены ниже.", lv: "Karte pašlaik nav pieejama. Veikalu kontakti ir zemāk." }),
  };
  const fit = () => {
    if (pins.length) mapRef.current?.fitBounds(pins.map((p) => [p.latitude, p.longitude] as [number, number]), { padding: [28, 28], maxZoom: 14 });
  };
  useEffect(() => {
    let disposed = false;
    let map: LeafletMap | null = null;
    setFailed(false);
    void import("leaflet").then((L) => {
      if (disposed || !container.current) return;
      map = L.map(container.current, { scrollWheelZoom: false });
      mapRef.current = map;
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
        maxZoom: 19,
      }).addTo(map);
      const grouped = new Map<string, ResellerPin[]>();
      for (const pin of pins) {
        const key = `${pin.latitude},${pin.longitude}`;
        grouped.set(key, [...(grouped.get(key) ?? []), pin]);
      }
      for (const shops of grouped.values()) {
        const first = shops[0];
        if (!first) continue;
        const popup = document.createElement("div");
        for (const shop of shops) {
          const item = document.createElement("div");
          item.className = "reseller-popup-item";
          const name = document.createElement("strong");
          name.textContent = shop.name;
          const address = document.createElement("span");
          address.textContent = shop.address;
          item.append(name, address);
          const link = (text: string, href: string, external = false) => {
            const a = document.createElement("a");
            a.textContent = text;
            a.href = href;
            if (external) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
            item.append(a);
          };
          link(shop.phone, `tel:${shop.phone.replace(/\s/g, "")}`);
          if (shop.email) link(shop.email, `mailto:${shop.email}`);
          if (shop.href) link(labels.website, shop.href, true);
          link(labels.directions, `https://www.openstreetmap.org/directions?to=${shop.latitude}%2C${shop.longitude}`, true);
          popup.append(item);
        }
        L.marker([first.latitude, first.longitude], {
          title: shops.map((s) => `${s.name} — ${s.address}`).join("; "),
          alt: shops.map((s) => s.name).join(" / "),
          icon: L.divIcon({ className: "reseller-pin", html: "", iconSize: [24, 24], iconAnchor: [12, 12] }),
        }).bindPopup(popup, { maxWidth: 280 }).addTo(map);
      }
      if (pins.length) map.fitBounds(pins.map((p) => [p.latitude, p.longitude] as [number, number]), { padding: [28, 28], maxZoom: 14 });
      else map.setView([58.7, 25.2], 7);
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; map?.remove(); mapRef.current = null; };
  }, [pins, labels.website, labels.directions]);
  return <section className="container-editorial pt-10" aria-label={labels.map}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-2xl uppercase">{labels.map}</h2>
      <Button variant="outline" size="sm" onClick={fit}><LocateFixed aria-hidden />{labels.all}</Button>
    </div>
    {failed && <p role="status" className="mb-3 text-muted-foreground">{labels.error}</p>}
    <div ref={container} className="reseller-map overflow-hidden rounded-sm border-2 border-border" aria-label={labels.map} />
  </section>;
}