import { products } from "@/content/content";

export const applications = [
  { id: "fassaad", name: "Fassaad", icon: "mdi:wall", desc: "Krohvitavad ja tuulutatud välisseinad." },
  { id: "katus", name: "Katus", icon: "mdi:home-roof", desc: "Lame- ja kaldkatuste soojustamine." },
  { id: "porand", name: "Põrand", icon: "mdi:floor-plan", desc: "Põrandad pinnasel ja vahelagedes." },
  { id: "vundament", name: "Vundament", icon: "mdi:home-floor-0", desc: "Perimeeter- ja sokliplaadid, suur survetugevus." },
  { id: "karkass", name: "Karkass", icon: "mdi:home-modern", desc: "Karkassseinad ja üldsoojustus." },
] as const;

export type AppId = (typeof applications)[number]["id"];

export const iconUrl = (icon: string, color = "%23124D2C") =>
  `https://api.iconify.design/${icon.replace(":", "/")}.svg?color=${color}`;

export { products };
