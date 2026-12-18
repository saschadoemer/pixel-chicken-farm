// Guards the dependency direction for relative imports. Biome's noRestrictedImports
// (biome.json) checks package names; this test checks that a relative import never
// leaves its own building block, e.g. content reaching into ../../rules/src.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "..");
const packagesDir = join(root, "packages");

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    if (entry === "node_modules") return [];
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|mts|js|mjs)$/.test(entry) ? [path] : [];
  });
}

function relativeEscapes(packageDir: string): string[] {
  return sourceFiles(packageDir).flatMap((file) => {
    const text = readFileSync(file, "utf8");
    return [...text.matchAll(SPECIFIER)]
      .map((match) => match[1] ?? "")
      .filter((specifier) => specifier.startsWith("."))
      .filter((specifier) => {
        const target = resolve(dirname(file), specifier);
        return !(target + sep).startsWith(packageDir + sep);
      })
      .map((specifier) => `${relative(root, file)} imports ${specifier}`);
  });
}

const packages = readdirSync(packagesDir).filter((name) =>
  statSync(join(packagesDir, name)).isDirectory(),
);

describe("dependency direction", () => {
  it("finds the building blocks", () => {
    expect(packages).toEqual(expect.arrayContaining(["content", "rules"]));
  });

  it.each(packages)("relative imports of %s stay inside the package", (name) => {
    expect(relativeEscapes(join(packagesDir, name))).toEqual([]);
  });
});
