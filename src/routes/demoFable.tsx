import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
export const Route = createFileRoute("/demoFable")({ beforeLoad: ({ location }) => { if (location.pathname.replace(/\/$/, "") === "/demoFable") throw redirect({ to: "/", statusCode: 301 }); }, component: Outlet });
