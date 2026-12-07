import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/demoAnthropicSkill/tehas")({ beforeLoad: () => { throw redirect({ to: "/sellers", statusCode: 301 }); } });
