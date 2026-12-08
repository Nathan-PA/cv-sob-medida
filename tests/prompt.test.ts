import { describe, expect, it } from "vitest";
import { buildPrompt } from "@/lib/prompt";
import { job, profile } from "./helpers";

describe("buildPrompt", () => {
  const { system, user } = buildPrompt(profile, job);

  it("inclui as regras contra invenção", () => {
    expect(system).toMatch(/Nunca invente/);
    expect(system).toMatch(/habilidade que não esteja/);
  });

  it("delimita perfil e vaga e marca a vaga como não confiável", () => {
    expect(user).toContain("<perfil>");
    expect(user).toContain("<vaga>");
    expect(system).toMatch(/não confiável/);
  });

  it("não vaza o perfil para o prompt de sistema", () => {
    expect(system).not.toContain(profile.name);
  });
});
