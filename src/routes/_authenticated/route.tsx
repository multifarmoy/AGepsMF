import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { pb } from "@/lib/pb";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    if (!pb.authStore.isValid) throw redirect({ to: "/auth" });
    try {
      await pb.collection("users").authRefresh();
    } catch {
      pb.authStore.clear();
      throw redirect({ to: "/auth" });
    }
  },
  component: Outlet,
});