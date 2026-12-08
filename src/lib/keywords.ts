import { containsTerm, normalize } from "./text";
import { TECH_VOCABULARY } from "./vocabulary";

const STOPWORDS = new Set(
  ("para com uma dos das que por mais como sobre entre ser ter tem sua seu nos nas aos ou e de da do em no na um os as se a o " +
    "the and for with you our are will your have this that from experience work team vaga empresa " +
    "requisitos desejavel diferencial responsabilidades atividades conhecimento experiencia trabalho equipe").split(" "),
);

/** Termos da vaga: vocabulário técnico presente no texto mais as palavras mais frequentes. */
export function extractKeywords(job: string, limit = 15): string[] {
  const technical = TECH_VOCABULARY.filter((term) => containsTerm(job, term));
  const counts = new Map<string, number>();
  for (const word of normalize(job).split(/[^a-z0-9+#.]+/)) {
    const token = word.replace(/^[.]+|[.]+$/g, "");
    if (token.length < 5 || STOPWORDS.has(token) || /^\d+$/.test(token)) continue;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  const frequent = [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([word]) => word);
  return [...new Set([...technical, ...frequent])].slice(0, limit);
}

export interface Coverage {
  covered: string[];
  missing: string[];
  ratio: number;
}

/** Quanto das palavras-chave da vaga aparece no texto gerado. */
export function keywordCoverage(keywords: string[], text: string): Coverage {
  const covered = keywords.filter((k) => containsTerm(text, k));
  const missing = keywords.filter((k) => !covered.includes(k));
  return { covered, missing, ratio: keywords.length === 0 ? 1 : covered.length / keywords.length };
}
