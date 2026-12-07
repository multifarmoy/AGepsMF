import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/finnfoam")({
  beforeLoad: () => { throw redirect({ to: "/tooted/finnfoam", statusCode: 301 }); },
});
