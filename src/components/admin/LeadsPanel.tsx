import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { listSalesLeads, updateLeadStatus } from "@/lib/leads.functions";
import { listContactMessages } from "@/lib/admin.functions";
import { LEAD_LABELS, LEAD_STATUSES, leadsCsv, type LeadStatus } from "@/lib/leads";
import { Button } from "@/components/ui/button";

export const leadsOptions = queryOptions({ queryKey: ["sales-leads"], queryFn: () => listSalesLeads(), staleTime: 0 });
const contactOptions = queryOptions({ queryKey: ["contact-messages"], queryFn: () => listContactMessages(), staleTime: 0 });

const input = "mt-1 h-12 rounded-sm border border-border bg-background px-3";

/** Product quote requests with status follow-up + contact-form messages (PocketBase `inquiries`). */
export function LeadsPanel() {
  const { data } = useSuspenseQuery(leadsOptions);
  const contact = useQuery(contactOptions);
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<LeadStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<"quotes" | "contact">("quotes");

  const rows = data.leads.filter(
    (lead) =>
      (filter === "all" || lead.status === filter) &&
      `${lead.name} ${lead.email} ${lead.phone} ${lead.delivery_location} ${lead.product_name ?? ""} ${lead.id}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="mb-6 flex gap-2">
        <Button variant={view === "quotes" ? "default" : "outline"} onClick={() => setView("quotes")}>
          Hinnapäringud ({data.leads.length})
        </Button>
        <Button variant={view === "contact" ? "default" : "outline"} onClick={() => setView("contact")}>
          Kontaktivorm ({contact.data?.length ?? "…"})
        </Button>
      </div>

      {view === "contact" ? (
        <div className="space-y-4">
          {contact.isError && <p role="alert" className="font-bold">Sõnumeid ei saanud laadida.</p>}
          {contact.data && !contact.data.length && (
            <p className="border-y border-border py-12 text-lg">Kontaktivormi sõnumeid pole veel.</p>
          )}
          {contact.data?.map((m) => (
            <article key={m.id} className="rounded-sm border-2 border-border p-4">
              <h2 className="break-words text-xl font-bold">{m.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{new Date(m.created_at).toLocaleString("et-EE")}</p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                <a className="break-all font-semibold text-accent underline" href={`mailto:${m.email}`}>
                  {m.email}
                </a>
                {m.phone && (
                  <a className="font-semibold text-accent underline" href={`tel:${m.phone.replace(/\s/g, "")}`}>
                    {m.phone}
                  </a>
                )}
              </div>
              <p className="mt-4 whitespace-pre-wrap break-words">{m.message}</p>
            </article>
          ))}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-48 flex-1 text-sm font-semibold">
              Otsi
              <input value={search} onChange={(e) => setSearch(e.target.value)} className={`${input} w-full`} />
            </label>
            <label className="text-sm font-semibold">
              Staatus
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as LeadStatus | "all")}
                className={`${input} block`}
              >
                <option value="all">Kõik</option>
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {LEAD_LABELS[s]}
                  </option>
                ))}
              </select>
            </label>
            <Button
              variant="outline"
              className="h-12"
              onClick={() => {
                void queryClient.invalidateQueries({ queryKey: ["sales-leads"] });
                void queryClient.invalidateQueries({ queryKey: ["contact-messages"] });
              }}
            >
              <RefreshCw /> Värskenda
            </Button>
            <Button
              className="h-12"
              disabled={!rows.length}
              onClick={() => {
                const url = URL.createObjectURL(new Blob([leadsCsv(rows)], { type: "text/csv;charset=utf-8" }));
                const a = document.createElement("a");
                a.href = url;
                a.download = `estplast-paringud-${new Date().toISOString().slice(0, 10)}.csv`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 30000);
              }}
            >
              <Download /> CSV ({rows.length})
            </Button>
          </div>
          {error && <p role="alert" className="mt-4 font-bold">{error}</p>}
          <p className="my-5 text-sm text-muted-foreground">{rows.length} päringut · uuemad eespool</p>
          {!rows.length && <p className="border-y border-border py-12 text-lg">Päringuid ei leitud.</p>}
          <div className="space-y-4">
            {rows.map((lead) => (
              <article key={lead.id} className="rounded-sm border-2 border-border p-4">
                <div className="flex flex-wrap justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="break-words text-xl font-bold">{lead.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(lead.created_at).toLocaleString("et-EE")} · {lead.source}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                      <a className="break-all font-semibold text-accent underline" href={`mailto:${lead.email}`}>
                        {lead.email}
                      </a>
                      {lead.phone && (
                        <a className="font-semibold text-accent underline" href={`tel:${lead.phone.replace(/\s/g, "")}`}>
                          {lead.phone}
                        </a>
                      )}
                    </div>
                    {lead.delivery_location && <p className="mt-2">Tarne: {lead.delivery_location}</p>}
                  </div>
                  <label className="text-sm font-semibold">
                    Staatus
                    <select
                      aria-label={`Staatus: ${lead.name}`}
                      disabled={busy === lead.id}
                      value={lead.status}
                      className={`${input} block`}
                      onChange={async (event) => {
                        setBusy(lead.id);
                        setError("");
                        try {
                          await updateLeadStatus({ id: lead.id, status: event.target.value as LeadStatus });
                          await queryClient.invalidateQueries({ queryKey: ["sales-leads"] });
                          await queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
                        } catch {
                          setError("Staatust ei salvestatud. Proovi uuesti.");
                        } finally {
                          setBusy(null);
                        }
                      }}
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {LEAD_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {lead.note && <p className="mt-4 whitespace-pre-wrap break-words">{lead.note}</p>}
                {lead.calculation_summary && (
                  <details className="mt-4 border-t border-border pt-3">
                    <summary className="cursor-pointer font-semibold">Toote andmed</summary>
                    <pre className="mt-3 whitespace-pre-wrap break-words text-sm">{lead.calculation_summary}</pre>
                  </details>
                )}
                <p className="mt-4 break-all text-xs text-muted-foreground">Viide: {lead.id}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
