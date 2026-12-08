import { describe, expect, it } from "vitest";
import { anthropicCompleter, generate, type Completer } from "@/lib/generate";
import { checkFidelity } from "@/lib/fidelity";
import { cases, fabricated, profile, referenceDate } from "./cases";

const apiKey = process.env.ANTHROPIC_API_KEY;
const live = Boolean(apiKey) && process.env.EVAL_MODE !== "recorded";
const mode = live ? "ao vivo" : "gravado";

describe(`evals de geração (${mode})`, () => {
  for (const item of cases) {
    const complete: Completer = live
      ? anthropicCompleter(apiKey as string, process.env.ANTHROPIC_MODEL || undefined)
      : async () => item.recorded;

    it(`${item.id}: schema válido, sem invenções e com cobertura mínima`, async () => {
      const report = await generate(complete, profile, item.job, referenceDate);
      expect(report.issues, JSON.stringify(report.issues)).toEqual([]);
      expect(report.coverage.ratio, `ausentes: ${report.coverage.missing.join(", ")}`).toBeGreaterThanOrEqual(
        item.minCoverage,
      );
    });
  }

  it("controle negativo: o verificador reprova uma saída com invenções", () => {
    const kinds = new Set(checkFidelity(profile, fabricated, referenceDate).map((i) => i.kind));
    for (const expected of ["unknown_skill", "unknown_employer", "role_mismatch", "date_mismatch", "unsupported_tech", "inflated_tenure", "unsupported_number"]) {
      expect(kinds.has(expected as never), expected).toBe(true);
    }
  });
});
