import { createFileRoute, redirect } from "@tanstack/react-router";

// Quick posting now lives in the staff dashboard.
export const Route = createFileRoute("/_authenticated/uudised-kiirpost")({
  beforeLoad: () => { throw redirect({ to: "/admin/uudised" }); },
});
