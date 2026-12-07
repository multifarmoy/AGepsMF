import { ToolError } from "@lovable.dev/mcp-js";
import type { PublicAnswer } from "@/lib/public-api/eps-compare";

/** Turn a shared public-calculator answer into MCP content; input errors come back as caller-visible tool errors. */
export function toToolResult(r: PublicAnswer) {
  const text = JSON.stringify(r.body, null, 2);
  if (r.status !== 200) throw new ToolError(text);
  return { content: [{ type: "text" as const, text }] };
}

export const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false } as const;
