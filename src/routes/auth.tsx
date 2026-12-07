import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { pb, isSalesUser } from "@/lib/pb";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Töölaua sisselogimine — Estplast" },
      { name: "description", content: "Estplasti müügimeeskonna sisselogimine." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (pb.authStore.isValid && isSalesUser()) {
      void navigate({ to: "/admin", replace: true });
    }
  }, [navigate]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const auth = await pb.collection("users").authWithPassword(email.trim().toLowerCase(), password);
      const role = (auth.record as { role?: string }).role;
      if (role !== "sales") {
        pb.authStore.clear();
        setError("Sellel kontol puudub müügimeeskonna ligipääs.");
        return;
      }
      await queryClient.invalidateQueries();
      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Vale e-post või parool. Proovi uuesti.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteLayout>
      <div className="container-editorial max-w-md py-20">
        <div className="rounded-sm border-2 border-border bg-card p-6 md:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">Estplast töölaud</p>
          <h1 className="mt-2 font-display text-3xl uppercase">Sisselogimine</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Ligipääs ainult Estplasti müügimeeskonna kontodele.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-semibold">
              E-post
              <input
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nimi@estplast.ee"
                className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base"
              />
            </label>
            <label className="block text-sm font-semibold">
              Parool
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 h-12 w-full rounded-sm border-2 border-border bg-background px-3 text-base"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm font-bold text-destructive">
                {error}
              </p>
            )}

            <Button type="submit" disabled={busy} className="h-12 w-full text-base font-bold uppercase">
              {busy ? "Logi sisse…" : "Logi sisse"}
            </Button>
          </form>
        </div>
      </div>
    </SiteLayout>
  );
}