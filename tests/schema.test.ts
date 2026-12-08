import { describe, expect, it } from "vitest";
import { GenerationSchema, ProfileSchema, RequestSchema } from "@/lib/schema";
import { job, profile } from "./helpers";

describe("schemas", () => {
  it("aceita o perfil de exemplo", () => {
    expect(ProfileSchema.safeParse(profile).success).toBe(true);
  });

  it("rejeita data fora do formato AAAA-MM", () => {
    const broken = { ...profile, experience: [{ ...profile.experience[0], start: "03/2022" }] };
    expect(ProfileSchema.safeParse(broken).success).toBe(false);
  });

  it("rejeita vaga curta demais", () => {
    expect(RequestSchema.safeParse({ job: "oi", profile }).success).toBe(false);
    expect(RequestSchema.safeParse({ job, profile }).success).toBe(true);
  });

  it("rejeita saída sem carta", () => {
    expect(GenerationSchema.safeParse({ cv: {}, coverLetter: "" }).success).toBe(false);
  });
});
