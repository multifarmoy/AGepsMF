import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/SiteLayout";
import "@lovable.dev/cloud-auth-js/styles.css";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Sales sign-in — Estplast" }, { name: "description", content: "Authorized sales access to Estplast enquiries." }, { property: "og:title", content: "Sales sign-in — Estplast" }, { property: "og:description", content: "Private sales enquiry management." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});
function AuthPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => { if (data.user) { setSignedIn(true); void navigate({ to: "/admin" }); } }); }, [navigate]);
  return <SiteLayout><div className="container-editorial max-w-xl py-20"><h1 className="font-display text-4xl uppercase">Sales sign-in</h1><p className="mt-4 text-lg text-muted-foreground">Authorized Estplast sales accounts only.</p>
    <div className="mt-8 flex flex-col gap-3">{(["google", "lovable"] as const).map((provider) => <Button key={provider} disabled={busy} className={provider === "lovable" ? "lovable-auth-button h-14" : "h-14 text-lg"} onClick={async () => {
      setBusy(true); setError("");
      try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` }); if (result.error) { setError("Sign-in failed. Please try again."); return; } if (result.redirected) return; const { data } = await supabase.auth.getUser(); if (data.user) { setSignedIn(true); await navigate({ to: "/admin" }); } }
      catch { setError("Sign-in failed. Please try again."); } finally { setBusy(false); }
    }}>{provider === "google" ? "Sign in with Google" : "Sign in with Lovable"}</Button>)}
    <Button variant="outline" onClick={async () => { const { data } = await supabase.auth.getUser(); if (data.user) { setSignedIn(true); await navigate({ to: "/admin" }); } else setError("Please sign in first."); }}>Open staff dashboard</Button>
    {signedIn && <Button variant="outline" onClick={async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); setSignedIn(false); }}>Sign out</Button>}
    </div>{error && <p role="alert" className="mt-5 font-bold">{error}</p>}</div></SiteLayout>;
}