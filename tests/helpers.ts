import fs from "node:fs";
import path from "node:path";
import { GenerationSchema, ProfileSchema } from "@/lib/schema";

const root = path.resolve(import.meta.dirname, "..");
const load = (file: string) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));

export const profile = ProfileSchema.parse(load("examples/profile.json"));
export const goodOutput = GenerationSchema.parse(load("evals/fixtures/fullstack.json"));
export const badOutput = GenerationSchema.parse(load("evals/fixtures/fullstack-inventado.json"));
export const job = fs.readFileSync(path.join(root, "examples/job.txt"), "utf8");
export const now = new Date("2026-06-01T00:00:00Z");
