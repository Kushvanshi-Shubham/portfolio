import { isDarkBrand, orbitLogos, techMark } from "@/data/tech";
import { skills } from "@/data/profile";
import { projects } from "@/data/projects";

describe("tech logos", () => {
  it("resolves names as written in the content", () => {
    expect(techMark("Supabase (PostgreSQL)")?.title).toBe("Supabase");
    expect(techMark("SAP OData")?.title).toBe("SAP");
    expect(techMark("Node.js")?.kind).toBe("brand");
    expect(techMark("SQL Server")?.kind).toBe("generic");
  });

  it("has a mark for every skill and every featured project's stack", () => {
    const names = [...skills.flatMap((group) => group.items), ...projects.flatMap((project) => project.stack)];
    const missing = names.filter((name) => !techMark(name));
    expect(missing).toEqual([]);
  });

  it("flags near-black brand colours so they can switch colour on dark themes", () => {
    expect(isDarkBrand("000000")).toBe(true);
    expect(isDarkBrand("0A0A0A")).toBe(true);
    expect(isDarkBrand("61DAFB")).toBe(false);
  });

  it("orbits only real brand marks", () => {
    expect(orbitLogos.length).toBeGreaterThanOrEqual(8);
    for (const logo of orbitLogos) expect(logo.path.length).toBeGreaterThan(10);
  });
});
