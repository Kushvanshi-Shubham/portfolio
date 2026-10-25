import { isInternalPath, parsePath } from "@/lib/route";

describe("parsePath", () => {
  it("recognises every page", () => {
    expect(parsePath("/")).toEqual({ kind: "page", page: "home" });
    expect(parsePath("")).toEqual({ kind: "page", page: "home" });
    for (const page of ["projects", "experience", "skills", "about", "resume", "contact"]) {
      expect(parsePath(`/${page}`)).toEqual({ kind: "page", page });
      expect(parsePath(`/${page}/`)).toEqual({ kind: "page", page });
    }
  });

  it("reads project slugs", () => {
    expect(parsePath("/projects/srm-portal")).toEqual({ kind: "page", page: "projects", slug: "srm-portal" });
  });

  it("rejects anything else", () => {
    expect(parsePath("/projects/../../etc")).toEqual({ kind: "not-found" });
    expect(parsePath("//evil.example")).toEqual({ kind: "not-found" });
    expect(parsePath("/admin")).toEqual({ kind: "not-found" });
  });
});

describe("isInternalPath", () => {
  it("only allows same-origin paths", () => {
    expect(isInternalPath("/skills")).toBe(true);
    expect(isInternalPath("//evil.example")).toBe(false);
    expect(isInternalPath("https://evil.example")).toBe(false);
    expect(isInternalPath("javascript:alert(1)")).toBe(false);
  });
});
