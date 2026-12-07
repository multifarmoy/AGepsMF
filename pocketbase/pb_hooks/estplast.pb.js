/// <reference path="../pb_data/types.d.ts" />

/**
 * Estplast PocketBase server hooks:
 * 1. Inquiries anti-spam honeypot, status enforcement, per-email rate limiting (5/hour), and optional SMTP alert.
 * 2. Reserved-slug enforcement on `pages` so staff pages can never shadow built-in routes.
 * 3. Dynamic `/sitemap-lehed.xml` route listing published staff CMS pages.
 */

const RESERVED_SLUGS = new Set([
  "admin", "andmed", "api", "artis", "assets", "auth", "brand", "brand-demo",
  "demo", "demoanthropicskill", "demofable", "documentation", "en", "esitlus",
  "fable", "factory", "finnfoam", "images", "kasulikku", "kert", "kkk",
  "kontakt", "lahendused", "lv", "privaatsuspoliitika", "products", "resellers",
  "robots.txt", "ru", "sales", "sellers", "sertifikaadid", "sitemap.xml",
  "sitemap-lehed.xml", "sooja-maja-pakett", "stats", "tehas", "testhero",
  "tooted", "uudised", "uudised-kiirpost", "warmotech",
]);

onRecordCreateRequest((e) => {
  const info = e.requestInfo();
  // 1. Honeypot: hidden "website" field must be empty
  if (info?.body?.website && String(info.body.website).trim() !== "") {
    throw new BadRequestError("Invalid submission");
  }

  // 2. Enforce initial workflow state regardless of caller payload
  e.record.set("status", "new");
  e.record.set("status_updated_at", new Date().toISOString());

  // 3. Rate limit: max 5 submissions per email address per hour
  const email = String(e.record.get("email") || "").trim().toLowerCase();
  e.record.set("email", email);
  if (email) {
    const oneHourAgo = new Date(Date.now() - 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);
    const recent = $app.findRecordsByFilter(
      "inquiries",
      "email = {:email} && created >= {:since}",
      "-created",
      6,
      0,
      { email, since: oneHourAgo },
    );
    if (recent.length >= 5) {
      throw new TooManyRequestsError("Liiga palju päringuid. Proovi tunni pärast uuesti.");
    }
  }

  e.next();

  // 4. Optional SMTP email notification to sales (configured in PocketBase Settings -> Mailer)
  const notifyTo = $os.getenv("NOTIFY_SALES_EMAIL");
  if (notifyTo) {
    try {
      const kind = e.record.getString("kind") === "product" ? "Tootepäring" : "Kontaktivorm";
      const name = e.record.getString("name");
      const phone = e.record.getString("phone");
      const loc = e.record.getString("delivery_location");
      const prod = e.record.getString("product_name");
      const msg = e.record.getString("message");
      const summary = e.record.getString("product_summary");
      const text = [
        `Uus ${kind.toLowerCase()} (Estplast.ee)`,
        `Nimi: ${name}`,
        `E-post: ${email}`,
        phone ? `Telefon: ${phone}` : "",
        loc ? `Tarnekoht: ${loc}` : "",
        prod ? `Toode: ${prod}` : "",
        "",
        msg || "",
        summary ? `\n--- Kokkuvõte ---\n${summary}` : "",
        "",
        `Vaata töölaual: https://admin.estplast.ee/admin/paringud`,
      ]
        .filter((l) => l !== "")
        .join("\n");

      const mail = new MailerMessage({
        from: {
          address: $app.settings().meta.senderAddress || "no-reply@estplast.ee",
          name: $app.settings().meta.senderName || "Estplast.ee",
        },
        to: [{ address: notifyTo }],
        subject: `[Estplast.ee] ${kind}: ${name}${prod ? ` (${prod})` : ""}`,
        text,
      });
      $app.newMailClient().send(mail);
    } catch (err) {
      $app.logger().error("Sales inquiry notification email failed", "error", String(err));
    }
  }
}, "inquiries");

onRecordUpdateRequest((e) => {
  const prev = e.record.original();
  if (prev && prev.getString("status") !== e.record.getString("status")) {
    e.record.set("status_updated_at", new Date().toISOString());
  }
  e.next();
}, "inquiries");

function validatePageSlug(e) {
  const slug = String(e.record.get("slug") || "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/.test(slug)) {
    throw new BadRequestError("Aadress peab sisaldama vähemalt 3 väiketähte, numbrit või sidekriipsu.");
  }
  if (RESERVED_SLUGS.has(slug)) {
    throw new BadRequestError("See aadress on saidi põhilehtede jaoks reserveeritud.");
  }
  e.record.set("slug", slug);
  e.next();
}

onRecordCreateRequest(validatePageSlug, "pages");
onRecordUpdateRequest(validatePageSlug, "pages");

routerAdd("GET", "/sitemap-lehed.xml", (e) => {
  const site = ($os.getenv("SITE_URL") || "https://estplast.ee").replace(/\/+$/, "");
  const rows = $app.findRecordsByFilter("pages", "published = true", "sort_order,slug", 500, 0);
  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const urls = rows
    .map((r) => {
      const slug = esc(r.getString("slug"));
      const lastmod = String(r.getString("updated") || new Date().toISOString()).slice(0, 10);
      return `  <url><loc>${site}/${slug}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  e.response.header().set("Content-Type", "application/xml; charset=utf-8");
  e.response.header().set("Cache-Control", "public, max-age=600");
  return e.string(200, xml);
});
