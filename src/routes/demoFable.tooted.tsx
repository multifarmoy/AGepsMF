import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/demoFable/tooted")({ beforeLoad: () => { throw redirect({ to: "/products", statusCode: 301 }); } });
