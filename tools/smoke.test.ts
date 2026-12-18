import { PACKAGE as contentPackage } from "@pixel-chicken-farm/content";
import { PACKAGE as rulesPackage } from "@pixel-chicken-farm/rules";
import { describe, expect, it } from "vitest";

describe("workspace resolution", () => {
  it("resolves the content package", () => {
    expect(contentPackage).toBe("@pixel-chicken-farm/content");
  });

  it("resolves the rules package", () => {
    expect(rulesPackage).toBe("@pixel-chicken-farm/rules");
  });
});
