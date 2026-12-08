import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { checkFidelity, type FidelityIssue } from "./fidelity";
import { keywordCoverage, extractKeywords, type Coverage } from "./keywords";
import { buildPrompt, TOOL_NAME } from "./prompt";
import { GenerationSchema, type Generation, type Profile } from "./schema";

/** Qualquer função que devolve o JSON bruto do modelo. Permite testar sem rede. */
export type Completer = (system: string, user: string) => Promise<unknown>;

export interface GenerationReport {
  output: Generation;
  issues: FidelityIssue[];
  coverage: Coverage;
}

const DEFAULT_MODEL = "claude-haiku-5-5";

export function anthropicCompleter(apiKey: string, model = DEFAULT_MODEL): Completer {
  const client = new Anthropic({ apiKey });
  const { $schema: _ignored, ...inputSchema } = z.toJSONSchema(GenerationSchema) as Record<string, unknown>;
  void _ignored;

  return async (system, user) => {
    const response = await client.messages.create({
      model,
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
      tools: [
        {
          name: TOOL_NAME,
          description: "Entrega o currículo adaptado e a carta de apresentação.",
          input_schema: inputSchema as Anthropic.Tool.InputSchema,
        },
      ],
      tool_choice: { type: "tool", name: TOOL_NAME },
    });
    const block = response.content.find((item) => item.type === "tool_use");
    if (!block || block.type !== "tool_use") throw new Error("O modelo não devolveu resultado estruturado.");
    return block.input;
  };
}

export async function generate(
  complete: Completer,
  profile: Profile,
  job: string,
  now: Date = new Date(),
): Promise<GenerationReport> {
  const { system, user } = buildPrompt(profile, job);
  const output = GenerationSchema.parse(await complete(system, user));
  const text = [output.cv.summary, ...output.cv.skills, ...output.cv.experience.flatMap((e) => e.bullets), output.coverLetter].join("\n");
  return {
    output,
    issues: checkFidelity(profile, output, now),
    coverage: keywordCoverage(extractKeywords(job), text),
  };
}
