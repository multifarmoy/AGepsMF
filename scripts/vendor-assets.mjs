#!/usr/bin/env node
/**
 * Downloads all 108 Lovable R2 assets listed in scripts/vendor-assets-manifest.json
 * into public/assets/.
 *
 * Run once on a machine with internet access BEFORE shutting down
 * estplastdemo.lovable.app:
 *
 *   node scripts/vendor-assets.mjs
 *
 * Options:
 *   --force   Re-download files even if they already exist locally
 *   --dry-run Print planned downloads without fetching
 */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MANIFEST_PATH = resolve(ROOT, "scripts/vendor-assets-manifest.json");
const args = new Set(process.argv.slice(2));
const force = args.has("--force");
const dryRun = args.has("--dry-run");
const CONCURRENCY = 6;

const entries = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));

async function fetchWithRetry(url, attempts = 3) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, {
        redirect: "follow",
        headers: { "User-Agent": "EstplastAssetVendorizer/1.0" },
        signal: AbortSignal.timeout(30_000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) throw new Error("Empty response body");
      return { buf, contentType: res.headers.get("content-type") || "" };
    } catch (err) {
      lastErr = err;
      if (i < attempts) await new Promise((r) => setTimeout(r, i * 800));
    }
  }
  throw lastErr;
}

let skipped = 0;
let downloaded = 0;
const failures = [];
let cursor = 0;

async function worker() {
  while (cursor < entries.length) {
    const entry = entries[cursor++];
    const dest = resolve(ROOT, entry.targetPath);

    if (!force && existsSync(dest) && statSync(dest).size > 0) {
      skipped++;
      continue;
    }

    if (dryRun) {
      console.log(`[dry-run] ${entry.sourceUrl} -> ${entry.targetPath}`);
      continue;
    }

    try {
      const { buf } = await fetchWithRetry(entry.sourceUrl);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, buf);
      downloaded++;
      process.stdout.write(`✓ [${downloaded + skipped}/${entries.length}] ${entry.targetPath} (${Math.round(buf.length / 1024)} KB)\n`);
    } catch (err) {
      failures.push({ ...entry, error: String(err?.message || err) });
      process.stderr.write(`✗ FAILED ${entry.sourceUrl}: ${err?.message || err}\n`);
    }
  }
}

console.log(`Vendorizing ${entries.length} assets into public/assets/ ...`);
await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

console.log(`\nSummary: ${downloaded} downloaded, ${skipped} already present, ${failures.length} failed.`);
if (failures.length > 0) {
  console.error("\nFailed assets:");
  for (const f of failures) console.error(`  - ${f.sourceUrl} -> ${f.targetPath} (${f.error})`);
  process.exit(1);
}
