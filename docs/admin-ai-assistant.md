# Staff AI content assistant

The page editor at `/admin/lehed` includes an AI content assistant for the `sales` role. It drafts, edits, translates, formats and improves metadata for CMS pages. It cannot modify the site's code, layout, users, roles or login.

## Review and publishing

1. Select the language tab and an action.
2. Add instructions when useful; a new draft requires a brief.
3. Generate a suggestion. This does not change the editor or the saved page.
4. Review the rendered suggestion. Apply it only to the selected language, or discard it.
5. Review the editor again and use **Salvesta**. Publication still follows the page's existing draft/public switch.

AI requests and returned content are processed on the server. Browser requests cannot select a provider URL, API key or arbitrary model. Provider prompts treat page text as untrusted content and disallow code execution and automatic publishing.

## Default: Lovable AI

No additional configuration is required. The integration uses the project's managed Lovable AI access and `openai/gpt-6.1-terra`, selected as the lower-cost model requested for this workflow.

The public Lovable account API does **not** expose sending prompts to Lovable's coding agent, reading its edits or writing project files. Consequently this feature does not attempt to turn site prompts into code deployments. Code changes remain in the Lovable editor; agent-driven changes from another supported tool use Lovable MCP.

## Optional OpenAI-compatible provider / LiteLLM

Set all three server-only environment variables together to override the default:

- `AI_ASSISTANT_BASE_URL`: HTTPS base URL, for example `https://llm.example.com/v1` (the path `/chat/completions` is appended).
- `AI_ASSISTANT_API_KEY`: the provider key, stored as a secret.
- `AI_ASSISTANT_MODEL`: the exact model identifier exposed by that provider.

The provider must support OpenAI-compatible chat completions and JSON-object responses. HTTP URLs, credentials embedded in URLs, redirects and browser-supplied endpoints are rejected. If only part of the configuration is present, the assistant reports itself unavailable and preserves the editor text.

Do not place these values in `VITE_*` variables or frontend code. After changing deployment secrets, redeploy/restart the server runtime before testing.

## Safety and recovery

- Access requires an authenticated staff member with the existing `sales` role.
- Input and output lengths are bounded; output must match the CMS content schema.
- Raw HTML and scripts remain escaped by the existing CMS Markdown renderer.
- Credits, permission, malformed-response and availability failures return safe staff messages without discarding typed content.
- Applying a suggestion changes one in-memory language only. No AI operation writes the database.
