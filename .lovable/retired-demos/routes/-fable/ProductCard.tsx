import { Link } from "@tanstack/react-router";
import { applications } from "./data";

type P = { slug: string; name: string; category: string; use: string; img: string };

export function ProductCard({ p }: { p: P }) {
  const app = applications.find((a) => a.id === p.category)?.name ?? p.category;
  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-border bg-card">
      <img src={p.img} alt={p.name} loading="lazy" className="aspect-[4/3] w-full bg-muted object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-accent">{app}</div>
        <h3 className="mt-1 text-xl font-bold">{p.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{p.use}</p>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
          {[["λD", "[kinnitamata]"], ["Survetugevus", "[kinnitamata]"], ["Paksus", "[kinnitamata]"]].map(([k, v]) => (
            <div key={k} className="rounded bg-muted px-2 py-1.5">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex gap-2 pt-5">
          <Link to="/demoFable/kontakt" search={{ toode: p.name }} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-accent px-4 text-sm font-semibold text-accent-foreground">
            Küsi pakkumist
          </Link>
          <Link to="/demoFable/dokumendid" className="inline-flex min-h-11 items-center justify-center rounded-md border border-border px-4 text-sm font-semibold">
            Dokumendid
          </Link>
        </div>
      </div>
    </article>
  );
}
