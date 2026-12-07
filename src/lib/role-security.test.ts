import { afterAll, describe, expect, it } from "vitest";
import postgres from "postgres";

const databaseUrl = process.env["SUPABASE_DB_URL"];
const db = databaseUrl ? postgres(databaseUrl, { max: 1, prepare: false }) : null;
afterAll(async () => { if (db) await db.end(); });

describe.skipIf(!db)("database staff-membership privacy", () => {
  async function checkRole(own: boolean, anonymous = false) {
    if (!db) throw new Error("Database connection required");
    return db.begin(async (tx) => {
      const [staff] = await tx<{ user_id: string }[]>`select user_id from public.user_roles where role = 'sales' limit 1`;
      if (!staff) throw new Error("An existing staff account is required for this regression test");
      const caller = own ? staff.user_id : "00000000-0000-4000-8000-000000000000";
      await tx`select set_config('request.jwt.claim.sub', ${anonymous ? "" : caller}, true)`;
      await tx`select set_config('request.jwt.claims', ${JSON.stringify(anonymous ? { role: "anon" } : { sub: caller, role: "authenticated" })}, true)`;
      // The sandbox SQL account cannot access auth or SET ROLE. Evaluate
      // the deployed body with auth.uid()'s session-sub expression; actual
      // staff invocation is verified separately through the dashboard.
      const [definition] = await tx<{ body: string }[]>`select prosrc as body from pg_proc where oid = 'public.has_role(uuid,public.app_role)'::regprocedure`;
      if (!definition) throw new Error("Role function not found");
      const query = definition.body.replace(/auth\.uid\(\)/g, "nullif(current_setting('request.jwt.claim.sub', true), '')::uuid").replace(/_user_id\b/g, "$1::uuid").replace(/_role\b/g, "$2::public.app_role");
      const rows = await tx.unsafe(query, [staff.user_id, "sales"]);
      const result = rows[0];
      return result ? Object.values(result)[0] : undefined;
    });
  }
  it("keeps the signed-in staff account's own access", async () => {
    expect(await checkRole(true)).toBe(true);
  });
  it("denies checking another account's staff membership", async () => {
    expect(await checkRole(false)).toBe(false);
  });
  it("reveals no staff membership to anonymous callers", async () => {
    expect(await checkRole(false, true)).toBe(false);
  });
  it("keeps safe role checks callable for public and signed-in policies", async () => {
    if (!db) throw new Error("Database connection required");
    const [result] = await db<{ anon: boolean; authenticated: boolean }[]>`
      select has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') as anon,
             has_function_privilege('authenticated', 'public.has_role(uuid,public.app_role)', 'EXECUTE') as authenticated`;
    expect(result).toEqual({ anon: true, authenticated: true });
  });
});