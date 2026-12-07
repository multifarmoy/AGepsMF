import { createFileRoute, redirect } from "@tanstack/react-router";

// Estonian alias for the factory page.
export const Route = createFileRoute("/tehas")({
  beforeLoad: () => { throw redirect({ to: "/factory", statusCode: 301 }); },
});
