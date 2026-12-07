import { createFileRoute, redirect } from "@tanstack/react-router";

// The sales enquiry list now lives in the staff dashboard.
export const Route = createFileRoute("/_authenticated/sales")({
  beforeLoad: () => { throw redirect({ to: "/admin/paringud" }); },
});
