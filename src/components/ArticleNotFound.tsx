import { Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";

export function ArticleNotFound() {
  return (
    <SiteLayout>
      <div className="container-editorial py-24 text-center">
        <h1 className="font-display text-4xl uppercase">404</h1>
        <p className="mt-4 text-lg text-muted-foreground">Sellist artiklit ei ole.</p>
        <Link to="/uudised" className="mt-8 inline-block font-bold uppercase tracking-wide text-accent">
          ← Uudised
        </Link>
      </div>
    </SiteLayout>
  );
}
