/** Staff dashboard address rules. Authentication and sales-role checks stay unchanged. */
export const ADMIN_PATH = "/admin";
export const ADMIN_PUBLIC_ORIGIN = "https://estplast.ee";

const PUBLIC_ONLY_HOSTS: ReadonlySet<string> = new Set([
  "estplast.ee",
  "www.estplast.ee",
  "estplastdemo.lovable.app",
]);

const bareHost = (host: string) => host.toLowerCase().split(":")[0]!;
const under = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

export function isAdminHost(host: string) {
  return bareHost(host).startsWith("admin.");
}

/** Server endpoints, build files and anything with a file extension are not visitor pages. */
function isResource(path: string) {
  if (/^\/(api|_|@|assets|src|node_modules)(\/|$)/.test(path)) return true;
  if (path === "/mcp") return true;
  return path.slice(path.lastIndexOf("/") + 1).includes(".");
}

export type AdminHostDecision = { redirect: string } | { notFound: true } | null;

/** admin.estplast.ee is a staff-only entry point; preview and localhost retain the existing URLs. */
export function adminHostDecision(host: string, pathname: string, search = ""): AdminHostDecision {
  const h = bareHost(host);
  const path = pathname || "/";
  if (PUBLIC_ONLY_HOSTS.has(h)) return under(path, ADMIN_PATH) ? { notFound: true } : null;
  if (!isAdminHost(h)) return null;
  if (path === "/") return { redirect: `${ADMIN_PATH}${search}` };
  if (isResource(path) || under(path, ADMIN_PATH) || under(path, "/auth")) return null;
  return { redirect: `${ADMIN_PUBLIC_ORIGIN}${path}${search}` };
}
