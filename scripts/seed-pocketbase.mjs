#!/usr/bin/env node
/**
 * Idempotently seeds PocketBase with:
 *   - Estplast EPS (13) and Finnfoam XPS (8) products into `products`
 *   - SEED_INVENTORY technical drawings, datasheets and guides into `inventory_files`
 *   - Default hero slideshow config into `hero_slides`
 *   - Optionally creates a staff user (`sales` role) via CLI without opening /_/
 *
 * Usage:
 *   PB_URL=http://127.0.0.1:8090 \
 *   PB_SUPERUSER_EMAIL=admin@estplast.ee \
 *   PB_SUPERUSER_PASSWORD=your-password \
 *   node scripts/seed-pocketbase.mjs
 *
 * Optional staff provisioning:
 *   node scripts/seed-pocketbase.mjs --create-staff sales@estplast.ee "StrongPassword123!" "Müügiesindaja"
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PB_URL = (process.env.PB_URL || "http://127.0.0.1:8090").replace(/\/+$/, "");
const EMAIL = process.env.PB_SUPERUSER_EMAIL;
const PASSWORD = process.env.PB_SUPERUSER_PASSWORD;

if (!EMAIL || !PASSWORD) {
  console.error("Set PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD before running seed-pocketbase.mjs");
  process.exit(1);
}

async function pbFetch(path, opts = {}, token) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (token) headers.Authorization = token;
  const res = await fetch(`${PB_URL}${path}`, { ...opts, headers });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* plain text */ }
  if (!res.ok) throw new Error(`${opts.method || "GET"} ${path} -> ${res.status}: ${text.slice(0, 300)}`);
  return json;
}

const auth = await pbFetch("/api/collections/_superusers/auth-with-password", {
  method: "POST",
  body: JSON.stringify({ identity: EMAIL, password: PASSWORD }),
});
const token = auth.token;
console.log(`✓ Authenticated to ${PB_URL} as superuser`);

// Optional: create/update a sales staff user
const staffIdx = process.argv.indexOf("--create-staff");
if (staffIdx !== -1) {
  const [, staffEmail, staffPass, staffName = "Estplast müük"] = process.argv.slice(staffIdx);
  if (!staffEmail || !staffPass) {
    console.error("Usage: --create-staff <email> <password> [name]");
    process.exit(1);
  }
  const existing = await pbFetch(
    `/api/collections/users/records?filter=${encodeURIComponent(`email="${staffEmail.toLowerCase()}"`)}`,
    {},
    token,
  );
  if (existing.items.length > 0) {
    await pbFetch(
      `/api/collections/users/records/${existing.items[0].id}`,
      { method: "PATCH", body: JSON.stringify({ role: "sales", name: staffName, verified: true }) },
      token,
    );
    console.log(`✓ Updated existing staff account: ${staffEmail} (role=sales)`);
  } else {
    await pbFetch(
      "/api/collections/users/records",
      {
        method: "POST",
        body: JSON.stringify({
          email: staffEmail.toLowerCase(),
          password: staffPass,
          passwordConfirm: staffPass,
          name: staffName,
          role: "sales",
          verified: true,
        }),
      },
      token,
    );
    console.log(`✓ Created staff account: ${staffEmail} (role=sales)`);
  }
}

// Seed JSON data generated from repo catalog (scripts/pb-seed-data.json)
const seedData = JSON.parse(readFileSync(resolve(ROOT, "scripts/pb-seed-data.json"), "utf8"));

async function upsertByFilter(collection, filter, payload) {
  const list = await pbFetch(
    `/api/collections/${collection}/records?filter=${encodeURIComponent(filter)}&perPage=1`,
    {},
    token,
  );
  if (list.items.length > 0) return "exists";
  await pbFetch(`/api/collections/${collection}/records`, { method: "POST", body: JSON.stringify(payload) }, token);
  return "created";
}

let createdProducts = 0;
for (const prod of seedData.products) {
  const status = await upsertByFilter(
    "products",
    `brand="${prod.brand}" && slug="${prod.slug}"`,
    prod,
  );
  if (status === "created") createdProducts++;
}
console.log(`✓ Products: ${createdProducts} created (${seedData.products.length} total in seed)`);

let createdInv = 0;
for (const item of seedData.inventory_files) {
  const status = await upsertByFilter(
    "inventory_files",
    `group="${item.group.replace(/"/g, '\\"')}" && code="${item.code.replace(/"/g, '\\"')}"`,
    item,
  );
  if (status === "created") createdInv++;
}
console.log(`✓ Inventory files: ${createdInv} created (${seedData.inventory_files.length} total in seed)`);

const heroStatus = await upsertByFilter("hero_slides", 'key="hero"', seedData.hero_slides);
console.log(`✓ Hero slides config: ${heroStatus}`);
