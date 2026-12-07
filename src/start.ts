import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { adminHostDecision, isAdminHost } from "./lib/admin-host";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

const adminHostMiddleware = createMiddleware().server(async ({ next, request }) => {
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  if (request.method === "GET" || request.method === "HEAD") {
    const decision = adminHostDecision(host, url.pathname, url.search);
    if (decision && "notFound" in decision) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    if (decision && "redirect" in decision) return new Response(null, { status: 302, headers: { Location: decision.redirect, "Cache-Control": "no-store" } });
  }
  const result = await next();
  if (isAdminHost(host)) {
    try { result.response.headers.set("X-Robots-Tag", "noindex, nofollow"); }
    catch { /* Immutable asset responses are already covered by route metadata. */ }
  }
  return result;
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [errorMiddleware, adminHostMiddleware],
}));
