# Zone.ee VPS Deployment Runbook (Estplast.ee)

Zero-Node.js production architecture on Ubuntu/Debian VPS at **Zone.ee** (Pilveserver, recommended ≥ 4 GB RAM for Plausible ClickHouse + PocketBase + Caddy):

- **Caddy 2**: Auto-TLS (Let's Encrypt), serves static React `dist/` directly, isolates `estplast.ee` vs `admin.estplast.ee`, blocks PocketBase's native `/_/` UI externally, and first-party proxies Plausible (`/stats/*`).
- **PocketBase**: Single binary + SQLite (`pb_data`) for staff auth (`role = "sales"`), database, file storage (`inventory_files`, `products`, `news`, `hero_slides`, `pages`), spam/rate-limited `inquiries`, and `/sitemap-lehed.xml`.
- **Plausible CE**: Cookie-free self-hosted analytics (no cookie banners), embedded in `/admin/analytics`.

---

## 1. Local Pre-Cutover Build & Asset Vendorization

Run these once on a machine with internet access **while `estplastdemo.lovable.app` is still online**:

```bash
# 1. Install dependencies
npm install

# 2. Download all 108 Lovable .asset.json binaries into public/assets/
npm run vendor-assets

# 3. Review missing.md for any legacy estplast.ee/wp-content/... or /pdf/... URLs
#    and replace/upload them as needed before DNS cutover.

# 4. Configure frontend build variables
cp .env.example .env
# Edit .env: set VITE_SITE_URL=https://estplast.ee and VITE_PLAUSIBLE_EMBED_URL (after step 4 below)

# 5. Build static SPA + build-time Markdown/sitemap files into dist/
npm run build
```

---

## 2. Zone.ee DNS Setup

In Zone.ee DNS management for `estplast.ee`, create `A` (and optional `AAAA`) records pointing to your Zone.ee VPS IP:

| Hostname | Type | Value | Purpose |
|---|---|---|---|
| `estplast.ee` | `A` | `<VPS_IP>` | Public website |
| `www.estplast.ee` | `A` | `<VPS_IP>` | 301 redirect → `https://estplast.ee` |
| `admin.estplast.ee` | `A` | `<VPS_IP>` | Sales staff React dashboard (`/admin`, `noindex`) |
| `stats.estplast.ee` | `A` | `<VPS_IP>` | Self-hosted Plausible Analytics UI |

---

## 3. VPS Hardening & Podman Setup (Ubuntu 24.04)

```bash
# Firewall: allow only SSH, HTTP, HTTPS
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp
sudo ufw enable

# Install Podman + podman-compose (or Docker Engine + compose plugin)
sudo apt-get update && sudo apt-get install -y podman podman-compose fail2ban rsync

# Allow rootless Podman to bind ports 80/443 (if running rootless)
echo "net.ipv4.ip_unprivileged_port_start=80" | sudo tee /etc/sysctl.d/99-podman-ports.conf
sudo sysctl --system
loginctl enable-linger "$USER"
```

---

## 4. Deploy Stack on the Zone.ee VPS

```bash
sudo mkdir -p /opt/estplast && sudo chown "$USER:$USER" /opt/estplast
git clone <YOUR_REPO_URL> /opt/estplast
cd /opt/estplast

# Copy static React build into deploy/www/
rsync -avz --delete dist/ /opt/estplast/deploy/www/

# Create deploy/.env with strong secrets
cp deploy/.env.example deploy/.env
# Generate secrets:
#   openssl rand -base64 48   -> PLAUSIBLE_SECRET_KEY_BASE
#   openssl rand -base64 32   -> PLAUSIBLE_TOTP_VAULT_KEY
nano deploy/.env

# Start Caddy + PocketBase + Plausible
podman compose --env-file deploy/.env -f deploy/compose.yml up -d --build
```

---

## 5. Bootstrap PocketBase Superuser, Seed Data & Create Sales Accounts

PocketBase runs on `127.0.0.1:8090` (never exposed publicly). Create the initial superuser via CLI:

```bash
podman exec -it deploy-pocketbase-1 /pb/pocketbase superuser upsert admin@estplast.ee "STRONG_SUPERUSER_PASSWORD"
```

Seed the EPS & Finnfoam XPS products, inventory items, default hero slides, and provision each salesperson's account (with `role = "sales"`):

```bash
PB_URL=http://127.0.0.1:8090 \
PB_SUPERUSER_EMAIL=admin@estplast.ee \
PB_SUPERUSER_PASSWORD="STRONG_SUPERUSER_PASSWORD" \
node scripts/seed-pocketbase.mjs --create-staff myyk@estplast.ee "StrongStaffPassword123!" "Müügimeeskond"
```

Salespeople sign in **only** at `https://admin.estplast.ee/auth` using their email and password.

*(Optional SMTP)* To enable email alerts on new inquiries, open an SSH tunnel (`ssh -L 8090:127.0.0.1:8090 user@vps`), visit `http://127.0.0.1:8090/_/` → **Settings → Mail settings**, enter your Zone.ee SMTP credentials (`smtp.zone.ee:465` SSL), and ensure `NOTIFY_SALES_EMAIL` is set in `deploy/.env`.

---

## 6. Connect Self-Hosted Plausible to the Analüütika Tab

1. Open `https://stats.estplast.ee` and create the initial admin account.
2. Add site `estplast.ee` (timezone `Europe/Tallinn`).
3. Go to **Site Settings → Visibility → Shared Links → + New Link** (leave password blank for read-only iframe embed).
4. Copy the shared link URL, append `&embed=true&theme=system`, place it in `.env` as `VITE_PLAUSIBLE_EMBED_URL=...`, rebuild `dist/`, and sync `deploy/www/`.

---

## 7. Automated Daily Backups

```bash
chmod +x /opt/estplast/deploy/backup-pocketbase.sh
# Add daily 03:30 backup via crontab -e:
# 30 3 * * * /opt/estplast/deploy/backup-pocketbase.sh >> /var/log/estplast-backup.log 2>&1
```

---

## 8. Post-Deploy Verification Checklist

- [ ] `https://estplast.ee` loads with HTTPS, exact fonts, hero slides, EPS & Finnfoam XPS products, and zero 404 assets.
- [ ] `https://estplast.ee/admin`, `https://estplast.ee/auth`, and `https://estplast.ee/_/` all return **404**.
- [ ] `https://admin.estplast.ee/` redirects to `/admin` with `X-Robots-Tag: noindex, nofollow`, and `https://admin.estplast.ee/_/` returns **404**.
- [ ] Staff sign in at `https://admin.estplast.ee/auth` with Email + Password, test `+ Lisa toode`, upload a PDF in `Inventuur`, create a row-layout page in `Lehed`, and print `/admin/brand-passport`.
- [ ] Confirm Plausible tracks pageviews via first-party `/stats/api/event` with **zero cookies** set.
