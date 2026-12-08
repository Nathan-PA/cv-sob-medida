import { describe, expect, it } from "vitest";
import { generate } from "@/lib/generate";
import { toMarkdown } from "@/lib/markdown";
import { goodOutput, job, now, profile } from "./helpers";

describe("generate", () => {
  it("valida a saída do modelo e devolve relatório", async () => {
    const report = await generate(async () => goodOutput, profile, job, now);
    expect(report.issues).toEqual([]);
    expect(report.coverage.ratio).toBeGreaterThan(0.6);
  });

  it("falha quando o modelo devolve algo fora do schema", async () => {
    await expect(generate(async () => ({ foo: 1 }), profile, job, now)).rejects.toThrow();
  });

  it("renderiza Markdown com currículo e carta", () => {
    const md = toMarkdown(profile.name, goodOutput);
    expect(md).toContain("# Ana Souza");
    expect(md).toContain("## Carta de apresentação");
  });
});
