import { describe, expect, it } from "vitest";
import { createRateLimiter, isSameOrigin } from "@/lib/guard";

describe("guard", () => {
  it("aceita só a mesma origem", () => {
    expect(isSameOrigin("http://localhost:3000", "localhost:3000")).toBe(true);
    expect(isSameOrigin("https://outro.site", "localhost:3000")).toBe(false);
    expect(isSameOrigin(null, "localhost:3000")).toBe(false);
  });

  it("limita chamadas por janela", () => {
    const limiter = createRateLimiter(2, 1000);
    expect(limiter.allow("a", 0)).toBe(true);
    expect(limiter.allow("a", 10)).toBe(true);
    expect(limiter.allow("a", 20)).toBe(false);
    expect(limiter.allow("b", 20)).toBe(true);
    expect(limiter.allow("a", 1500)).toBe(true);
  });
});
