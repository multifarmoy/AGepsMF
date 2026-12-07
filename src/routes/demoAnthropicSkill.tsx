import { createFileRoute, redirect, Outlet } from "@tanstack/react-router";
export const Route = createFileRoute("/demoAnthropicSkill")({ beforeLoad: ({ location }) => { if (location.pathname.replace(/\/$/, "") === "/demoAnthropicSkill") throw redirect({ to: "/", statusCode: 301 }); }, component: Outlet });
