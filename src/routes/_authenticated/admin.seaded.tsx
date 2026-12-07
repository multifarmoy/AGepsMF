import { createFileRoute } from "@tanstack/react-router";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { clearFacebookSettings, saveFacebookSettings } from "@/lib/facebook.functions";
import { facebookStatusOptions } from "@/components/admin/QuickPostPanel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/admin/seaded")({
  head: () => ({ meta: [{ title: "Seaded — Estplast töölaud" }, { name: "description", content: "Staff integration settings." }, { property: "og:title", content: "Seaded — Estplast" }, { property: "og:description", content: "Integration settings." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: SettingsPage,
});

const field = "mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base";

function SettingsPage() {
  const qc = useQueryClient();
  const fb = useQuery(facebookStatusOptions);
  const save = useServerFn(saveFacebookSettings);
  const clear = useServerFn(clearFacebookSettings);
  const [pageId, setPageId] = useState("");
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSave(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { await save({ data: { pageId, token } }); setToken(""); setMsg("Salvestatud. Kiirpostituse „Jaga Facebookis” on nüüd kasutatav."); await qc.invalidateQueries({ queryKey: ["facebook-status"] }); }
    catch { setMsg("Ei salvestunud — lehe ID peab olema ainult numbrid ja võti vähemalt 20 märki."); }
    finally { setBusy(false); }
  }

  return (
    <section className="max-w-3xl space-y-8">
      <h1 className="font-display text-4xl uppercase">Seaded</h1>

      <form onSubmit={onSave} className="space-y-4 rounded-sm border-2 border-border p-5">
        <h2 className="font-display text-2xl uppercase">Facebooki leht</h2>
        <p className="text-muted-foreground">Kiirpostituse „Jaga Facebookis” avaldab uudise lingi Estplasti Facebooki lehel. Vaja on lehe ID-d ja <strong>lehe juurdepääsuvõtit</strong> (Page Access Token, õigused <span className="font-mono text-sm">pages_manage_posts</span> ja <span className="font-mono text-sm">pages_read_engagement</span>). Võti salvestatakse serveris ja seda ei näidata enam kunagi brauseris.</p>
        <div className="rounded-sm bg-muted p-3 text-sm" role="status">
          {fb.isLoading ? "Kontrollin…" : fb.data?.configured
            ? <>Ühendatud: leht <strong>{fb.data.pageId}</strong>, võti {fb.data.tokenHint}{fb.data.updatedAt ? ` · muudetud ${new Date(fb.data.updatedAt).toLocaleString("et-EE")}` : ""}{fb.data.source === "env" ? " · seadistatud serveri muutujatega" : ""}</>
            : "Pole veel ühendatud — lisa võti siis, kui Facebooki leht on valmis."}
        </div>
        <label className="block font-semibold">Facebooki lehe ID<input inputMode="numeric" className={field} value={pageId} onChange={(e) => setPageId(e.target.value.trim())} placeholder="nt 102345678901234" required /></label>
        <label className="block font-semibold">Lehe juurdepääsuvõti<input type="password" autoComplete="off" className={field} value={token} onChange={(e) => setToken(e.target.value)} placeholder="EAAB…" required /></label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Salvestan…" : "Salvesta"}</Button>
          {fb.data?.configured && fb.data.source === "admin" && <ConfirmAction trigger={<Button type="button" variant="outline">Eemalda ühendus</Button>} title="Eemaldada Facebooki ühendus?" description="Uudiseid ei saa enam Facebooki jagada enne, kui ühendus uuesti lisatakse." confirmLabel="Eemalda" onConfirm={async () => { await clear(); setMsg("Ühendus eemaldatud."); await qc.invalidateQueries({ queryKey: ["facebook-status"] }); }} />}
        </div>
        {msg && <p role="status" className="font-semibold">{msg}</p>}
        <details className="text-sm text-muted-foreground"><summary className="cursor-pointer font-semibold">Kust võtme saan?</summary><ol className="mt-2 list-decimal space-y-1 pl-5"><li>Loo developers.facebook.com all äri-tüüpi rakendus ja lisa sellele Estplasti leht.</li><li>Graph API Explorer → vali leht → küsi õigused pages_manage_posts ja pages_read_engagement.</li><li>Vaheta lühiajaline võti pikaajaliseks lehe võtmeks ja kleebi see siia.</li><li>Lehe ID on lehe „About / Teave” all või Graph API vastuses.</li></ol></details>
      </form>

      <div className="space-y-2 rounded-sm border-2 border-border p-5">
        <h2 className="font-display text-2xl uppercase">LinkedIn</h2>
        <p className="text-muted-foreground">„Jaga LinkedInis” postitab isikliku profiili nimel. Ettevõtte lehe nimel postitamine vajab LinkedInilt eraldi kinnitust (Community Management API).</p>
      </div>

      <div className="space-y-2 rounded-sm border-2 border-border p-5">
        <h2 className="font-display text-2xl uppercase">Ligipääs</h2>
        <p className="text-muted-foreground">Töölauale pääsevad ainult kinnitatud e-postiga kontod, mis on serveris müügimeeskonna nimekirjas. Uue kolleegi lisamiseks anna arendajale tema tööaadress.</p>
      </div>
    </section>
  );
}
