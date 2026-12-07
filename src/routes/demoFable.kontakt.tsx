import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/demoFable/kontakt")({ beforeLoad: () => { throw redirect({ to: "/sellers", statusCode: 301 }); } });
