import { describe, expect, it } from "vitest";
import { extractKeywords, keywordCoverage } from "@/lib/keywords";
import { containsTerm } from "@/lib/text";
import { job } from "./helpers";

describe("palavras-chave", () => {
  it("extrai termos técnicos da vaga", () => {
    const keywords = extractKeywords(job);
    expect(keywords).toEqual(expect.arrayContaining(["typescript", "react", "node.js", "postgresql", "docker"]));
  });

  it("calcula cobertura e lista ausentes", () => {
    const result = keywordCoverage(["react", "docker", "kubernetes"], "Projetos em React com Docker.");
    expect(result.covered).toEqual(["react", "docker"]);
    expect(result.missing).toEqual(["kubernetes"]);
    expect(result.ratio).toBeCloseTo(2 / 3);
  });

  it("casa palavra inteira, sem acento e com símbolos", () => {
    expect(containsTerm("Experiência com C++ e Node.js", "c++")).toBe(true);
    expect(containsTerm("Experiência com Node.js", "node.js")).toBe(true);
    expect(containsTerm("javascript", "java")).toBe(false);
    expect(containsTerm("Informação", "informacao")).toBe(true);
  });
});
