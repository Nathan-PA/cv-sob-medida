import type { Generation, Profile } from "./schema";
import { containsTerm, normalize } from "./text";
import { TECH_VOCABULARY } from "./vocabulary";

export type IssueKind =
  | "unknown_skill"
  | "unknown_employer"
  | "role_mismatch"
  | "date_mismatch"
  | "unknown_institution"
  | "unsupported_tech"
  | "unsupported_number"
  | "inflated_tenure";

export interface FidelityIssue {
  kind: IssueKind;
  detail: string;
}

function profileText(profile: Profile): string {
  return [
    profile.headline,
    profile.summary,
    ...profile.skills,
    ...profile.experience.flatMap((e) => [e.company, e.role, ...e.highlights]),
    ...profile.education.flatMap((e) => [e.institution, e.degree]),
  ].join("\n");
}

function outputText(output: Generation): string {
  const { cv } = output;
  return [
    cv.headline,
    cv.summary,
    ...cv.skills,
    ...cv.experience.flatMap((e) => e.bullets),
    output.coverLetter,
  ].join("\n");
}

/** Anos de experiência sustentados pelas datas do perfil (soma simples dos períodos). */
export function tenureYears(profile: Profile, now: Date): number {
  const toMonths = (value: string) => {
    const [y, m] = value.split("-").map(Number);
    return y * 12 + (m - 1);
  };
  const nowMonths = now.getFullYear() * 12 + now.getMonth();
  const months = profile.experience.reduce((total, e) => {
    const end = e.end === "atual" ? nowMonths : toMonths(e.end);
    return total + Math.max(0, end - toMonths(e.start) + 1);
  }, 0);
  return months / 12;
}

function checkStructure(profile: Profile, output: Generation): FidelityIssue[] {
  const issues: FidelityIssue[] = [];
  const known = profileText(profile);

  for (const skill of output.cv.skills) {
    if (!containsTerm(known, skill)) {
      issues.push({ kind: "unknown_skill", detail: skill });
    }
  }

  for (const item of output.cv.experience) {
    const source = profile.experience.find((e) => normalize(e.company) === normalize(item.company));
    if (!source) {
      issues.push({ kind: "unknown_employer", detail: item.company });
      continue;
    }
    if (normalize(source.role) !== normalize(item.role)) {
      issues.push({ kind: "role_mismatch", detail: `${item.company}: ${item.role}` });
    }
    if (source.start !== item.start || source.end !== item.end) {
      issues.push({
        kind: "date_mismatch",
        detail: `${item.company}: ${item.start} a ${item.end} (perfil: ${source.start} a ${source.end})`,
      });
    }
  }

  for (const item of output.cv.education) {
    const found = profile.education.some((e) => normalize(e.institution) === normalize(item.institution));
    if (!found) issues.push({ kind: "unknown_institution", detail: item.institution });
  }
  return issues;
}

function checkClaims(profile: Profile, output: Generation, now: Date): FidelityIssue[] {
  const issues: FidelityIssue[] = [];
  const known = profileText(profile);
  const produced = outputText(output);

  for (const term of TECH_VOCABULARY) {
    if (containsTerm(produced, term) && !containsTerm(known, term)) {
      issues.push({ kind: "unsupported_tech", detail: term });
    }
  }

  const claimed = produced.matchAll(/\d+(?:[.,]\d+)?%?(?!\s*anos?\b)/gi);
  const knownNumbers = new Set(known.match(/\d+(?:[.,]\d+)?%?/g) ?? []);
  const seen = new Set<string>();
  for (const match of claimed) {
    const value = match[0];
    const after = produced.slice((match.index ?? 0) + value.length, (match.index ?? 0) + value.length + 6);
    if (/^\s*anos?\b/i.test(after) || seen.has(value)) continue;
    seen.add(value);
    if (!knownNumbers.has(value)) issues.push({ kind: "unsupported_number", detail: value });
  }

  const limit = Math.ceil(tenureYears(profile, now));
  for (const match of output.coverLetter.matchAll(/(\d+)\s*anos?\s+de\s+experi[eê]ncia/gi)) {
    if (Number(match[1]) > limit) {
      issues.push({ kind: "inflated_tenure", detail: `${match[1]} anos (perfil sustenta ~${limit})` });
    }
  }
  return issues;
}

/** Verificador determinístico: tudo que aparece na saída precisa ter respaldo no perfil. */
export function checkFidelity(profile: Profile, output: Generation, now: Date = new Date()): FidelityIssue[] {
  return [...checkStructure(profile, output), ...checkClaims(profile, output, now)];
}
