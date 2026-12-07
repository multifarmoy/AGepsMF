import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { isUnlocalized, langPath, splitLangPath } from "./lib/lang-path";

export const getRouter = () => {
  const queryClient = new QueryClient();
  // Current public address, read when links are built so they keep the page's language prefix.
  let current: { latestLocation?: { publicHref?: string } } | undefined;

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    rewrite: {
      // /ru/kkk → /kkk: one route serves every language; the language is read from the public address.
      input: ({ url }) => {
        const { lang, path } = splitLangPath(url.pathname);
        if (lang !== "et") url.pathname = path;
        return url;
      },
      // Links built on a /ru/… page stay in Russian.
      output: ({ url }) => {
        const { lang } = splitLangPath(current?.latestLocation?.publicHref ?? "/");
        if (lang !== "et" && !isUnlocalized(url.pathname)) url.pathname = langPath(lang, url.pathname);
        return url;
      },
    },
  });
  current = router;

  return router;
};
