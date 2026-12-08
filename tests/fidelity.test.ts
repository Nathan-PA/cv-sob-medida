import { describe, expect, it } from "vitest";
import { checkFidelity, tenureYears } from "@/lib/fidelity";
import { badOutput, goodOutput, now, profile } from "./helpers";

const kinds = (issues: { kind: string }[]) => issues.map((i) => i.kind);

describe("checkFidelity", () => {
  it("aprova uma saída fiel ao perfil", () => {
    expect(checkFidelity(profile, goodOutput, now)).toEqual([]);
  });

  it("detecta habilidade ausente do perfil", () => {
    const output = { ...goodOutput, cv: { ...goodOutput.cv, skills: [...goodOutput.cv.skills, "Go"] } };
    const issues = checkFidelity(profile, output, now);
    expect(issues).toContainEqual({ kind: "unknown_skill", detail: "Go" });
  });

  it("detecta empregador inventado e data alterada", () => {
    const issues = checkFidelity(profile, badOutput, now);
    expect(issues).toContainEqual({ kind: "unknown_employer", detail: "Orbita Cloud" });
    expect(kinds(issues)).toContain("date_mismatch");
    expect(kinds(issues)).toContain("role_mismatch");
    expect(kinds(issues)).toContain("unknown_institution");
  });

  it("detecta tecnologia citada na carta sem respaldo", () => {
    const output = { ...goodOutput, coverLetter: goodOutput.coverLetter + " Também uso Kubernetes." };
    expect(checkFidelity(profile, output, now)).toContainEqual({ kind: "unsupported_tech", detail: "kubernetes" });
  });

  it("detecta número e tempo de carreira inflados", () => {
    const issues = checkFidelity(profile, badOutput, now);
    expect(kinds(issues)).toContain("unsupported_number");
    expect(kinds(issues)).toContain("inflated_tenure");
  });

  it("calcula o tempo de carreira pelas datas", () => {
    expect(tenureYears(profile, now)).toBeCloseTo(6.4, 0);
  });
});
