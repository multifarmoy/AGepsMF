import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/demoFable/dokumendid")({ beforeLoad: () => { throw redirect({ to: "/documentation", statusCode: 301 }); } });
