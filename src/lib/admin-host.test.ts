import { describe, expect, it } from "vitest";
import { adminHostDecision } from "./admin-host";

describe("staff dashboard host", () => {
  it("opens the existing dashboard from the admin subdomain root", () => {
    expect(adminHostDecision("admin.estplast.ee", "/")).toEqual({ redirect: "/admin" });
  });

  it("keeps dashboard, sign-in, API and asset requests on the admin host", () => {
    expect(adminHostDecision("admin.estplast.ee:443", "/admin/lehed/123")).toBeNull();
    expect(adminHostDecision("admin.estplast.ee", "/auth")).toBeNull();
    expect(adminHostDecision("admin.estplast.ee", "/api/public/v1/envelope")).toBeNull();
    expect(adminHostDecision("admin.estplast.ee", "/assets/app.js")).toBeNull();
  });

  it("sends visitor pages from the admin host to the public site", () => {
    expect(adminHostDecision("admin.estplast.ee", "/ru/tooted", "?x=1")).toEqual({ redirect: "https://estplast.ee/ru/tooted?x=1" });
  });

  it("does not expose the dashboard on the production visitor host", () => {
    expect(adminHostDecision("www.estplast.ee", "/admin")).toEqual({ notFound: true });
    expect(adminHostDecision("estplastdemo.lovable.app", "/admin/paringud")).toEqual({ notFound: true });
  });

  it("leaves preview and localhost dashboard testing unchanged", () => {
    expect(adminHostDecision("id-preview--example.lovable.app", "/admin")).toBeNull();
    expect(adminHostDecision("localhost:8080", "/admin")).toBeNull();
  });
});
