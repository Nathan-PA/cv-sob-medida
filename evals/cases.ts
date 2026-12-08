import fs from "node:fs";
import path from "node:path";
import { GenerationSchema, ProfileSchema, type Generation, type Profile } from "@/lib/schema";

const root = path.resolve(import.meta.dirname, "..");
const readJson = (file: string): unknown => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

export interface EvalCase {
  id: string;
  job: string;
  /** Saída gravada de uma execução real, usada quando não há chave de API. */
  recorded: Generation;
  minCoverage: number;
}

export const profile: Profile = ProfileSchema.parse(readJson("examples/profile.json"));

export const referenceDate = new Date("2026-06-01T00:00:00Z");

export const cases: EvalCase[] = [
  {
    id: "fullstack",
    job: fs.readFileSync(path.join(root, "examples/job.txt"), "utf8"),
    recorded: GenerationSchema.parse(readJson("evals/fixtures/fullstack.json")),
    minCoverage: 0.6,
  },
];

/** Controle negativo: uma saída com invenções que o verificador precisa reprovar. */
export const fabricated: Generation = GenerationSchema.parse(readJson("evals/fixtures/fullstack-inventado.json"));
