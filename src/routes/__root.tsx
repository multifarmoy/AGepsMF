import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect } from "react";

import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { pb } from "@/lib/pb";
import { langHead, splitLangPath } from "@/lib/lang-path";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-muted/40 px-4">
      <div className="absolute inset-0 dashed-bg" aria-hidden />
      <div className="relative max-w-md text-center">
        <div className="text-sm font-bold uppercase tracking-[0.2em] text-accent">Estplast</div>
        <h1 className="mt-4 font-display text-7xl uppercase text-foreground">404</h1>
        <h2 className="mt-4 font-display text-2xl uppercase text-foreground">Lehte ei leitud</h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Seda lehte pole olemas või see on teise kohta kolinud.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex min-h-14 items-center justify-center rounded-sm bg-accent px-7 text-lg font-bold uppercase text-accent-foreground transition-opacity hover:opacity-90"
          >
            Avalehele
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: import("@tanstack/react-router").ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl uppercase text-foreground">Lehe laadimine ebaõnnestus</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Midagi läks valesti. Proovi uuesti või liigu avalehele.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-sm bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:opacity-90"
          >
            Proovi uuesti
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Avalehele
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: ({ location }) => ({ lang: splitLangPath(location.publicHref).lang }),
  head: ({ matches }) => {
    const leaf = matches[matches.length - 1] as
      | { routeId: string; pathname: string; context?: { lang?: import("@/lib/lang-path").SiteLang } }
      | undefined;
    const lh =
      leaf && leaf.routeId !== "/$slug"
        ? langHead(leaf.pathname, leaf.context?.lang ?? "et")
        : { meta: [], links: [] };
    return {
      meta: [
        { title: "Estplast — parim EPS-soojustus" },
        {
          name: "description",
          content:
            "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile",
        },
        { property: "og:title", content: "Estplast — parim EPS-soojustus" },
        { name: "twitter:title", content: "Estplast — parim EPS-soojustus" },
        {
          property: "og:description",
          content:
            "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile",
        },
        {
          name: "twitter:description",
          content:
            "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile",
        },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:type", content: "website" },
        ...lh.meta,
      ],
      links: [...lh.links],
    };
  },
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const publicHref = useRouterState({ select: (st) => st.location.publicHref });
  const pathname = useRouterState({ select: (st) => st.location.pathname });

  useEffect(() => {
    document.documentElement.lang = splitLangPath(publicHref).lang;
  }, [publicHref]);

  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (icon) {
      icon.href = pathname.includes("/tooted/finnfoam") ? "/finnfoam-favicon.png" : "/favicon.png";
    }
  }, [pathname]);

  useEffect(() => {
    return pb.authStore.onChange(() => {
      void router.invalidate();
      void queryClient.invalidateQueries();
    });
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <HeadContent />
      <ThemeProvider>
        <LanguageProvider>
          <Outlet />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
