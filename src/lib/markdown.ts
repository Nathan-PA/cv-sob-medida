import type { Generation } from "./schema";

export function toMarkdown(name: string, output: Generation): string {
  const { cv } = output;
  const lines = [`# ${name}`, "", `**${cv.headline}**`, "", cv.summary, "", "## Habilidades", "", cv.skills.join(", "), ""];
  lines.push("## Experiência", "");
  for (const job of cv.experience) {
    lines.push(`### ${job.role}, ${job.company}`, `${job.start} a ${job.end}`, "");
    lines.push(...job.bullets.map((b) => `- ${b}`), "");
  }
  if (cv.education.length > 0) {
    lines.push("## Formação", "");
    lines.push(...cv.education.map((e) => `- ${e.degree}, ${e.institution} (${e.year})`), "");
  }
  lines.push("---", "", "## Carta de apresentação", "", output.coverLetter, "");
  return lines.join("\n");
}
