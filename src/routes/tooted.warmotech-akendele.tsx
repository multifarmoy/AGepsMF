import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address — all Warmotech content now lives on /warmotech.
export const Route = createFileRoute("/tooted/warmotech-akendele")({
  beforeLoad: () => {
    throw redirect({ to: "/warmotech", statusCode: 301 });
  },
});
