import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { supabase } from "@/integrations/supabase/client";
import { PageTracker } from "@/components/PageTracker";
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
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl uppercase text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-sm bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // The page language comes from the public address (/lv, /ru, /en or none); every head() reads it from context.
  beforeLoad: ({ location }) => ({ lang: splitLangPath(location.publicHref).lang }),
  head: ({ matches }) => {
    const leaf = matches[matches.length - 1] as { routeId: string; pathname: string; context?: { lang?: import("@/lib/lang-path").SiteLang } } | undefined;
    // Staff-made pages set their own canonical.
    const lh = leaf && leaf.routeId !== "/$slug" ? langHead(leaf.pathname, leaf.context?.lang ?? "et") : { meta: [], links: [] };
    return {
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "color-scheme", content: "light dark" },
      { title: "Estplast — parim EPS-soojustus" },
      { name: "description", content: "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile" },
      { property: "og:title", content: "Estplast — parim EPS-soojustus" },
      { name: "twitter:title", content: "Estplast — parim EPS-soojustus" },
      { property: "og:description", content: "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile" },
      { name: "twitter:description", content: "Estplast Tootmine OÜ — Eesti EPS-soojustusplaatide tootja. Kaasaegseimad lahendused karkassile, fassaadile, katusele, põrandale, vundamendile" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
      ...lh.meta,
    ],
    links: [
      ...lh.links,
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: leaf?.pathname.includes("/tooted/finnfoam") ? "/finnfoam-favicon.png" : "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Archivo+Black&display=swap",
      },
    ],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // The language in the address (/lv, /ru, /en) is declared in the server HTML too.
  const href = useRouterState({ select: (st) => st.location.publicHref });
  return (
    <html lang={splitLangPath(href).lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="carbon"){var r=document.documentElement;r.classList.add("dark");r.classList.toggle("carbon",t==="carbon");r.dataset.theme=t}}catch(e){}` }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <PageTracker />
          <Outlet />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
