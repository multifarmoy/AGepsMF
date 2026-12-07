import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/demoFable/lahendused")({ beforeLoad: () => { throw redirect({ to: "/products", statusCode: 301 }); } });
