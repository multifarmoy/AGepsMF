# Separate staff address

`admin.estplast.ee` is routed to the existing `/admin` dashboard. The same sales-role checks, sign-in providers and data remain in force; no users or roles are created or changed.

## Address behaviour

- `admin.estplast.ee/` → `/admin`
- `/admin…`, `/auth`, APIs and static assets stay on the staff host.
- Visitor pages opened on the staff host redirect to `https://estplast.ee`.
- Production visitor hosts return 404 for `/admin…`.
- Lovable preview and localhost retain `/admin` for testing.
- Staff-host responses receive `X-Robots-Tag: noindex, nofollow`.

## Launch steps

1. Publish the app.
2. Connect both `estplast.ee` and `admin.estplast.ee` as custom domains for this same Lovable project.
3. Add the DNS records shown by the domain connection flow and wait for HTTPS certificates.
4. Test sign-in and sign-out on `https://admin.estplast.ee`, then confirm a non-staff account is still denied.

This is host routing, not a second deployment. A separate standby copy requires its own project/deployment and a deliberate, read-only or independently managed content strategy; routing alone cannot keep the dashboard available during a hosting outage.
