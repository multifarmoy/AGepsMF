/// <reference path="../pb_data/types.d.ts" />

/**
 * Initial Estplast PocketBase schema (PocketBase v0.23+ / v0.26+).
 * Collections:
 *   - users (auth, extended with role="sales", public signup disabled)
 *   - inquiries (contact form + product quote requests)
 *   - news (quick posts with native file uploads)
 *   - hero_slides (homepage slideshow config + uploaded images)
 *   - products (Estplast EPS + Finnfoam XPS catalog with CRUD)
 *   - inventory_files (shared PDF, DWG, SVG, MD technical files)
 *   - pages (multilingual CMS pages with constrained row-layout sections)
 *   - texts (per-language guide text overrides)
 */
migrate(
  (app) => {
    const SALES_RULE = '@request.auth.id != "" && @request.auth.role = "sales"';

    // 1. Harden built-in `users` auth collection and add `role` field
    const users = app.findCollectionByNameOrId("users");
    if (!users.fields.getByName("role")) {
      users.fields.add(
        new SelectField({
          name: "role",
          values: ["sales"],
          maxSelect: 1,
          required: false,
        }),
      );
    }
    users.createRule = null; // Staff accounts are provisioned by superuser/CLI only
    users.listRule = "id = @request.auth.id";
    users.viewRule = "id = @request.auth.id";
    users.updateRule = "id = @request.auth.id";
    users.deleteRule = null;
    app.save(users);

    function upsertCollection(def) {
      let existing = null;
      try {
        existing = app.findCollectionByNameOrId(def.name);
      } catch {
        existing = null;
      }
      if (existing) return existing;
      const col = new Collection(def);
      app.save(col);
      return col;
    }

    // 2. inquiries (contact form + product quote requests)
    upsertCollection({
      name: "inquiries",
      type: "base",
      listRule: SALES_RULE,
      viewRule: SALES_RULE,
      createRule: "",
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "select", name: "kind", values: ["contact", "product"], maxSelect: 1, required: true },
        { type: "select", name: "status", values: ["new", "contacted", "quoted", "won", "lost"], maxSelect: 1, required: true },
        { type: "text", name: "status_updated_at" },
        { type: "text", name: "name", required: true, min: 1, max: 200 },
        { type: "email", name: "email", required: true },
        { type: "text", name: "phone", max: 200 },
        { type: "text", name: "delivery_location", max: 200 },
        { type: "text", name: "message", max: 5000 },
        { type: "text", name: "product_slug", max: 120 },
        { type: "text", name: "product_name", max: 200 },
        { type: "text", name: "product_summary", max: 3000 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: [
        "CREATE INDEX idx_inquiries_created ON inquiries (created)",
        "CREATE INDEX idx_inquiries_email_created ON inquiries (email, created)",
        "CREATE INDEX idx_inquiries_kind_status ON inquiries (kind, status)",
      ],
    });

    // 3. news (quick posts)
    upsertCollection({
      name: "news",
      type: "base",
      listRule: `published = true || (${SALES_RULE})`,
      viewRule: `published = true || (${SALES_RULE})`,
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "text", name: "slug", required: true, min: 2, max: 120 },
        { type: "text", name: "title", required: true, min: 3, max: 160 },
        { type: "select", name: "tag", values: ["uudis", "artikkel", "juhend"], maxSelect: 1, required: true },
        { type: "text", name: "body", required: true, max: 8000 },
        { type: "text", name: "link", max: 500 },
        {
          type: "file",
          name: "image_file",
          maxSelect: 1,
          maxSize: 2 * 1024 * 1024,
          mimeTypes: ["image/jpeg", "image/png", "image/webp"],
        },
        { type: "text", name: "image_url", max: 1000 },
        { type: "bool", name: "published" },
        { type: "text", name: "created_by", max: 64 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_news_slug ON news (slug)"],
    });

    // 4. hero_slides (singleton key="hero" + uploaded slide images)
    upsertCollection({
      name: "hero_slides",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "text", name: "key", required: true, max: 40 },
        { type: "select", name: "mode", values: ["slideshow", "shuffle", "single"], maxSelect: 1, required: true },
        { type: "number", name: "seconds", min: 1, max: 60 },
        { type: "number", name: "single_index", min: 0 },
        { type: "json", name: "slides", maxSize: 2 * 1024 * 1024 },
        {
          type: "file",
          name: "uploaded_images",
          maxSelect: 30,
          maxSize: 2 * 1024 * 1024,
          mimeTypes: ["image/jpeg", "image/png", "image/webp"],
        },
        { type: "text", name: "updated_by", max: 64 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_hero_slides_key ON hero_slides (key)"],
    });

    // 5. products (Estplast EPS + Finnfoam XPS)
    upsertCollection({
      name: "products",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "select", name: "brand", values: ["eps", "finnfoam_xps"], maxSelect: 1, required: true },
        { type: "text", name: "slug", required: true, min: 2, max: 120 },
        { type: "text", name: "name", required: true, min: 2, max: 200 },
        { type: "text", name: "category", max: 60 },
        { type: "text", name: "use", max: 500 },
        { type: "json", name: "use_i18n", maxSize: 100000 },
        { type: "text", name: "edge", max: 120 },
        { type: "json", name: "edge_i18n", maxSize: 100000 },
        { type: "json", name: "variants", maxSize: 100000 },
        { type: "text", name: "lambda_d", max: 40 },
        { type: "number", name: "compression_kpa" },
        { type: "text", name: "dimensions", max: 120 },
        { type: "json", name: "thicknesses", maxSize: 50000 },
        { type: "text", name: "thicknesses_text", max: 200 },
        { type: "json", name: "packages", maxSize: 200000 },
        { type: "text", name: "note", max: 1000 },
        {
          type: "file",
          name: "image_file",
          maxSelect: 1,
          maxSize: 5 * 1024 * 1024,
          mimeTypes: ["image/jpeg", "image/png", "image/webp"],
        },
        { type: "text", name: "image_url", max: 1000 },
        {
          type: "file",
          name: "technical_pdf_file",
          maxSelect: 1,
          maxSize: 25 * 1024 * 1024,
          mimeTypes: ["application/pdf"],
        },
        { type: "text", name: "technical_pdf_url", max: 1000 },
        { type: "text", name: "source_url", max: 1000 },
        { type: "text", name: "verified_at", max: 40 },
        { type: "number", name: "sort_order" },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_products_brand_slug ON products (brand, slug)"],
    });

    // 6. inventory_files (PDF, DWG, SVG, MD technical files)
    upsertCollection({
      name: "inventory_files",
      type: "base",
      listRule: "",
      viewRule: "",
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "text", name: "group", required: true, max: 120 },
        { type: "text", name: "code", max: 120 },
        { type: "text", name: "title", required: true, max: 300 },
        { type: "select", name: "status", values: ["kinnitatud", "kontrollimisel", "uus", "puudu"], maxSelect: 1, required: true },
        { type: "text", name: "note", max: 1000 },
        {
          type: "file",
          name: "files",
          maxSelect: 20,
          maxSize: 25 * 1024 * 1024,
        },
        { type: "json", name: "links", maxSize: 200000 },
        { type: "number", name: "sort_order" },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE INDEX idx_inventory_group ON inventory_files (`group`, sort_order)"],
    });

    // 7. pages (CMS pages with multilingual content + constrained row-layout sections)
    upsertCollection({
      name: "pages",
      type: "base",
      listRule: `published = true || (${SALES_RULE})`,
      viewRule: `published = true || (${SALES_RULE})`,
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "text", name: "slug", required: true, min: 2, max: 80 },
        { type: "bool", name: "published" },
        { type: "bool", name: "show_in_footer" },
        { type: "number", name: "sort_order" },
        {
          type: "file",
          name: "hero_image_file",
          maxSelect: 1,
          maxSize: 3 * 1024 * 1024,
          mimeTypes: ["image/jpeg", "image/png", "image/webp"],
        },
        { type: "text", name: "hero_image_url", max: 1000 },
        {
          type: "file",
          name: "slot_images",
          maxSelect: 40,
          maxSize: 3 * 1024 * 1024,
          mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
        },
        { type: "json", name: "content", maxSize: 2 * 1024 * 1024 },
        { type: "json", name: "sections", maxSize: 2 * 1024 * 1024 },
        { type: "text", name: "created_by", max: 64 },
        { type: "text", name: "updated_by", max: 64 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_pages_slug ON pages (slug)"],
    });

    // 8. texts (guide text overrides per page_key + lang)
    upsertCollection({
      name: "texts",
      type: "base",
      listRule: `page_key ~ "guide:%" || (${SALES_RULE})`,
      viewRule: `page_key ~ "guide:%" || (${SALES_RULE})`,
      createRule: SALES_RULE,
      updateRule: SALES_RULE,
      deleteRule: SALES_RULE,
      fields: [
        { type: "text", name: "page_key", required: true, max: 120 },
        { type: "select", name: "lang", values: ["et", "en", "ru", "lv"], maxSelect: 1, required: true },
        { type: "text", name: "title", max: 300 },
        { type: "text", name: "description", max: 600 },
        { type: "text", name: "body", max: 200000 },
        { type: "text", name: "updated_by", max: 64 },
        { type: "autodate", name: "created", onCreate: true, onUpdate: false },
        { type: "autodate", name: "updated", onCreate: true, onUpdate: true },
      ],
      indexes: ["CREATE UNIQUE INDEX idx_texts_key_lang ON texts (page_key, lang)"],
    });
  },
  (app) => {
    for (const name of ["texts", "pages", "inventory_files", "products", "hero_slides", "news", "inquiries"]) {
      try {
        app.delete(app.findCollectionByNameOrId(name));
      } catch {
        // ignore if already removed
      }
    }
  },
);
